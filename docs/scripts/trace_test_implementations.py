#!/usr/bin/env python3
"""Run tests individually and compare their execution traces with L2 links."""

import ast
import contextlib
import importlib.util
import io
import json
import os
import re
import subprocess
import sys
import tempfile
import unittest
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
from pathlib import Path
from urllib.parse import unquote, urlsplit

if __package__:
    from . import generate_impl_rst
else:
    import generate_impl_rst

try:
    from tree_sitter_language_pack import get_parser
except ImportError:  # pragma: no cover
    get_parser = None


ROOT = Path(__file__).resolve().parents[2]
EXCLUDED_PARTS = {".git", ".venv", "__pycache__", "node_modules", "tests", "_build"}
TRACEABLE_SUFFIXES = {".py", ".js", ".mjs", ".cjs"}
CODE_EXTS = generate_impl_rst.SUPPORTED_EXTS | {".tsx", ".jsx"}
EXT_TO_TS_LANG = {
    ".py": "python",
    ".js": "javascript",
    ".mjs": "javascript",
    ".cjs": "javascript",
    ".jsx": "javascript",
    ".ts": "typescript",
    ".tsx": "tsx",
}
UI_PATH_PREFIXES = ("extension/sidepanel/", "extension/content/")

REQUIREMENT_FILES = (
    ROOT / "docs" / "02_L2_REQ_ChromeExtension.rst",
    ROOT / "docs" / "03_L2_REQ_BackendServer.rst",
)
TEST_INVENTORY = ROOT / "docs" / "07_tests.rst"
REVIEWED_WARNINGS_PATH = ROOT / "docs" / "reviewed_traceability_warnings.json"
PYTHON_TEST_DIRS = (ROOT / "backend" / "tests",)
PYTHON_SUPPORT_TESTS = (
    ROOT / "docs" / "scripts" / "test_generate_impl_rst.py",
    ROOT / "docs" / "scripts" / "test_trace_test_implementations.py",
)
JAVASCRIPT_TEST_DIR = ROOT / "extension" / "tests"
TRACER_PATH = Path(__file__).resolve().relative_to(ROOT).as_posix()

SYNTHETIC_FUNC_NAMES = {
    "<module>",
    "<lambda>",
    "<listcomp>",
    "<dictcomp>",
    "<setcomp>",
    "<genexpr>",
    "(anonymous)",
    "<anonymous>",
    "(closure)",
}


def is_real_function_name(name: str) -> bool:
    """Return True only for named user functions/methods, ignoring lambdas, comprehensions, anonymous closures, and dunders."""
    if not name or name in SYNTHETIC_FUNC_NAMES:
        return False
    if (name.startswith("<") and name.endswith(">")) or (name.startswith("(") and name.endswith(")")):
        return False
    if len(name) > 4 and name.startswith("__") and name.endswith("__"):
        return False
    return True


def parse_field(lines, field_name):
    values = []
    in_field = False
    field_indent = 0
    prefix = f":{field_name}:"
    for line in lines:
        stripped = line.strip()
        indent = len(line) - len(line.lstrip())
        if stripped.startswith(prefix):
            in_field = True
            field_indent = indent
            values.extend(item.strip() for item in stripped[len(prefix) :].split(",") if item.strip())
        elif in_field and stripped and indent > field_indent and not stripped.startswith(":"):
            values.extend(item.strip() for item in stripped.split(",") if item.strip())
        elif in_field and (not stripped or indent <= field_indent):
            in_field = False
    return sorted(set(values))


def parse_requirements():
    requirements = {}
    for requirement_file in REQUIREMENT_FILES:
        if not requirement_file.is_file():
            continue
        blocks = requirement_file.read_text(encoding="utf-8").split(".. req:: ")
        for block in blocks[1:]:
            lines = block.splitlines()
            requirement_id = next(
                (line.split(":", 2)[2].strip() for line in lines if line.strip().startswith(":id:")), None
            )
            if requirement_id:
                requirements[requirement_id] = {
                    "status": next(
                        (line.split(":", 2)[2].strip() for line in lines if line.strip().startswith(":status:")), ""
                    ),
                    "verified_by": parse_field(lines, "verified_by"),
                    "satisfied_by": parse_field(lines, "satisfied_by"),
                }
    return requirements


