import io
import hmac
import json
import logging
import os
import re
import tempfile
import time
import uuid
import uvicorn
from datetime import datetime
from pathlib import Path
from urllib.parse import parse_qs, urlparse
from fastapi import FastAPI, UploadFile, File, Form, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, HttpUrl, ValidationError
from pypdf import PdfReader
from openai import OpenAI

app = FastAPI()

# Allow requests from Chrome extensions
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize lazily so the server can start before API credentials are configured.
client = None
LOG_FILE = Path(__file__).resolve().parent.parent / "logs" / "extension_debug.log"
BACKEND_DIR = Path(__file__).resolve().parent
RECOMMENDATIONS_DIR = BACKEND_DIR / "recommendations"
ALL_RECOMMENDATIONS_PATH = BACKEND_DIR / "all_recommendations.json"
VERSION_PATTERN = re.compile(r"^(\d+)\.(\d+)(?:\.(\d+))?$")

def configure_http_logger():
    """

    implements:REQ-BS-DEB-001

    """
    LOG_FILE.parent.mkdir(parents=True, exist_ok=True)
    logger = logging.getLogger("studybuddy.http")
    logger.setLevel(logging.INFO)
    if not logger.handlers:
        from logging.handlers import RotatingFileHandler

        handler = RotatingFileHandler(
            LOG_FILE,
            maxBytes=2_000_000,
            backupCount=3,
            encoding="utf-8",
        )
        handler.setFormatter(logging.Formatter("%(asctime)s %(message)s"))
        logger.addHandler(handler)
    return logger

HTTP_LOGGER = configure_http_logger()

class RequestResponseLoggingMiddleware:
    def __init__(self, app):
        """

    implements:REQ-BS-DEB-001
    """
        self.app = app

    async def __call__(self, scope, receive, send):

        """
        implements:REQ-BS-LIB-001
        Args:
            None.
        Returns:
            The function result.
        Raises:
            Exception: If the operation fails.
        """

        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        request_size = 0
        response_size = 0
        status_code = 500
        started = time.monotonic()

        async def receive_and_count():
            """

    implements:REQ-BS-DEB-001
    """
            nonlocal request_size
            message = await receive()
            if message["type"] == "http.request":
                request_size += len(message.get("body", b""))
            return message

        async def send_and_count(message):
            """

    implements:REQ-BS-DEB-001
    """
            nonlocal response_size, status_code
            if message["type"] == "http.response.start":
                status_code = message["status"]
            elif message["type"] == "http.response.body":
                response_size += len(message.get("body", b""))
            await send(message)

        try:
            await self.app(scope, receive_and_count, send_and_count)
        finally:
            duration_ms = (time.monotonic() - started) * 1000
            HTTP_LOGGER.info(
                "%s %s -> %s request_bytes=%s response_bytes=%s duration_ms=%.1f",
                scope.get("method", "UNKNOWN"),
                scope.get("path", "/"),
                status_code,
                request_size,
                response_size,
                duration_ms,
            )

app.add_middleware(RequestResponseLoggingMiddleware)

# def get_openai_client():
#     """
#     implements:REQ-SB-GEN-001
#     """
#     global client
#     if client is None:
#         try:
#             client = OpenAI()
#         except Exception as exc:
#             raise HTTPException(
#                 status_code=503,
#                 detail="OpenAI API key is not configured on the server.",
#             ) from exc
#     return client

@app.post("/log")
async def receive_log(request: Request):
    """

    implements:REQ-BS-DEB-001
    """
    raw_body = (await request.body()).decode("utf-8", errors="replace")

    try:
        payload = json.loads(raw_body)
        if not isinstance(payload, dict):
            raise ValueError("Log payload must be a JSON object.")
        source = payload.get("source", "unknown")
        message = payload.get("message", "")
        extra = payload.get("data", "")
    except json.JSONDecodeError:
        source = "raw"
        message = raw_body
        extra = ""
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    log_line = (
        f"[{timestamp}] [{source}] {message} "
        f"{json.dumps(extra, ensure_ascii=False) if extra else ''}\n"
    )
    LOG_FILE.parent.mkdir(parents=True, exist_ok=True)
    with LOG_FILE.open("a", encoding="utf-8") as log_file:
        log_file.write(log_line)

    print(log_line, end="")
    return {"ok": True}

