import ast
import re
from collections import defaultdict
from pathlib import Path

# Project root (used only for relative path fallbacks when folder names collide)
PROJECT_ROOT = Path("./")
GENERIC_TEST_DIR_NAMES = {"test", "tests"}
# Specific test folders to scan recursively (outputs everything into OUTPUT_FILE)
TEST_DIRS = [Path("./extension"), Path("./backend")]

DOCS_DIR = PROJECT_ROOT / "docs"
OUTPUT_FILE = DOCS_DIR / "05_tests.rst"

# Folders to skip inside TEST_DIRS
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
    "docs",
}

# Function names to exclude completely (e.g., setup/teardown helpers)
IGNORE_FUNCS = {
    "setup_module",
    "teardown_module",
    "setup_function",
    "teardown_function",
}

SUPPORTED_EXTS = {".py", ".js", ".mjs", ".cjs", ".ts"}

# Requirement fields in docs/*.rst that reference TEST-* IDs
LINK_FIELDS = (":verified_by:", ":tested_by:", ":tests:")


def strip_test_prefix(name: str) -> str:
    return name[5:] if name.startswith("test_") else name

def extract_python_tests(source: str) -> list[str]:
    tree = ast.parse(source)
    names = []

    for node in tree.body:
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            if node.name.startswith("test_") and node.name not in IGNORE_FUNCS:
                names.append(strip_test_prefix(node.name))

        elif isinstance(node, ast.ClassDef):
            for item in node.body:
                if isinstance(item, (ast.FunctionDef, ast.AsyncFunctionDef)):
                    if item.name.startswith("test_") and item.name not in IGNORE_FUNCS:
                        names.append(strip_test_prefix(item.name))

    return names

def extract_js_tests(source: str) -> list[str]:
    cleaned = re.sub(r"/\*[\s\S]*?\*/|//.*", "", source)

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
                found.append(strip_test_prefix(name))
    return found

def extract_from_file(file_path: Path) -> list[str]:
    source = file_path.read_text(encoding="utf-8", errors="ignore")
    if file_path.suffix.lower() == ".py":
        return extract_python_tests(source)
    return extract_js_tests(source)

def group_test_files_by_folder(test_dirs: list[Path]) -> dict[Path, list[Path]]:
    grouped: dict[Path, list[Path]] = defaultdict(list)
    seen_files: set[Path] = set()

    for test_dir in test_dirs:
        resolved_dir = test_dir.resolve()
        if not resolved_dir.exists():
            raise FileNotFoundError(f"Test directory not found: {resolved_dir}")

        for path in sorted(resolved_dir.rglob("test_*")):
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
    resolved = folder.resolve()
    # Use the parent folder if the directory itself is named "test" or "tests"
    target_folder = (
        resolved.parent
        if resolved.name.lower() in GENERIC_TEST_DIR_NAMES and resolved.parent != resolved
        else resolved
    )

    base_name = target_folder.name or "root"
    slug = sanitize_slug(base_name)

    if slug in used_slugs and target_folder != root:
        try:
            rel_parts = target_folder.relative_to(root).parts
            slug = "-".join(sanitize_slug(p) for p in rel_parts)
        except ValueError:
            slug = "-".join(sanitize_slug(p) for p in target_folder.parts[-2:])

    used_slugs.add(slug)
    return slug

def parse_existing_test_ids(out_file: Path) -> set[str]:
    if not out_file.exists():
        return set()
    text = out_file.read_text(encoding="utf-8", errors="ignore")
    return set(re.findall(r"^\s*:id:\s*(TEST-[A-Za-z0-9_$-]+)\s*$", text, re.MULTILINE))

def parse_linked_test_ids(docs_dir: Path, exclude_file: Path) -> dict[str, list[str]]:
    """Return mapping of TEST-ID -> list of requirement RST filenames referencing it."""
    linked: dict[str, list[str]] = defaultdict(list)
    if not docs_dir.exists():
        return linked

    for rst_file in sorted(docs_dir.rglob("*.rst")):
        if rst_file.resolve() == exclude_file.resolve():
            continue

        lines = rst_file.read_text(encoding="utf-8", errors="ignore").splitlines()
        in_link_field = False
        option_indent = 0
        collected_chunks: list[str] = []

        def flush_chunks() -> None:
            if not collected_chunks:
                return
            for item in ",".join(collected_chunks).split(","):
                test_id = item.strip()
                if test_id.startswith("TEST-"):
                    linked[test_id].append(rst_file.name)
            collected_chunks.clear()

        for line in lines:
            stripped = line.lstrip(" \t")
            indent = len(line) - len(stripped)

            matched_field = next((f for f in LINK_FIELDS if stripped.startswith(f)), None)
            if matched_field:
                flush_chunks()
                in_link_field = True
                option_indent = indent
                after_colon = stripped[len(matched_field) :].strip()
                if after_colon:
                    collected_chunks.append(after_colon)
                continue

            if in_link_field:
                if stripped and indent > option_indent and not stripped.startswith(":"):
                    collected_chunks.append(stripped)
                else:
                    flush_chunks()
                    in_link_field = False

        flush_chunks()

    return linked

def format_test_blocks(test_ids: list[str]) -> list[str]:
    return [f".. test:: {test_id}\n   :id: {test_id}" for test_id in test_ids]

def main() -> None:
    root = PROJECT_ROOT.resolve()
    docs_dir = DOCS_DIR.resolve()
    out_file = OUTPUT_FILE.resolve()
    out_file.parent.mkdir(parents=True, exist_ok=True)

    previous_ids = parse_existing_test_ids(out_file)
    linked_map = parse_linked_test_ids(docs_dir, out_file)

    grouped = group_test_files_by_folder(TEST_DIRS)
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
                        f"Duplicate test function '{func_name}' in folder '{folder}': "
                        f"found in '{file_path.name}' and '{first_file.name}'."
                    )
                seen_in_folder[func_name] = file_path
                folder_funcs.append(func_name)

        if not folder_funcs:
            continue

        folder_slug = get_folder_slug(folder, root, used_slugs)
        for func_name in folder_funcs:
            current_ids.append(f"TEST-{folder_slug}-{func_name}")

    all_blocks = ["Tests\n====="] + format_test_blocks(current_ids)
    out_file.write_text("\n\n".join(all_blocks) + "\n", encoding="utf-8")

    current_set = set(current_ids)
    new_ids = sorted(current_set - previous_ids)
    removed_ids = sorted(previous_ids - current_set)
    unlinked_ids = sorted(current_set - set(linked_map.keys()))
    broken_links = sorted(set(linked_map.keys()) - current_set)

    print(f"Wrote {len(current_ids)} directives to {out_file}\n")

    print(f"=== NEW TESTS ({len(new_ids)}) ===")
    for item in new_ids:
        print(f"  + {item}")

    if removed_ids:
        print(f"\n=== REMOVED TESTS ({len(removed_ids)}) ===")
        for item in removed_ids:
            print(f"  - {item}")

    print(f"\n=== UNLINKED TESTS ({len(unlinked_ids)}) ===")
    for item in unlinked_ids:
        print(f"  ? {item}")

    if broken_links:
        print(f"\n=== BROKEN TEST LINKS ({len(broken_links)}) ===")
        for item in broken_links:
            files_str = ", ".join(sorted(set(linked_map[item])))
            print(f"  ! {item} (referenced in {files_str})")

if __name__ == "__main__":
    main()