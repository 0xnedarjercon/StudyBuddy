import ast
import re
from collections import defaultdict
from collections.abc import Iterator
from pathlib import Path
# Repository-relative source and output paths
PROJECT_ROOT = Path(__file__).resolve().parents[2]
SOURCE_DIRS = [PROJECT_ROOT / "extension", PROJECT_ROOT / "backend"]
DOCS_DIR = PROJECT_ROOT / "docs"
OUTPUT_FILE = DOCS_DIR / "06_implementations.rst"
IGNORE_FUNCS = []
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
    ".pytest_cache",
    ".cache",
    "docs",'popups','tests','logs', 'katex'
}

SUPPORTED_EXTS = {".py", ".js", ".mjs", ".cjs", ".ts"}


def extract_top_level_python_functions(
    source: str,
) -> list[ast.FunctionDef | ast.AsyncFunctionDef]:
    tree = ast.parse(source)
    return [
        node
        for node in tree.body
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef))
    ]


def extract_python_functions(source: str) -> list[str]:
    return [
        node.name
        for node in extract_top_level_python_functions(source)
        if not node.name.startswith("_") and node.name not in IGNORE_FUNCS
    ]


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


def get_js_function_requirement_markers(source: str, function_name: str) -> list[str]:
    escaped_name = re.escape(function_name)
    declaration_patterns = (
        rf"^(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s*\*?\s*{escaped_name}\s*\(",
        rf"^(?:export\s+)?(?:const|let|var)\s+{escaped_name}\s*=",
    )
    declaration = next(
        (
            match
            for pattern in declaration_patterns
            for match in re.finditer(pattern, source, re.MULTILINE)
        ),
        None,
    )
    if declaration is None:
        return []

    preceding_source = source[: declaration.start()]
    block_comments = list(re.finditer(r"/\*[\s\S]*?\*/", preceding_source))
    if block_comments:
        comment = block_comments[-1]
        if not preceding_source[comment.end() :].strip():
            return get_requirement_markers(comment.group())

    preceding_lines = preceding_source.splitlines()
    line_index = len(preceding_lines) - 1
    while line_index >= 0 and not preceding_lines[line_index].strip():
        line_index -= 1
    line_comments: list[str] = []
    while line_index >= 0 and preceding_lines[line_index].lstrip().startswith("//"):
        line_comments.append(preceding_lines[line_index])
        line_index -= 1
    return get_requirement_markers("\n".join(reversed(line_comments)))


def extract_from_file(file_path: Path) -> list[str]:
    source = file_path.read_text(encoding="utf-8", errors="ignore")
    if file_path.suffix.lower() == ".py":
        return extract_python_functions(source)
    return extract_js_functions(source)


def file_has_module_implementation(file_path: Path, function_names: list[str]) -> bool:
    source = file_path.read_text(encoding="utf-8", errors="ignore")

    if file_path.suffix.lower() == ".py":
        tree = ast.parse(source)
        if not function_names:
            return any(
                not (
                    isinstance(node, (ast.Import, ast.ImportFrom))
                    or (
                        isinstance(node, ast.Expr)
                        and isinstance(node.value, ast.Constant)
                        and isinstance(node.value.value, str)
                    )
                )
                for node in tree.body
            )
        excluded = (
            ast.Import,
            ast.ImportFrom,
            ast.FunctionDef,
            ast.AsyncFunctionDef,
            ast.ClassDef,
        )
        return any(not isinstance(node, excluded) for node in tree.body)

    if not function_names:
        return True

    cleaned = re.sub(r"/\*[\s\S]*?\*/|//.*", "", source)
    module_patterns = [
        r"^importScripts\s*\(",
        r"^chrome\.",
        r"^document\.",
        r"^window\.",
        r"^[A-Za-z_$][\w$]*\s*\.\s*[A-Za-z_$][\w$]*\s*\.\s*add",
        r"^[A-Za-z_$][\w$]*\.(?:addEventListener|setAttribute|appendChild)\s*\(",
        r"^const\s+[A-Za-z_$][\w$]*\s*=",
        r"^let\s+[A-Za-z_$][\w$]*\s*=",
        r"^var\s+[A-Za-z_$][\w$]*\s*=",
    ]
    return any(
        re.search(pattern, line, re.MULTILINE)
        for pattern in module_patterns
        for line in cleaned.splitlines()
    )