# In-memory store (replace with PostgreSQL / SQLite / vector DB in production)
VIDEO_DB = {}  # { video_id: { "transcript": [], "slides": "", "faqs": [], "quiz": "" } }

# def get_video_record(video_id: str):
#     """
#     implements:REQ-SB-GEN-001

#     """
#     if video_id not in VIDEO_DB:
#         VIDEO_DB[video_id] = {
#             "transcript": [],
#             "slides": "",
#             "faqs": [],
#             "quiz": "",
#             "quiz_chapter": "",
#         }
#     else:
#         record = VIDEO_DB[video_id]
#         record.setdefault("quiz", "")
#         record.setdefault("quiz_chapter", "")
#     return VIDEO_DB[video_id]

class SyncPayload(BaseModel):
    video_id: str
    chunks: list[dict]  # [{ "time": int, "text": str }]

class ChatPayload(BaseModel):
    video_id: str
    current_time: int
    question: str
    save_as_faq: bool = False

class QuizPayload(BaseModel):
    youtube_url: str
    chapter: str = ""
    context: str = ""

class Recommendation(BaseModel):
    id: str
    title: str
    url: HttpUrl
    category: str
    description: str = ""
    tags: list[str] = Field(default_factory=list)
    playlist_ids: list[str] = Field(default_factory=list)

class RecommendationPlaylist(BaseModel):
    id: str
    title: str
    parent_id: str | None = None
    youtube_url: HttpUrl | None = None

class RecommendationCatalog(BaseModel):
    playlists: list[RecommendationPlaylist]
    videos: list[Recommendation]

class RecommendationUpdates(BaseModel):
    upsert_playlists: list[RecommendationPlaylist] = Field(default_factory=list)
    delete_playlists: list[str] = Field(default_factory=list)
    upsert_videos: list[Recommendation] = Field(default_factory=list)
    delete_videos: list[str] = Field(default_factory=list)

class RecommendationSyncResponse(BaseModel):
    version: str
    full: bool
    catalog: RecommendationCatalog | None = None
    updates: RecommendationUpdates = Field(default_factory=RecommendationUpdates)

class RecommendationUpdatePayload(BaseModel):
    version: str
    catalog: dict

def flatten_recommendation_tree(catalog):
    """

    implements:REQ-BS-LIB-001
    """
    if "recommendations" not in catalog:
        return catalog

    roots = catalog["recommendations"]
    if not isinstance(roots, list):
        raise ValueError("'recommendations' must be a list.")

    playlists = []
    videos_by_id = {}

    def visit(node, parent_id=None):

        """
        implements:REQ-BS-LIB-001
        Args:
            None.
        Returns:
            The function result.
        Raises:
            Exception: If the operation fails.
        """

        if not isinstance(node, dict):
            raise ValueError("Every recommendation node must be an object.")

        if "url" in node:
            video = {
                key: node[key]
                for key in ("id", "title", "url", "category", "description", "tags")
                if key in node
            }
            memberships = list(node.get("playlist_ids") or [])
            if parent_id and parent_id not in memberships:
                memberships.append(parent_id)
            video["playlist_ids"] = memberships

            existing = videos_by_id.get(video.get("id"))
            if existing:
                existing["playlist_ids"] = list(
                    dict.fromkeys(existing["playlist_ids"] + memberships)
                )
            else:
                videos_by_id[video.get("id")] = video
            return

        playlist = {
            "id": node.get("id"),
            "title": node.get("title"),
            "parent_id": parent_id,
            "youtube_url": node.get("youtube_url"),
        }
        playlists.append(playlist)

        children = node.get("children", [])
        if not isinstance(children, list):
            raise ValueError(f"Children for playlist {node.get('id')} must be a list.")
        for child in children:
            visit(child, node.get("id"))

    for root in roots:
        visit(root)
    return {"playlists": playlists, "videos": list(videos_by_id.values())}