def inventory_test_ids():
    if not TEST_INVENTORY.is_file():
        return set()
    return {
        line.strip()[len(".. test:: ") :].strip()
        for line in TEST_INVENTORY.read_text(encoding="utf-8").splitlines()
        if line.strip().startswith(".. test:: ")
    }


def requirement_markers(text):
    return sorted(set(re.findall(r"\bverifies:(REQ-[A-Za-z0-9_-]+)", text or "")))


def python_test_cases():
    paths = []
    for directory in PYTHON_TEST_DIRS:
        if directory.is_dir():
            paths.extend(sorted(directory.glob("test*.py")))
    paths.extend(path for path in PYTHON_SUPPORT_TESTS if path.exists())

    cases = []
    for path in paths:
        source = path.read_text(encoding="utf-8")
        tree = ast.parse(source, filename=str(path))
        folder = path.parent.parent.name if path.parent.name == "tests" else path.parent.name
        for node in tree.body:
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                if node.name.startswith("test"):
                    cases.append(_python_case(path, folder, None, node))
            elif isinstance(node, ast.ClassDef):
                for member in node.body:
                    if isinstance(member, (ast.FunctionDef, ast.AsyncFunctionDef)):
                        if member.name.startswith("test"):
                            cases.append(_python_case(path, folder, node.name, member))
    return cases


def _python_case(path, folder, class_name, node):
    name = node.name[5:] if node.name.startswith("test_") else node.name
    return {
        "test_id": f"TEST-{folder}-{name}",
        "path": path.relative_to(ROOT).as_posix(),
        "class_name": class_name,
        "method_name": node.name,
        "requirements": requirement_markers(ast.get_docstring(node)),
        "language": "python",
        "inventory": path.parent.name == "tests" and path.parent.parent.name in {"backend", "extension"},
    }


def javascript_test_cases():
    if not JAVASCRIPT_TEST_DIR.is_dir():
        return []
    cases = []
    title_pattern = re.compile(r"\btest(?:\.(?:only|skip|todo))?\s*\(\s*([\"'`])((?:\\.|(?!\1).)*)\1", re.MULTILINE)
    for path in sorted(JAVASCRIPT_TEST_DIR.glob("test*.js")):
        source = path.read_text(encoding="utf-8")
        for match in title_pattern.finditer(source):
            title = match.group(2).strip()
            slug = re.sub(r"[^A-Za-z0-9_-]+", "-", title).strip("-")
            preceding = source[: match.start()].rstrip()
            comment_start = preceding.rfind("/**")
            comment = preceding[comment_start:] if comment_start >= 0 else ""
            marker_text = comment[3:-2] if comment.startswith("/**") and comment.endswith("*/") else ""
            cases.append(
                {
                    "test_id": f"TEST-extension-{slug}",
                    "path": path.relative_to(ROOT).as_posix(),
                    "title": title,
                    "requirements": requirement_markers(marker_text),
                    "language": "javascript",
                    "inventory": True,
                }
            )
    return cases


def project_source_path(filename):
    path = Path(filename).resolve()
    try:
        relative = path.relative_to(ROOT)
    except ValueError:
        return None
    if EXCLUDED_PARTS.intersection(relative.parts):
        return None
    if path.suffix not in TRACEABLE_SUFFIXES:
        return None
    return relative.as_posix()


@lru_cache(maxsize=None)
def generated_function_names(source_file: str) -> frozenset[str]:
    return frozenset(generate_impl_rst.extract_from_file(Path(source_file)))


@lru_cache(maxsize=None)
def has_generated_module_implementation(source_file: str) -> bool:
    path = Path(source_file)
    return generate_impl_rst.file_has_module_implementation(
        path, list(generated_function_names(str(path)))
    )