def get_requirement_markers(source: str) -> list[str]:
    return sorted(set(re.findall(r"implements\s*:\s*(REQ-[A-Za-z0-9_-]+)", source)))


def get_top_requirement_markers(source: str) -> list[str]:
    lines = source.splitlines()
    top_lines: list[str] = []
    comment_end: str | None = None
    for line in lines:
        stripped = line.strip()
        if comment_end:
            top_lines.append(line)
            if comment_end in stripped:
                comment_end = None
            continue
        if not stripped:
            top_lines.append(line)
            continue
        if stripped.startswith("/*"):
            top_lines.append(line)
            if "*/" not in stripped:
                comment_end = "*/"
            continue
        if stripped.startswith("<!--"):
            top_lines.append(line)
            if "-->" not in stripped:
                comment_end = "-->"
            continue
        if (
            stripped.startswith("//")
            or stripped.startswith("#")
            or stripped.startswith("*")
        ):
            top_lines.append(line)
            continue
        if re.match(r"^(import|from)\s+", stripped):
            top_lines.append(line)
            continue
        break
    return get_requirement_markers("\n".join(top_lines))


def get_asset_requirement_markers(file_path: Path, source: str | None = None) -> list[str]:
    sidecar_path = file_path.with_suffix(file_path.suffix + ".req")
    if sidecar_path.is_file():
        return get_requirement_markers(sidecar_path.read_text(encoding="utf-8"))
    if source is None:
        return []
    return get_top_requirement_markers(source)


def iter_implementation_files(source_dirs: list[Path]) -> Iterator[Path]:
    for source_dir in source_dirs:
        if not source_dir.exists():
            raise FileNotFoundError(f"Source directory not found: {source_dir}")
        for file_path in sorted(source_dir.rglob("*")):
            if not file_path.is_file():
                continue
            if any(part in IGNORE_DIRS for part in file_path.parts):
                continue
            if file_path.suffix == ".req" and file_path.with_suffix("").is_file():
                continue
            yield file_path


def read_text_file(file_path: Path) -> str | None:
    try:
        return file_path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        return None


def is_code_file(file_path: Path) -> bool:
    return file_path.suffix.lower() in SUPPORTED_EXTS


def find_missing_function_markers(file_path: Path) -> list[str]:
    source = file_path.read_text(encoding="utf-8", errors="ignore")
    missing: list[str] = []

    if file_path.suffix.lower() == ".py":
        for node in extract_top_level_python_functions(source):
            if node.name.startswith("_") or node.name in IGNORE_FUNCS:
                continue
            docstring = ast.get_docstring(node, clean=False) or ""
            if not re.search(r"implements\s*:\s*REQ-", docstring):
                missing.append(node.name)
        return missing

    for func_name in extract_js_functions(source):
        if not get_js_function_requirement_markers(source, func_name):
            missing.append(func_name)
    return missing


