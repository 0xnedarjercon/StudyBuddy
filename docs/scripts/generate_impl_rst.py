import ast
import re
from collections import defaultdict
from pathlib import Path
# Repository-relative source and output paths
PROJECT_ROOT = Path(__file__).resolve().parents[2]
SOURCE_DIRS = [PROJECT_ROOT / "extension", PROJECT_ROOT / "backend"]
DOCS_DIR = PROJECT_ROOT / "docs"
OUTPUT_FILE = DOCS_DIR / "06_implementations.rst"
IGNORE_FUNCS =['main']
# Folders to skip during recursive traversal
IGNORE_DIRS = {
    ".git",
    "__pycache__",
    "node_modules",
    ".venv",
    "venv",
    "env",
    "dist",
    "build",
    ".tox",
    "_build",
    "docs",'popups','tests','logs', 'katex'
}

SUPPORTED_EXTS = {".py", ".js", ".mjs", ".cjs", ".ts"}


def extract_python_functions(source: str) -> list[str]:
    tree = ast.parse(source)
    names = []
    # Iterate only over top-level module nodes (ignores nested functions inside other functions/classes)
    for node in tree.body:
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            if not node.name.startswith("_") and node.name not in IGNORE_FUNCS:
                names.append(node.name)
    return names


def extract_js_functions(source: str) -> list[str]:
    # Strip block comments (/* ... */) and single-line comments (// ...)
    cleaned = re.sub(r"/\*[\s\S]*?\*/|//.*", "", source)

    # Anchor to the start of a line with NO leading whitespace (^) so indented nested functions are ignored
    patterns = [
        r"^(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s*\*?\s+([A-Za-z_$][\w$]*)\s*\(",
        r"^(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>",
        r"^(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s+)?function\b",
    ]

    found = []
    for pattern in patterns:
        for match in re.finditer(pattern, cleaned, re.MULTILINE):
            name = match.group(1)
            if name not in IGNORE_FUNCS:
                found.append(name)
    return found


def extract_from_file(file_path: Path) -> list[str]:
    source = file_path.read_text(encoding="utf-8", errors="ignore")
    if file_path.suffix.lower() == ".py":
        return extract_python_functions(source)
    return extract_js_functions(source)


def group_files_by_folder(source_dirs: list[Path]) -> dict[Path, list[Path]]:
    grouped: dict[Path, list[Path]] = defaultdict(list)
    seen_files: set[Path] = set()

    for src_dir in source_dirs:
        resolved_dir = src_dir.resolve()
        if not resolved_dir.exists():
            raise FileNotFoundError(f"Source directory not found: {resolved_dir}")

        for path in sorted(resolved_dir.rglob("*")):
            if path in seen_files:
                continue
            if any(part in IGNORE_DIRS for part in path.parts):
                continue
            if path.is_file() and path.suffix.lower() in SUPPORTED_EXTS:
                seen_files.add(path)
                grouped[path.parent].append(path)

    return grouped


def sanitize_slug(text: str) -> str:
    return re.sub(r"[^A-Za-z0-9_-]", "-", text)


def get_folder_slug(folder: Path, root: Path, used_slugs: set[str]) -> str:
    base_name = folder.resolve().name or "root"
    slug = sanitize_slug(base_name)

    if slug in used_slugs and folder != root:
        try:
            rel_parts = folder.relative_to(root).parts
            slug = "-".join(sanitize_slug(p) for p in rel_parts)
        except ValueError:
            slug = "-".join(sanitize_slug(p) for p in folder.parts[-2:])

    used_slugs.add(slug)
    return slug


def parse_existing_impl_ids(out_file: Path) -> set[str]:
    if not out_file.exists():
        return set()
    text = out_file.read_text(encoding="utf-8", errors="ignore")
    return set(re.findall(r"^\s*:id:\s*(IMPL-[A-Za-z0-9_$-]+)\s*$", text, re.MULTILINE))