def make_trace(test_source_paths):
    functions = defaultdict(set)
    module_level_files = set()
    root_prefix = str(ROOT) + os.sep
    excluded_test_paths = {str(path.resolve()) for path in test_source_paths}

    def trace(frame, event, arg):
        if event != "call":
            return None
        filename = frame.f_code.co_filename
        if not filename.startswith(root_prefix) or filename in excluded_test_paths:
            return None
        source_path = filename[len(root_prefix) :].replace(os.sep, "/")
        parts = source_path.split("/")
        if (
            Path(filename).suffix not in TRACEABLE_SUFFIXES
            or EXCLUDED_PARTS.intersection(parts)
            or source_path == TRACER_PATH
        ):
            return None
        code_name = frame.f_code.co_name
        if code_name == "<module>":
            if has_generated_module_implementation(filename):
                module_level_files.add(source_path)
        elif is_real_function_name(code_name):
            qualified_name = getattr(frame.f_code, "co_qualname", code_name)
            if (
                qualified_name == code_name
                and code_name in generated_function_names(filename)
            ):
                functions[source_path].add(code_name)
        return None

    return trace, functions, module_level_files


def run_python_test_child(relative_path, class_name, method_name):
    test_paths = [case["path"] for case in python_test_cases()]
    trace, functions, module_files = make_trace([ROOT / path for path in test_paths])
    sys.path.insert(0, str(ROOT))
    result_stream = io.StringIO()
    result = None
    error_text = ""
    setup_functions = {}
    setup_module_files = set()

    try:
        with contextlib.redirect_stdout(result_stream), contextlib.redirect_stderr(result_stream):
            sys.settrace(trace)
            try:
                module_path = ROOT / relative_path
                module_name = f"_trace_test_{module_path.stem}"
                spec = importlib.util.spec_from_file_location(module_name, module_path)
                module = importlib.util.module_from_spec(spec)
                sys.modules[module_name] = module
                spec.loader.exec_module(module)
                setup_functions = {
                    path: set(names) for path, names in functions.items()
                }
                setup_module_files = set(module_files)
                functions.clear()
                module_files.clear()

                test_case = (
                    getattr(module, class_name)(method_name)
                    if class_name
                    else getattr(module, method_name)()
                )
                suite = unittest.TestSuite([test_case])
                runner = unittest.TextTestRunner(stream=result_stream, verbosity=0)
                result = runner.run(suite)
            finally:
                sys.settrace(None)
    except Exception as error:
        error_text = f"{type(error).__name__}: {error}"

    payload = {
        "success": result is not None and result.wasSuccessful(),
        "functions": {path: sorted(names) for path, names in functions.items()},
        "module_level_files": sorted(module_files),
        "setup_functions": {
            path: sorted(names) for path, names in setup_functions.items()
        },
        "setup_module_level_files": sorted(setup_module_files),
        "failure": (
            result_stream.getvalue()
            if result is not None and not result.wasSuccessful()
            else error_text if result is None else ""
        ),
    }
    print(json.dumps(payload))
    return 0 if payload["success"] else 1


def run_python_case(case):
    command = [
        sys.executable,
        str(Path(__file__).resolve()),
        "--run-python-test",
        case["path"],
        case["class_name"] or "",
        case["method_name"],
    ]
    result = subprocess.run(command, cwd=ROOT, capture_output=True, text=True, check=False)
    if result.stdout.strip():
        try:
            payload = json.loads(result.stdout)
        except json.JSONDecodeError:
            payload = {}
    else:
        payload = {}
    if not payload:
        payload = {
            "success": False,
            "functions": {},
            "module_level_files": [],
            "setup_functions": {},
            "setup_module_level_files": [],
            "failure": result.stderr or result.stdout or "Python test subprocess failed.",
        }
    payload.update(
        {
            "test_id": case["test_id"],
            "requirements": case["requirements"],
            "success": result.returncode == 0 and payload.get("success", False),
        }
    )
    return payload