def synchronize_l2_implementation_links(docs_dir: Path, source_dirs: list[Path]) -> None:
    """Synchronize source markers with L2 requirement implementation links."""
    links: dict[str, set[str]] = defaultdict(set)

    implementation_files = list(iter_implementation_files(source_dirs))
    build_docs = PROJECT_ROOT / "docs" / "scripts" / "build_docs.py"
    if build_docs.is_file():
        implementation_files.append(build_docs)

    for file_path in implementation_files:
        source = read_text_file(file_path)
        if is_code_file(file_path) and source is not None:
            function_names = extract_from_file(file_path)
            if file_has_module_implementation(file_path, function_names):
                module_id = get_impl_id(file_path)
                for req_id in get_top_requirement_markers(source):
                    if req_id.startswith("REQ-L2-"):
                        links[req_id].add(module_id)

            if file_path.suffix.lower() == ".py":
                for node in extract_top_level_python_functions(source):
                    if node.name.startswith("_") or node.name in IGNORE_FUNCS:
                        continue
                    docstring = ast.get_docstring(node, clean=False) or ""
                    for req_id in get_requirement_markers(docstring):
                        if req_id.startswith("REQ-L2-"):
                            links[req_id].add(get_impl_id(file_path, node.name))

            else:
                for func_name in extract_js_functions(source):
                    for req_id in get_js_function_requirement_markers(
                        source, func_name
                    ):
                        if req_id.startswith("REQ-L2-"):
                            links[req_id].add(get_impl_id(file_path, func_name))

        else:
            for req_id in get_asset_requirement_markers(file_path, source):
                if req_id.startswith("REQ-L2-"):
                    links[req_id].add(get_impl_id(file_path))

    for rst_file in (
        docs_dir / "02_L2_REQ_ChromeExtension.rst",
        docs_dir / "03_L2_REQ_BackendServer.rst",
    ):
        if not rst_file.is_file():
            continue
        lines = rst_file.read_text(encoding="utf-8", errors="ignore").splitlines()
        i = 0
        while i < len(lines):
            match = re.match(r"^   :id:\s*(REQ-L2-[A-Za-z0-9_-]+)\s*$", lines[i])
            if not match:
                i += 1
                continue

            req_id = match.group(1)
            satisfied_index = None
            insert_index = i + 1
            j = i + 1
            while j < len(lines) and j < i + 12:
                if lines[j].startswith("   :"):
                    insert_index = j + 1
                if lines[j].startswith("   :satisfied_by:"):
                    satisfied_index = j
                    break
                if lines[j].startswith(".. req::"):
                    break
                j += 1

            impl_ids = sorted(links.get(req_id, set()))
            if impl_ids:
                satisfaction = "   :satisfied_by: " + ", ".join(impl_ids)
                if satisfied_index is not None:
                    lines[satisfied_index] = satisfaction
                else:
                    lines.insert(insert_index, satisfaction)
                    i = insert_index
            elif satisfied_index is not None:
                del lines[satisfied_index]
                if satisfied_index < i:
                    i -= 1
            i += 1

        rst_file.write_text("\n".join(lines) + "\n", encoding="utf-8")


def group_files_by_folder(source_dirs: list[Path]) -> dict[Path, list[Path]]:
    grouped: dict[Path, list[Path]] = defaultdict(list)
    for path in iter_implementation_files(source_dirs):
        grouped[path.parent].append(path)
    return grouped


def get_impl_id(file_path: Path, function_name: str | None = None) -> str:
    relative_path = file_path.resolve().relative_to(PROJECT_ROOT).as_posix()
    implementation_id = f"IMPL-{relative_path}"
    if function_name:
        implementation_id += f"/{function_name}"
    return implementation_id


def migrate_legacy_impl_ids(source_dirs: list[Path], docs_dir: Path) -> None:
    """Rewrite legacy folder-slug IDs to repository-relative implementation IDs."""
    replacements: dict[str, str] = {}
    for source_dir in source_dirs:
        for file_path in sorted(source_dir.rglob("*")):
            if not file_path.is_file() or file_path.suffix.lower() not in SUPPORTED_EXTS:
                continue
            if any(part in IGNORE_DIRS for part in file_path.parts):
                continue

            folder_slug = file_path.parent.name
            for function_name in extract_from_file(file_path):
                replacements[f"IMPL-{folder_slug}-{function_name}"] = get_impl_id(
                    file_path, function_name
                )
            if file_has_module_implementation(
                file_path, extract_from_file(file_path)
            ):
                replacements[f"IMPL-{folder_slug}-{file_path.stem}"] = get_impl_id(
                    file_path
                )

    build_docs = PROJECT_ROOT / "docs" / "scripts" / "build_docs.py"
    if build_docs.is_file():
        replacements["IMPL-build_docs-main"] = get_impl_id(build_docs, "main")

    files_to_update: set[Path] = set()
    for source_dir in source_dirs:
        files_to_update.update(
            path
            for path in source_dir.rglob("*")
            if path.is_file() and path.suffix.lower() in SUPPORTED_EXTS
        )
    files_to_update.update(docs_dir.rglob("*.rst"))
    if build_docs.is_file():
        files_to_update.add(build_docs)

    for file_path in sorted(files_to_update):
        if file_path == build_docs:
            pass
        elif file_path.is_relative_to(PROJECT_ROOT / "docs") and file_path.suffix == ".rst":
            pass
        elif any(part in IGNORE_DIRS for part in file_path.parts):
            continue
        source = file_path.read_text(encoding="utf-8", errors="ignore")
        updated = source
        for old_id, new_id in sorted(
            replacements.items(), key=lambda item: len(item[0]), reverse=True
        ):
            updated = updated.replace(old_id, new_id)
        if updated != source:
            file_path.write_text(updated, encoding="utf-8")