def parse_recommendation_version(version):
    """

    implements:REQ-BS-LIB-001

    """
    match = VERSION_PATTERN.fullmatch(version)
    if not match:
        raise ValueError("Recommendation version must use MAJOR.MINOR or MAJOR.MINOR.PATCH.")
    return tuple(int(part or 0) for part in match.groups())

def version_from_recommendation_path(path):
    """

    implements:REQ-BS-LIB-001
    """
    match = re.match(r"^(\d+)_(\d+)(?:_(\d+))?_recommendations$", path.stem)
    if not match:
        return None
    return ".".join(str(int(part or 0)) for part in match.groups())

def find_recommendation_version_file(version):
    """

    implements:REQ-BS-LIB-001

    """
    requested = parse_recommendation_version(version)
    paths = [
        *BACKEND_DIR.glob("*_recommendations.json"),
        *RECOMMENDATIONS_DIR.glob("*_recommendations.json"),
    ]
    for path in paths:
        if path.name == "all_recommendations.json":
            continue
        if version_from_recommendation_path(path) and parse_recommendation_version(
            version_from_recommendation_path(path)
        ) == requested:
            return path
    return None

def read_recommendation_file(path, fallback_version=None):
    """

    implements:REQ-BS-LIB-001

    """
    try:
        catalog = json.loads(path.read_text(encoding="utf-8"))
        if not isinstance(catalog, dict):
            raise ValueError("Recommendation catalog must contain an object.")
        version = catalog.get("version") or fallback_version or version_from_recommendation_path(path)
        if not version:
            raise ValueError(f"Could not determine recommendation version from {path.name}.")
        parse_recommendation_version(version)
    except (OSError, json.JSONDecodeError, ValueError, ValidationError) as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Could not load recommendation catalog from {path}: {exc}",
        ) from exc
    return version, catalog

def validate_recommendation_catalog(catalog):
    """

    implements:REQ-BS-LIB-001
    """
    if not isinstance(catalog, dict):
        raise ValueError("Recommendation catalog must contain an object.")
    normalized = flatten_recommendation_tree(catalog)
    recommendations = RecommendationCatalog.model_validate(normalized)
    playlist_ids = {playlist.id for playlist in recommendations.playlists}
    playlists_by_id = {playlist.id: playlist for playlist in recommendations.playlists}
    for playlist in recommendations.playlists:
        if playlist.parent_id and playlist.parent_id not in playlist_ids:
            raise HTTPException(
                status_code=500,
                detail=f"Playlist {playlist.id} references an unknown parent.",
            )
        visited = {playlist.id}
        parent_id = playlist.parent_id
        while parent_id:
            if parent_id in visited:
                raise HTTPException(
                    status_code=500,
                    detail=f"Playlist hierarchy contains a cycle at {parent_id}.",
                )
            visited.add(parent_id)
            parent_id = playlists_by_id[parent_id].parent_id

    for recommendation in recommendations.videos:
        missing_playlists = set(recommendation.playlist_ids) - playlist_ids
        if missing_playlists:
            raise HTTPException(
                status_code=500,
                detail=(
                    f"Video {recommendation.id} references unknown playlists: "
                    f"{', '.join(sorted(missing_playlists))}."
                ),
            )

    youtube_urls = [
        (f"Playlist {playlist.id}", playlist.youtube_url)
        for playlist in recommendations.playlists
        if playlist.youtube_url
    ]
    youtube_urls.extend(
        (f"Video {video.id}", video.url) for video in recommendations.videos
    )
    for label, url in youtube_urls:
        hostname = urlparse(str(url)).hostname or ""
        if hostname not in {"youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"}:
            raise ValueError(f"{label} must use a YouTube URL.")
    return recommendations

