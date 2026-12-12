import io
import uuid
import uvicorn
from urllib.parse import parse_qs, urlparse
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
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

def get_openai_client():
    global client
    if client is None:
        try:
            client = OpenAI()
        except Exception as exc:
            raise HTTPException(
                status_code=503,
                detail="OpenAI API key is not configured on the server.",
            ) from exc
    return client

# In-memory store (replace with PostgreSQL / SQLite / vector DB in production)
VIDEO_DB = {}  # { video_id: { "transcript": [], "slides": "", "faqs": [], "quiz": "" } }

def get_video_record(video_id: str):
    if video_id not in VIDEO_DB:
        VIDEO_DB[video_id] = {
            "transcript": [],
            "slides": "",
            "faqs": [],
            "quiz": "",
            "quiz_chapter": "",
        }
    else:
        record = VIDEO_DB[video_id]
        record.setdefault("quiz", "")
        record.setdefault("quiz_chapter", "")
    return VIDEO_DB[video_id]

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

@app.post("/api/transcript/sync")
def sync_transcript(payload: SyncPayload):
    record = get_video_record(payload.video_id)
    record["transcript"].extend(payload.chunks)
    return {"status": "ok", "total_chunks": len(record["transcript"])}

@app.post("/api/materials/upload")
async def upload_materials(video_id: str = Form(...), file: UploadFile = File(...)):
    record = get_video_record(video_id)
    raw = await file.read()

    if file.filename.endswith(".pdf"):
        reader = PdfReader(io.BytesIO(raw))
        extracted = "\n".join(page.extract_text() or "" for page in reader.pages)
    else:
        extracted = raw.decode("utf-8", errors="ignore")

    record["slides"] += f"\n--- {file.filename} ---\n{extracted}"
    return {"message": f"Indexed {file.filename} ({len(extracted)} chars)"}

@app.get("/api/videos/{video_id}/faqs")
def get_faqs(video_id: str):
    return get_video_record(video_id)["faqs"]

def get_video_id(youtube_url: str) -> str:
    parsed = urlparse(youtube_url)
    if parsed.hostname in {"youtu.be"}:
        return parsed.path.strip("/")
    return parse_qs(parsed.query).get("v", [""])[0]

@app.post("/api/quiz")
def generate_quiz(payload: QuizPayload):
    video_id = get_video_id(payload.youtube_url) or uuid.uuid4().hex[:12]
    record = get_video_record(video_id)

    if record["quiz"] and record["quiz_chapter"] == payload.chapter:
        return {
            "quiz_tsv": record["quiz"],
            "video_id": video_id,
            "cached": True,
        }
    if True:
        with open("./quiz.txt", 'r')as f:
                  quiz_tsv = f.read()
    else:
        prompt = f"""Create 8 multiple-choice study questions.
    YouTube URL: {payload.youtube_url}
    Chapter: {payload.chapter or "No chapter detected"}
    Context: {payload.context or "No transcript context available"}

    Output only TSV. One question per line.
    Exactly 7 tab-separated fields:
    question<TAB>A<TAB>B<TAB>C<TAB>D<TAB>correct-letter<TAB>brief-explanation
    Do not include a header, Markdown, numbering, or extra text."""

        completion = get_openai_client().chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
        )
        quiz_tsv = completion.choices[0].message.content or ""
        record["quiz"] = quiz_tsv
        record["quiz_chapter"] = payload.chapter

    return {
        "quiz_tsv": quiz_tsv,
        "video_id": video_id,
        "cached": False,
    }

@app.post("/api/chat")
def chat_with_context(payload: ChatPayload):
    record = get_video_record(payload.video_id)

    # Filter transcript lines within +- 3 minutes of the current timestamp
    nearby_captions = [
        f"[{c['time']}s] {c['text']}"
        for c in record["transcript"]
        if abs(c["time"] - payload.current_time) <= 180
    ]
    transcript_context = "\n".join(nearby_captions) or "No captions captured yet."
    slides_context = record["slides"][:6000] or "No external slides uploaded."

    prompt = f"""You are an AI study companion helping a student watching a YouTube lecture.
Current video timestamp: {payload.current_time} seconds.

Recent Video Transcript:
{transcript_context}

Attached Lecture Slides / Notes:
{slides_context}

Student Question: {payload.question}
Answer clearly and concisely using both the video transcript and lecture slides when relevant."""

    completion = get_openai_client().chat.completions.create(
        model="gpt-4o-mini",  # Or "qwen2.5:7b" if using local Ollama
        messages=[{"role": "user", "content": prompt}],
    )
    answer = completion.choices[0].message.content

    # Save question as a timestamped FAQ item for future viewers
    if payload.save_as_faq:
        record["faqs"].append({
            "id": str(uuid.uuid4())[:8],
            "timestamp": payload.current_time,
            "question": payload.question,
            "answer": answer,
        })

    return {"answer": answer, "faqs": record["faqs"]}


if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)