def parse_existing_impl_ids(out_file: Path) -> set[str]:
    if not out_file.exists():
        return set()
    text = out_file.read_text(encoding="utf-8", errors="ignore")
    return set(
        re.findall(r"^\s*:id:\s*(IMPL-[A-Za-z0-9_$./-]+)\s*$", text, re.MULTILINE)
    )


def parse_satisfaction_links(docs_dir: Path, exclude_file: Path) -> tuple[dict[str, list[str]], dict[str, list[str]]]:
    """Return implementation links and invalid direct implementation links."""
    linked: dict[str, list[str]] = defaultdict(list)
    invalid_level_links: dict[str, list[str]] = defaultdict(list)
    if not docs_dir.exists():
        return linked, invalid_level_links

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
                if "02_L2_" not in rst_file.name and "03_L2_" not in rst_file.name:
                    invalid_level_links[target].append(rst_file.name)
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

    return linked, invalid_level_links


def parse_l2_requirement_ids(docs_dir: Path) -> set[str]:
    requirement_ids: set[str] = set()
    for name in ("02_L2_REQ_ChromeExtension.rst", "03_L2_REQ_BackendServer.rst"):
        rst_file = docs_dir / name
        if not rst_file.is_file():
            continue
        text = rst_file.read_text(encoding="utf-8", errors="ignore")
        requirement_ids.update(
            re.findall(r"^\s*:id:\s*(REQ-L2-[A-Za-z0-9_-]+)\s*$", text, re.MULTILINE)
        )
    return requirement_ids


def parse_source_requirement_markers(source_dirs: list[Path]) -> dict[str, list[str]]:
    invalid_markers: dict[str, list[str]] = defaultdict(list)
    l2_ids = parse_l2_requirement_ids(DOCS_DIR)

    implementation_files = list(iter_implementation_files(source_dirs))
    build_docs = PROJECT_ROOT / "docs" / "scripts" / "build_docs.py"
    if build_docs.is_file():
        implementation_files.append(build_docs)

    for file_path in implementation_files:
        source = read_text_file(file_path)
        if is_code_file(file_path):
            requirement_ids = get_requirement_markers(source or "")
        else:
            requirement_ids = get_asset_requirement_markers(file_path, source)
        for requirement_id in requirement_ids:
            if requirement_id not in l2_ids:
                invalid_markers[str(file_path.relative_to(PROJECT_ROOT))].append(requirement_id)
    return invalid_markers


def format_impl_blocks(impl_ids: list[str]) -> list[str]:
    return [f".. impl:: {impl_id}\n   :id: {impl_id}" for impl_id in impl_ids]