def load_current_recommendation_catalog():
    """

    implements:REQ-BS-LIB-001
    """
    if ALL_RECOMMENDATIONS_PATH.exists():
        return read_recommendation_file(ALL_RECOMMENDATIONS_PATH)

    versioned_paths = [
        path
        for path in [
            *BACKEND_DIR.glob("*_recommendations.json"),
            *RECOMMENDATIONS_DIR.glob("*_recommendations.json"),
        ]
        if path.name != "all_recommendations.json"
        and version_from_recommendation_path(path)
    ]
    legacy_path = BACKEND_DIR / "recommendations.json"
    if legacy_path.exists():
        versioned_paths.append(legacy_path)
    if not versioned_paths:
        raise HTTPException(status_code=500, detail="No versioned recommendation catalog exists.")

    latest_path = max(
        versioned_paths,
        key=lambda path: parse_recommendation_version(
            version_from_recommendation_path(path) or "0.0.0"
        ),
    )
    return read_recommendation_file(
        latest_path,
        fallback_version=version_from_recommendation_path(latest_path) or "0.0.0",
    )

def recommendation_catalog_delta(previous, current):
    """

    implements:REQ-BS-LIB-002
    implements:REQ-BS-STR-001

    """
    previous_playlists = {item.id: item for item in previous.playlists}
    current_playlists = {item.id: item for item in current.playlists}
    previous_videos = {item.id: item for item in previous.videos}
    current_videos = {item.id: item for item in current.videos}

    return RecommendationUpdates(
        upsert_playlists=[
            item.model_dump(mode="json")
            for item_id, item in current_playlists.items()
            if item_id not in previous_playlists or item != previous_playlists[item_id]
        ],
        delete_playlists=[
            item_id for item_id in previous_playlists if item_id not in current_playlists
        ],
        upsert_videos=[
            item.model_dump(mode="json")
            for item_id, item in current_videos.items()
            if item_id not in previous_videos or item != previous_videos[item_id]
        ],
        delete_videos=[
            item_id for item_id in previous_videos if item_id not in current_videos
        ],
    )

def as_sync_response(version, full, catalog=None, updates=None):
    """

    implements:REQ-BS-LIB-002

    """
    return RecommendationSyncResponse(
        version=version,
        full=full,
        catalog=catalog,
        updates=updates or RecommendationUpdates(),
    )

@app.get(
    "/api/recommendations",
    response_model=RecommendationSyncResponse,
)
def get_recommendations(version: str | None = None):
    """

    implements:REQ-BS-LIB-002

    """
    current_version, current_tree = load_current_recommendation_catalog()
    try:
        current = validate_recommendation_catalog(current_tree)
    except (ValueError, ValidationError) as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Could not validate recommendation catalog: {exc}",
        ) from exc

    if not version:
        return as_sync_response(current_version, True, current)

    try:
        requested_parts = parse_recommendation_version(version)
        current_parts = parse_recommendation_version(current_version)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    if requested_parts == current_parts:
        return as_sync_response(current_version, False, updates=RecommendationUpdates())
    if requested_parts[0] != current_parts[0]:
        return as_sync_response(current_version, True, current)

    previous_path = find_recommendation_version_file(version)
    if not previous_path:
        return as_sync_response(current_version, True, current)
    previous_version, previous_tree = read_recommendation_file(
        previous_path,
        fallback_version=version_from_recommendation_path(previous_path),
    )
    if parse_recommendation_version(previous_version) != requested_parts:
        return as_sync_response(current_version, True, current)
    try:
        previous = validate_recommendation_catalog(previous_tree)
    except (ValueError, ValidationError) as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Could not validate stored recommendation version {version}: {exc}",
        ) from exc
    return as_sync_response(
        current_version,
        False,
        updates=recommendation_catalog_delta(previous, current),
    )