def read_javascript_coverage(coverage_dir):
    functions = defaultdict(set)
    module_files = set()
    for report_path in Path(coverage_dir).glob("coverage-*.json"):
        report = json.loads(report_path.read_text(encoding="utf-8"))
        for script in report.get("result", []):
            parsed_url = urlsplit(unquote(script.get("url", "")))
            source_path = project_source_path(parsed_url.path)
            if not source_path:
                continue
            generated_names = generated_function_names(str(ROOT / source_path))
            partial_evaluation = (
                "function-under-test" in parsed_url.query
                or "partial-test-section" in parsed_url.query
            )
            for function in script.get("functions", []):
                count = max((item.get("count", 0) for item in function.get("ranges", [])), default=0)
                if not count:
                    continue
                name = function.get("functionName", "")
                if name:
                    if is_real_function_name(name) and name in generated_names:
                        functions[source_path].add(name)
                elif (
                    not partial_evaluation
                    and has_generated_module_implementation(str(ROOT / source_path))
                ):
                    module_files.add(source_path)
    return functions, module_files


def get_js_import_baseline(test_rel_path):
    with tempfile.TemporaryDirectory(prefix="studybuddy-v8-baseline-") as baseline_dir:
        environment = os.environ.copy()
        environment["NODE_V8_COVERAGE"] = baseline_dir
        subprocess.run(
            ["node", "--test", "--test-name-pattern=^$", str(ROOT / test_rel_path)],
            cwd=ROOT,
            env=environment,
            capture_output=True,
            text=True,
            check=False,
        )
        return read_javascript_coverage(baseline_dir)


def run_javascript_case(case, baseline=None):
    coverage_dir_context = tempfile.TemporaryDirectory(prefix="studybuddy-v8-coverage-")
    with coverage_dir_context as coverage_dir:
        environment = os.environ.copy()
        environment["NODE_V8_COVERAGE"] = coverage_dir
        pattern = f"^{re.escape(case['title'])}$"
        result = subprocess.run(
            ["node", "--test", f"--test-name-pattern={pattern}", str(ROOT / case["path"])],
            cwd=ROOT,
            env=environment,
            capture_output=True,
            text=True,
            check=False,
        )
        functions, module_files = read_javascript_coverage(coverage_dir)

    if baseline is not None:
        base_funcs, base_modules = baseline
        module_files -= base_modules
        for src_path in list(functions.keys()):
            functions[src_path] -= base_funcs.get(src_path, set())
            if not functions[src_path]:
                del functions[src_path]

    pass_match = re.search(r"(?m)^# pass (\d+)$", result.stdout)
    matched_test_passed = pass_match is not None and int(pass_match.group(1)) == 1
    success = result.returncode == 0 and matched_test_passed
    failure = ""
    if not success:
        failure = result.stdout + result.stderr
        if result.returncode == 0 and not matched_test_passed:
            failure += "\nExpected exactly one matching test to pass."
    return {
        "test_id": case["test_id"],
        "requirements": case["requirements"],
        "success": success,
        "functions": {path: sorted(names) for path, names in functions.items()},
        "module_level_files": sorted(module_files),
        "failure": failure,
    }


def implementation_id(path, function=None):
    return generate_impl_rst.get_impl_id(ROOT / path, function)


def implementation_source_path(identifier):
    match = re.match(r"^IMPL-(.+?\.(?:py|js|mjs|cjs))(?:/[^/]+)?$", identifier)
    return match.group(1) if match else None


def traced_implementation_ids(test_result):
    ids = {implementation_id(path) for path in test_result["module_level_files"]}
    ids.update(
        implementation_id(path)
        for path in test_result.get("setup_module_level_files", [])
    )
    for path, names in test_result["functions"].items():
        ids.update(implementation_id(path, name) for name in names)
    for path, names in test_result.get("setup_functions", {}).items():
        ids.update(implementation_id(path, name) for name in names)
    return ids


def setup_implementation_ids(test_result):
    ids = {
        implementation_id(path)
        for path in test_result.get("setup_module_level_files", [])
    }
    for path, names in test_result.get("setup_functions", {}).items():
        ids.update(implementation_id(path, name) for name in names)
    return ids


def _parse_impl_id(impl_id: str, project_root: Path) -> tuple[str, str | None]:
    body = impl_id[len("IMPL-") :].strip()
    if (project_root / body).is_file():
        return body, None
    if "/" in body:
        maybe_file, maybe_func = body.rsplit("/", 1)
        if (project_root / maybe_file).is_file() or Path(maybe_file).suffix:
            return maybe_file, maybe_func
    return body, None