def main() -> None:
    root = PROJECT_ROOT
    docs_dir = DOCS_DIR
    out_file = OUTPUT_FILE
    out_file.parent.mkdir(parents=True, exist_ok=True)

    previous_ids = parse_existing_impl_ids(out_file)
    migrate_legacy_impl_ids(SOURCE_DIRS, docs_dir)
    synchronize_l2_implementation_links(docs_dir, SOURCE_DIRS)
    linked_map, invalid_level_links = parse_satisfaction_links(docs_dir, out_file)
    invalid_source_markers = parse_source_requirement_markers(SOURCE_DIRS)
    grouped = group_files_by_folder(SOURCE_DIRS)
    current_ids: list[str] = []
    missing_function_markers: dict[str, list[str]] = {}
    missing_module_markers: dict[str, list[str]] = {}
    missing_asset_markers: list[str] = []

    for folder, files in sorted(grouped.items()):
        seen_in_folder: dict[str, Path] = {}
        folder_funcs: list[str] = []
        folder_modules: list[Path] = []

        for file_path in sorted(files):
            if not is_code_file(file_path):
                current_ids.append(get_impl_id(file_path))
                if not get_asset_requirement_markers(file_path, read_text_file(file_path)):
                    missing_asset_markers.append(str(file_path.relative_to(root)))
                continue

            function_names = extract_from_file(file_path)
            missing = find_missing_function_markers(file_path)
            if missing:
                missing_function_markers[str(file_path.relative_to(root))] = missing

            if file_has_module_implementation(file_path, function_names):
                folder_modules.append(file_path)
                source = file_path.read_text(encoding="utf-8", errors="ignore")
                if not get_top_requirement_markers(source):
                    missing_module_markers[str(file_path.relative_to(root))] = [
                        file_path.stem
                    ]

            for func_name in function_names:
                if func_name in seen_in_folder:
                    first_file = seen_in_folder[func_name]
                    raise ValueError(
                        f"Duplicate function name '{func_name}' in folder '{folder}': "
                        f"found in '{file_path.name}' and '{first_file.name}'."
                    )
                seen_in_folder[func_name] = file_path
                folder_funcs.append(func_name)

        if not folder_funcs and not folder_modules:
            continue

        for func_name in folder_funcs:
            current_ids.append(get_impl_id(seen_in_folder[func_name], func_name))
        for module_file in sorted(set(folder_modules)):
            current_ids.append(get_impl_id(module_file))

    # Include the repository-level documentation builder as a project implementation.
    build_docs = root / "docs" / "scripts" / "build_docs.py"
    if build_docs.is_file():
        current_ids.append(get_impl_id(build_docs, "main"))
        build_docs_functions = extract_from_file(build_docs)
        if file_has_module_implementation(build_docs, build_docs_functions):
            current_ids.append(get_impl_id(build_docs))
            if not get_top_requirement_markers(
                build_docs.read_text(encoding="utf-8", errors="ignore")
            ):
                missing_module_markers[str(build_docs.relative_to(root))] = [
                    build_docs.stem
                ]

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

    if invalid_level_links:
        print("\n=== INVALID NON-L2 IMPLEMENTATION LINKS ===")
        for item in sorted(invalid_level_links):
            files_str = ", ".join(sorted(set(invalid_level_links[item])))
            print(f"  ! {item} (referenced in {files_str}); use an L2 requirement instead")

    if invalid_source_markers:
        print("\n=== SOURCE MARKERS NOT LINKED TO L2 REQUIREMENTS ===")
        for file_name, requirement_ids in sorted(invalid_source_markers.items()):
            print(f"  ! {file_name}: {', '.join(sorted(set(requirement_ids)))}")

    if missing_module_markers:
        print("\n=== MISSING MODULE IMPLEMENTATION MARKERS ===")
        for file_name, module_names in sorted(missing_module_markers.items()):
            print(f"  ! {file_name}: add implements:REQ-* at the top for module {', '.join(module_names)}")

    if missing_function_markers:
        print("\n=== MISSING FUNCTION IMPLEMENTATION MARKERS ===")
        for file_name, function_names in sorted(missing_function_markers.items()):
            print(f"  ! {file_name}: {', '.join(sorted(set(function_names)))}")

    if missing_asset_markers:
        print("\n=== MISSING ASSET IMPLEMENTATION MARKERS ===")
        for file_name in sorted(missing_asset_markers):
            print(f"  ! {file_name}: add an implements:REQ-L2-* comment or adjacent .req sidecar")


if __name__ == "__main__":
    main()