def parse_satisfaction_links(docs_dir: Path, exclude_file: Path) -> tuple[dict[str, list[str]], dict[str, list[str]]]:
    """Return implementation links and direct L2 implementation links."""
    linked: dict[str, list[str]] = defaultdict(list)
    l2_direct_impl: dict[str, list[str]] = defaultdict(list)
    if not docs_dir.exists():
        return linked, l2_direct_impl

    for rst_file in sorted(docs_dir.rglob("*.rst")):
        if rst_file.resolve() == exclude_file.resolve():
            continue

        lines = rst_file.read_text(encoding="utf-8", errors="ignore").splitlines()
        in_satisfied_by = False
        option_indent = 0
        collected_chunks: list[str] = []

        def flush_chunks() -> None:
            nonlocal collected_chunks
            if not collected_chunks:
                return
            raw_items = ",".join(collected_chunks).split(",")
            for item in raw_items:
                target = item.strip()
                if not target.startswith("IMPL-"):
                    continue
                linked[target].append(rst_file.name)
                if "L2" in rst_file.name:
                    l2_direct_impl[target].append(rst_file.name)
            collected_chunks = []

        for line in lines:
            stripped = line.lstrip(" \t")
            indent = len(line) - len(stripped)

            if stripped.startswith(":satisfied_by:"):
                flush_chunks()
                in_satisfied_by = True
                option_indent = indent
                after_colon = stripped[len(":satisfied_by:") :].strip()
                if after_colon:
                    collected_chunks.append(after_colon)
                continue

            if in_satisfied_by:
                if stripped and indent > option_indent and not stripped.startswith(":"):
                    collected_chunks.append(stripped)
                else:
                    flush_chunks()
                    in_satisfied_by = False

        flush_chunks()

    return linked, l2_direct_impl


def format_impl_blocks(impl_ids: list[str]) -> list[str]:
    return [f".. impl:: {impl_id}\n   :id: {impl_id}" for impl_id in impl_ids]


def main() -> None:
    root = PROJECT_ROOT
    docs_dir = DOCS_DIR
    out_file = OUTPUT_FILE
    out_file.parent.mkdir(parents=True, exist_ok=True)

    previous_ids = parse_existing_impl_ids(out_file)
    linked_map, l2_direct_impl = parse_satisfaction_links(docs_dir, out_file)
    grouped = group_files_by_folder(SOURCE_DIRS)
    used_slugs: set[str] = set()
    current_ids: list[str] = []

    for folder, files in sorted(grouped.items()):
        seen_in_folder: dict[str, Path] = {}
        folder_funcs: list[str] = []

        for file_path in sorted(files):
            for func_name in extract_from_file(file_path):
                if func_name in seen_in_folder:
                    first_file = seen_in_folder[func_name]
                    raise ValueError(
                        f"Duplicate function name '{func_name}' in folder '{folder}': "
                        f"found in '{file_path.name}' and '{first_file.name}'."
                    )
                seen_in_folder[func_name] = file_path
                folder_funcs.append(func_name)

        if not folder_funcs:
            continue

        folder_slug = get_folder_slug(folder, root, used_slugs)
        for func_name in folder_funcs:
            current_ids.append(f"IMPL-{folder_slug}-{func_name}")

    # Include the repository-level documentation builder as a project implementation.
    build_docs = root / "docs" / "scripts" / "build_docs.py"
    if build_docs.is_file():
        current_ids.append("IMPL-build_docs-main")

    all_blocks = ["Implementations\n==============="] + format_impl_blocks(current_ids)
    out_file.write_text("\n\n".join(all_blocks) + "\n", encoding="utf-8")

    current_set = set(current_ids)
    new_ids = sorted(current_set - previous_ids)
    removed_ids = sorted(previous_ids - current_set)
    unlinked_ids = sorted(current_set - set(linked_map.keys()))
    broken_links = sorted(set(linked_map.keys()) - current_set)

    print(f"Wrote {len(current_ids)} directives to {out_file}\n")

    print(f"=== NEW IMPLEMENTATIONS ({len(new_ids)}) ===")
    for item in new_ids:
        print(f"  + {item}")

    if removed_ids:
        print(f"\n=== REMOVED IMPLEMENTATIONS ({len(removed_ids)}) ===")
        for item in removed_ids:
            print(f"  - {item}")

    print(f"\n=== UNLINKED IMPLEMENTATIONS ({len(unlinked_ids)}) ===")
    for item in unlinked_ids:
        print(f"  ? {item}")

    if broken_links:
        print(f"\n=== BROKEN :satisfied_by: LINKS ({len(broken_links)}) ===")
        for item in broken_links:
            files_str = ", ".join(sorted(set(linked_map[item])))
            print(f"  ! {item} (referenced in {files_str})")

    if l2_direct_impl:
        print("\n=== INVALID DIRECT L2 IMPLEMENTATION LINKS ===")
        for item in sorted(l2_direct_impl):
            files_str = ", ".join(sorted(set(l2_direct_impl[item])))
            print(f"  ! {item} (referenced in {files_str}); use an L3 requirement instead")


if __name__ == "__main__":
    main()