def _extract_exact_function_code(file_path: Path, func_name: str) -> tuple[str | None, tuple[int, int] | None]:
    source = file_path.read_text(encoding="utf-8", errors="ignore")
    lines = source.splitlines()
    ext = file_path.suffix.lower()

    if ext == ".py":
        for node in generate_impl_rst.extract_top_level_python_functions(source):
            if node.name == func_name:
                start = node.decorator_list[0].lineno if node.decorator_list else node.lineno
                end = node.end_lineno or node.lineno
                return "\n".join(lines[start - 1 : end]), (start, end)
        return None, None

    if get_parser is None:
        return source, (1, len(lines))

    lang = EXT_TO_TS_LANG.get(ext)
    if not lang:
        return None, None

    source_bytes = source.encode("utf-8")
    root = get_parser(lang).parse(source_bytes).root_node
    func_nodes = {
        "function_declaration",
        "generator_function_declaration",
        "method_definition",
        "arrow_function",
        "function_expression",
    }

    def walk(node):
        if node.type in func_nodes:
            name_node = node.child_by_field_name("name")
            matched = False
            span_node = node
            if (
                name_node
                and source_bytes[name_node.start_byte : name_node.end_byte].decode("utf-8", errors="ignore")
                == func_name
            ):
                matched = True
            elif (
                node.type in {"arrow_function", "function_expression"}
                and node.parent
                and node.parent.type == "variable_declarator"
            ):
                var_name = node.parent.child_by_field_name("name")
                if (
                    var_name
                    and source_bytes[var_name.start_byte : var_name.end_byte].decode("utf-8", errors="ignore")
                    == func_name
                ):
                    matched = True
                    while span_node.parent and span_node.parent.type in {
                        "variable_declarator",
                        "lexical_declaration",
                        "variable_declaration",
                        "export_statement",
                    }:
                        span_node = span_node.parent
            if matched:
                start = span_node.start_point[0] + 1
                end = span_node.end_point[0] + 1
                return "\n".join(lines[start - 1 : end]), (start, end)

        for child in node.children:
            res = walk(child)
            if res[0] is not None:
                return res
        return None, None

    return walk(root)