def atomic_write_json(path, payload):
    """

    implements:REQ-BS-LIB-003
    """
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary_path = None
    try:
        with tempfile.NamedTemporaryFile(
            "w",
            encoding="utf-8",
            dir=path.parent,
            prefix=f".{path.name}.",
            suffix=".tmp",
            delete=False,
        ) as file:
            temporary_path = Path(file.name)
            json.dump(payload, file, ensure_ascii=False, indent=2)
            file.write("\n")
        os.replace(temporary_path, path)
    finally:
        if temporary_path and temporary_path.exists():
            temporary_path.unlink()

@app.post("/api/recommendations/update")
def update_recommendations(
    payload: RecommendationUpdatePayload,
    admin_token: str | None = Header(default=None, alias="X-Admin-Token"),
):
    """
    implements:REQ-BS-LIB-003
    """
    configured_token = os.environ.get("RECOMMENDATIONS_ADMIN_TOKEN")
    if not configured_token:
        raise HTTPException(
            status_code=503,
            detail="Recommendation updates are disabled until RECOMMENDATIONS_ADMIN_TOKEN is configured.",
        )
    if not admin_token or not hmac.compare_digest(admin_token, configured_token):
        raise HTTPException(status_code=401, detail="Invalid recommendation update token.")
    try:
        version_parts = parse_recommendation_version(payload.version)
        if not isinstance(payload.catalog.get("recommendations"), list):
            raise ValueError("Updated catalog must contain a recommendations array.")
        validate_recommendation_catalog(payload.catalog)
    except (ValueError, ValidationError) as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    has_catalog = (
        ALL_RECOMMENDATIONS_PATH.exists()
        or any(BACKEND_DIR.glob("*_recommendations.json"))
        or any(RECOMMENDATIONS_DIR.glob("*_recommendations.json"))
        or (BACKEND_DIR / "recommendations.json").exists()
    )
    if has_catalog:
        current_version, current_tree = load_current_recommendation_catalog()
        current_parts = parse_recommendation_version(current_version)
        if version_parts < current_parts:
            raise HTTPException(
                status_code=409,
                detail="Recommendation version cannot be downgraded.",
            )
        if version_parts == current_parts:
            current_recommendations = current_tree.get("recommendations")
            updated_recommendations = payload.catalog["recommendations"]
            if current_recommendations != updated_recommendations:
                raise HTTPException(
                    status_code=409,
                    detail="Increase the recommendation version when changing its contents.",
                )
            return {"status": "unchanged", "version": current_version}

    version = ".".join(str(part) for part in version_parts)
    version_path = BACKEND_DIR / f"{version.replace('.', '_')}_recommendations.json"
    stored_catalog = {
        "version": version,
        "recommendations": payload.catalog["recommendations"],
    }
    atomic_write_json(ALL_RECOMMENDATIONS_PATH, stored_catalog)
    atomic_write_json(version_path, stored_catalog)
    return {"status": "updated", "version": version}

# @app.post("/api/transcript/sync")
# def sync_transcript(payload: SyncPayload):
#     """
#     implements:REQ-SB-GEN-001
#     """
#     record = get_video_record(payload.video_id)
#     record["transcript"].extend(payload.chunks)
#     return {"status": "ok", "total_chunks": len(record["transcript"])}

# @app.post("/api/materials/upload")
# async def upload_materials(video_id: str = Form(...), file: UploadFile = File(...)):
#     """
#     implements:REQ-SB-GEN-001

#     """
#     record = get_video_record(video_id)
#     raw = await file.read()

#     if file.filename.endswith(".pdf"):
#         reader = PdfReader(io.BytesIO(raw))
#         extracted = "\n".join(page.extract_text() or "" for page in reader.pages)
#     else:
#         extracted = raw.decode("utf-8", errors="ignore")