def _fallback_inspect_requirement_implementations(
    requirement: dict, project_root: Path = ROOT, docs_dir: Path = ROOT / "docs"
) -> dict:
    """Inspect linked :satisfied_by: implementations and check DOM/style hooks on UI JS slices."""
    req_id = requirement.get("id") or requirement.get("target_req_id", "")
    impl_ids = [item for item in requirement.get("satisfied_by", []) if item.startswith("IMPL-")]
    extracted_items: list[dict] = []
    issues: list[str] = []

    if not impl_ids:
        issues.append(f"{req_id} has no IMPL-* entries in :satisfied_by:.")

    for impl_id in impl_ids:
        rel_path, func_name = _parse_impl_id(impl_id, project_root)
        abs_path = project_root / rel_path
        if not abs_path.is_file():
            issues.append(f"{impl_id}: target file '{rel_path}' does not exist.")
            continue

        ext = abs_path.suffix.lower()
        is_code = ext in CODE_EXTS

        if func_name:
            code_slice, line_span = _extract_exact_function_code(abs_path, func_name)
            if code_slice is None:
                issues.append(f"{impl_id}: function '{func_name}' not found in '{rel_path}'.")
                continue
            extracted_items.append(
                {
                    "impl_id": impl_id,
                    "kind": "function",
                    "file": rel_path,
                    "function": func_name,
                    "lines": line_span,
                    "code": code_slice,
                }
            )
        else:
            content = abs_path.read_text(encoding="utf-8", errors="ignore")
            extracted_items.append(
                {
                    "impl_id": impl_id,
                    "kind": "module" if is_code else "asset",
                    "file": rel_path,
                    "function": None,
                    "lines": (1, len(content.splitlines())),
                    "code": content,
                }
            )

    ui_js_code = "\n".join(
        item["code"]
        for item in extracted_items
        if item["file"].startswith(UI_PATH_PREFIXES) and Path(item["file"]).suffix.lower() in {".js", ".mjs", ".cjs"}
    )
    if ui_js_code:
        queried_ids = set(re.findall(r"""\bgetElementById\s*\(\s*["'`]([^"'`]+)["'`]\s*\)""", ui_js_code))
        styled_classes: set[str] = set()
        for sel in re.findall(
            r"""\b(?:querySelector(?:All)?|closest|matches)\s*\(\s*["'`]([^"'`]+)["'`]\s*\)""", ui_js_code
        ):
            queried_ids.update(re.findall(r"#([A-Za-z0-9_-]+)", sel))
            styled_classes.update(re.findall(r"\.([A-Za-z0-9_-]+)", sel))
        for args in re.findall(r"""\bclassList\.(?:add|remove|toggle|contains|replace)\s*\(([^)]+)\)""", ui_js_code):
            styled_classes.update(re.findall(r"""["'`]([A-Za-z0-9_-]+)["'`]""", args))

        linked_files = {item["file"] for item in extracted_items}
        ext_dir = project_root / "extension"

        if queried_ids and ext_dir.is_dir():
            for html_path in sorted(ext_dir.rglob("*.html")):
                rel_html = html_path.relative_to(project_root).as_posix()
                html_ids = set(
                    re.findall(
                        r"""\bid\s*=\s*["']([^"']+)["']""", html_path.read_text(encoding="utf-8", errors="ignore")
                    )
                )
                if (queried_ids & html_ids) and rel_html not in linked_files:
                    issues.append(
                        f"Missing HTML link: {generate_impl_rst.get_impl_id(html_path)} "
                        f"defines IDs queried by JS ({sorted(queried_ids & html_ids)})."
                    )

        if (styled_classes or queried_ids) and ext_dir.is_dir():
            for css_path in sorted(ext_dir.rglob("*.css")):
                rel_css = css_path.relative_to(project_root).as_posix()
                css_text = css_path.read_text(encoding="utf-8", errors="ignore")
                css_classes = set(re.findall(r"\.([A-Za-z0-9_-]+)", css_text))
                css_ids = set(re.findall(r"#([A-Za-z0-9_-]+)", css_text))
                if ((styled_classes & css_classes) or (queried_ids & css_ids)) and rel_css not in linked_files:
                    issues.append(
                        f"Missing CSS link: {generate_impl_rst.get_impl_id(css_path)} "
                        "defines styles referenced by JS."
                    )

    return {"req_id": req_id, "valid": len(issues) == 0, "implementations": extracted_items, "issues": issues}


inspect_requirement_implementations = _fallback_inspect_requirement_implementations


def load_reviewed_warnings() -> dict[str, set[str]]:
    """Load reviewed HTML/CSS warnings from docs/reviewed_traceability_warnings.json."""
    if not REVIEWED_WARNINGS_PATH.is_file():
        return {}
    try:
        raw = json.loads(REVIEWED_WARNINGS_PATH.read_text(encoding="utf-8"))
        return {req_id: set(items) for req_id, items in raw.items() if isinstance(items, list)}
    except Exception:
        return {}


def check_all_requirement_implementations(requirements: dict) -> tuple[dict[str, str], dict[str, str]]:
    """
    Run `inspect_requirement_implementations` on every implemented requirement.
    Returns (hard_gaps, unreviewed_warnings).
    """
    reviewed = load_reviewed_warnings()
    hard_gaps: dict[str, str] = {}
    unreviewed_warnings: dict[str, str] = {}

    for req_id, req in requirements.items():
        if req["status"] != "implemented":
            continue

        result = inspect_requirement_implementations(
            {"id": req_id, "satisfied_by": req["satisfied_by"]}, project_root=ROOT, docs_dir=ROOT / "docs"
        )
        reviewed_for_req = reviewed.get(req_id, set()) | reviewed.get("*", set())

        for idx, issue in enumerate(result.get("issues", [])):
            if issue.startswith(("Missing HTML link:", "Missing CSS link:")):
                m = re.search(r"\b(IMPL-[^\s:()]+)", issue)
                asset_id = m.group(1) if m else issue
                if asset_id in reviewed_for_req or issue in reviewed_for_req:
                    continue
                unreviewed_warnings[f"asset_warning:{req_id}:{asset_id}"] = issue
            else:
                hard_gaps[f"impl:{req_id}:{idx}"] = issue

    return hard_gaps, unreviewed_warnings


def compare_test_implementations(
    test_results, requirements, product_test_ids: set[str] | None = None
):
    result_by_id = {result["test_id"]: result for result in test_results}
    observed_by_test = {result["test_id"]: traced_implementation_ids(result) for result in test_results}
    requirement_coverage = {}
    for test_result in test_results:
        observed = traced_implementation_ids(test_result)
        linked_code = set()
        linked_assets = set()
        per_requirement = {}
        for requirement_id in test_result["requirements"]:
            requirement = requirements.get(requirement_id)
            if not requirement:
                continue
            expected = set(requirement["satisfied_by"])
            code = {item for item in expected if implementation_source_path(item) is not None}
            assets = expected - code
            linked_code.update(code)
            linked_assets.update(assets)
            per_requirement[requirement_id] = {
                "exercised": sorted(code & observed),
                "not_exercised": sorted(code - observed),
                "static_assets": sorted(assets),
            }
        unexpected_code = sorted(observed - linked_code)
        unexpected_code = sorted(set(unexpected_code) - setup_implementation_ids(test_result))
        if product_test_ids is not None and test_result["test_id"] not in product_test_ids:
            unexpected_code = []
        test_result["implementation_trace"] = {
            "called_functions": test_result.pop("functions"),
            "module_level_files": test_result.pop("module_level_files"),
            "setup_called_functions": test_result.pop("setup_functions", {}),
            "setup_module_level_files": test_result.pop(
                "setup_module_level_files", []
            ),
            "exercised_linked_code": sorted(linked_code & observed),
            "not_exercised_linked_code": sorted(linked_code - observed),
            "unexpected_exercised_code": unexpected_code,
            "static_assets_not_runtime_traced": sorted(linked_assets),
            "by_requirement": per_requirement,
        }
    for requirement_id, requirement in requirements.items():
        if requirement["status"] != "implemented":
            continue
        expected_code = {item for item in requirement["satisfied_by"] if implementation_source_path(item) is not None}
        observed = set()
        for test_id in requirement["verified_by"]:
            if test_id in result_by_id:
                observed.update(observed_by_test[test_id])
        requirement_coverage[requirement_id] = {
            "exercised": sorted(expected_code & observed),
            "not_exercised": sorted(expected_code - observed),
            "static_assets": sorted(set(requirement["satisfied_by"]) - expected_code),
        }
    return requirement_coverage


def validate_traceability(test_cases, test_results, requirements, inventory, requirement_coverage):
    inventory_cases = [case for case in test_cases if case["inventory"]]
    case_by_id = {case["test_id"]: case for case in inventory_cases}
    gaps = {}

    for test_id in sorted(set(case_by_id) - inventory):
        gaps[f"test:{test_id}"] = "test is missing from docs/07_tests.rst"
    for test_id in sorted(inventory - set(case_by_id)):
        gaps[f"test:{test_id}"] = "inventory entry has no discovered test"

    for requirement_id, requirement in requirements.items():
        if requirement["status"] != "implemented":
            continue
        linked_tests = set(requirement["verified_by"])
        if not linked_tests:
            gaps[requirement_id] = "no :verified_by: test link"
            continue
        unknown = linked_tests - inventory
        if unknown:
            gaps[requirement_id] = f"unknown test IDs: {', '.join(sorted(unknown))}"
        absent_markers = sorted(
            test_id
            for test_id in linked_tests
            if requirement_id not in case_by_id.get(test_id, {}).get("requirements", [])
        )
        if absent_markers:
            gaps[requirement_id] = "listed in :verified_by: but missing verifies: marker in " + ", ".join(
                absent_markers
            )

    for test_id, case in case_by_id.items():
        for requirement_id in case["requirements"]:
            requirement = requirements.get(requirement_id)
            if not requirement:
                gaps[f"test:{test_id}:{requirement_id}"] = "marker references an unknown requirement"
            elif test_id not in requirement["verified_by"]:
                gaps[f"test:{test_id}:{requirement_id}"] = "verifies: marker is missing from requirement :verified_by:"

    failed_tests = {result["test_id"]: result["failure"] for result in test_results if not result["success"]}
    if failed_tests:
        for test_id, failure in failed_tests.items():
            gaps[f"execution:{test_id}"] = failure

    for result in test_results:
        if result["test_id"] not in case_by_id:
            continue
        unexpected = result.get("implementation_trace", {}).get("unexpected_exercised_code", [])
        if unexpected:
            gaps[f"unexpected_execution:{result['test_id']}"] = "exercised unlinked implementation(s): " + ", ".join(
                unexpected
            )

    for requirement_id, coverage in requirement_coverage.items():
        not_exercised = coverage.get("not_exercised", [])
        if not_exercised:
            gaps[f"unexercised_implementation:{requirement_id}"] = (
                "linked implementation(s) were never exercised by verified tests: " + ", ".join(not_exercised)
            )

    impl_gaps, html_css_warnings = check_all_requirement_implementations(requirements)
    gaps.update(impl_gaps)

    return gaps, html_css_warnings

    impl_gaps, html_css_warnings = check_all_requirement_implementations(requirements)
    gaps.update(impl_gaps)

    return gaps, html_css_warnings