#     record["slides"] += f"\n--- {file.filename} ---\n{extracted}"
#     return {"message": f"Indexed {file.filename} ({len(extracted)} chars)"}

# @app.get("/api/videos/{video_id}/faqs")
# def get_faqs(video_id: str):
#     """
#     implements:REQ-SB-GEN-001

#     """
#     return get_video_record(video_id)["faqs"]

# def get_video_id(youtube_url: str) -> str:
#     """

#     """
#     parsed = urlparse(youtube_url)
#     if parsed.hostname in {"youtu.be"}:
#         return parsed.path.strip("/")
#     return parse_qs(parsed.query).get("v", [""])[0]

# @app.post("/api/quiz")
# def generate_quiz(payload: QuizPayload):
#     """
#     implements:REQ-SB-GEN-001
#     """
#     video_id = get_video_id(payload.youtube_url) or uuid.uuid4().hex[:12]
#     record = get_video_record(video_id)

#     if record["quiz"] and record["quiz_chapter"] == payload.chapter:
#         return {
#             "quiz_tsv": record["quiz"],
#             "video_id": video_id,
#             "cached": True,
#         }
#     if True:
#         with open("./quiz.txt", 'r')as f:
#                   quiz_tsv = f.read()
#     else:
#         prompt = f"""Create 8 multiple-choice study questions.
#     YouTube URL: {payload.youtube_url}
#     Chapter: {payload.chapter or "No chapter detected"}
#     Context: {payload.context or "No transcript context available"}

#     Output only TSV. One question per line.
#     Exactly 7 tab-separated fields:
#     question<TAB>A<TAB>B<TAB>C<TAB>D<TAB>correct-letter<TAB>brief-explanation
#     Do not include a header, Markdown, numbering, or extra text."""

#         completion = get_openai_client().chat.completions.create(
#             model="gpt-4o-mini",
#             messages=[{"role": "user", "content": prompt}],
#         )
#         quiz_tsv = completion.choices[0].message.content or ""
#         record["quiz"] = quiz_tsv
#         record["quiz_chapter"] = payload.chapter

#     return {
#         "quiz_tsv": quiz_tsv,
#         "video_id": video_id,
#         "cached": False,
#     }

# @app.post("/api/chat")
# def chat_with_context(payload: ChatPayload):
#     """
#     implements:REQ-SB-GEN-001
#     """
#     record = get_video_record(payload.video_id)

#     # Filter transcript lines within +- 3 minutes of the current timestamp
#     nearby_captions = [
#         f"[{c['time']}s] {c['text']}"
#         for c in record["transcript"]
#         if abs(c["time"] - payload.current_time) <= 180
#     ]
#     transcript_context = "\n".join(nearby_captions) or "No captions captured yet."
#     slides_context = record["slides"][:6000] or "No external slides uploaded."

#     prompt = f"""You are an AI study companion helping a student watching a YouTube lecture.
# Current video timestamp: {payload.current_time} seconds.

# Recent Video Transcript:
# {transcript_context}

# Attached Lecture Slides / Notes:
# {slides_context}

# Student Question: {payload.question}
# Answer clearly and concisely using both the video transcript and lecture slides when relevant."""

#     completion = get_openai_client().chat.completions.create(
#         model="gpt-4o-mini",  # Or "qwen2.5:7b" if using local Ollama
#         messages=[{"role": "user", "content": prompt}],
#     )
#     answer = completion.choices[0].message.content

#     # Save question as a timestamped FAQ item for future viewers
#     if payload.save_as_faq:
#         record["faqs"].append({
#             "id": str(uuid.uuid4())[:8],
#             "timestamp": payload.current_time,
#             "question": payload.question,
#             "answer": answer,
#         })

#     return {"answer": answer, "faqs": record["faqs"]}

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)