def run_all_tests(max_workers: int | None = None):
    py_cases = python_test_cases()
    js_cases = javascript_test_cases()
    cases = py_cases + js_cases
    worker_count = max_workers or min(8, os.cpu_count() or 4)

    js_test_paths = sorted({case["path"] for case in js_cases})
    js_baselines: dict[str, tuple[dict, set]] = {}
    if js_test_paths:
        with ThreadPoolExecutor(max_workers=worker_count) as pool:
            for path, base in zip(js_test_paths, pool.map(get_js_import_baseline, js_test_paths)):
                js_baselines[path] = base

    def _run_one(case):
        if case["language"] == "python":
            return run_python_case(case)
        return run_javascript_case(case, baseline=js_baselines.get(case["path"]))

    with ThreadPoolExecutor(max_workers=worker_count) as pool:
        results = list(pool.map(_run_one, cases))

    return cases, results


def main():
    if len(sys.argv) == 5 and sys.argv[1] == "--run-python-test":
        return run_python_test_child(sys.argv[2], sys.argv[3] or None, sys.argv[4])

    test_cases, test_results = run_all_tests()
    requirements = parse_requirements()
    inventory = inventory_test_ids()
    product_test_ids = {
        case["test_id"] for case in test_cases if case["inventory"]
    }
    requirement_coverage = compare_test_implementations(
        test_results, requirements, product_test_ids
    )
    traceability_gaps, traceability_warnings = validate_traceability(
        test_cases, test_results, requirements, inventory, requirement_coverage
    )

    uncovered_implementation_links = [
        implementation_id
        for coverage in requirement_coverage.values()
        for implementation_id in coverage["not_exercised"]
    ]
    unexpected_implementation_links = [
        impl_id
        for result in test_results
        for impl_id in result.get("implementation_trace", {}).get("unexpected_exercised_code", [])
    ]
    static_asset_links = [
        implementation_id
        for coverage in requirement_coverage.values()
        for implementation_id in coverage["static_assets"]
    ]
    report = {
        "tests": test_results,
        "requirement_implementation_coverage": requirement_coverage,
        "summary": {
            "tests_run": len(test_results),
            "tests_passed": sum(result["success"] for result in test_results),
            "implemented_requirements": sum(
                requirement["status"] == "implemented" for requirement in requirements.values()
            ),
            "traceability_gaps": traceability_gaps,
            "traceability_warnings": traceability_warnings,
            "unexercised_requirement_implementation_links": len(uncovered_implementation_links),
            "unexpected_exercised_implementation_links": len(unexpected_implementation_links),
            "static_asset_links_not_runtime_traced": len(static_asset_links),
        },
    }
    print(json.dumps(report, indent=2))
    Path("docs/_build/test_traceability_report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    return 0 if not traceability_gaps else 1


if __name__ == "__main__":
    raise SystemExit(main())
