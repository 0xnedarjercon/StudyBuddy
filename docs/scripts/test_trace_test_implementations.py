import contextlib
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from docs.scripts import trace_test_implementations
from docs.scripts.trace_test_implementations import (
    implementation_id,
    implementation_source_path,
)


class ImplementationIdParsingTests(unittest.TestCase):
    def test_implementation_id_uses_generator_format(self):
        self.assertEqual(
            implementation_id("backend/server.py", "get_recommendations"),
            "IMPL-backend/server.py/get_recommendations",
        )

    def test_source_file_id_is_traceable(self):
        self.assertEqual(
            implementation_source_path("IMPL-extension/background/background.js"),
            "extension/background/background.js",
        )

    def test_function_id_resolves_its_source_file(self):
        self.assertEqual(
            implementation_source_path(
                "IMPL-backend/server.py/get_recommendations"
            ),
            "backend/server.py",
        )

    def test_non_code_asset_is_not_runtime_traceable(self):
        self.assertIsNone(
            implementation_source_path("IMPL-extension/sidepanel/sidepanel.css")
        )

    def test_support_tests_do_not_create_product_execution_gaps(self):
        cases = [
            {"test_id": "TEST-scripts-support", "inventory": False, "requirements": []},
            {"test_id": "TEST-backend-product", "inventory": True, "requirements": []},
        ]
        results = [
            {
                "test_id": "TEST-scripts-support",
                "success": True,
                "implementation_trace": {
                    "unexpected_exercised_code": ["IMPL-docs/scripts/generate_impl_rst.py/main"]
                },
            },
            {
                "test_id": "TEST-backend-product",
                "success": True,
                "implementation_trace": {
                    "unexpected_exercised_code": ["IMPL-backend/server.py/get_recommendations"]
                },
            },
        ]
        with patch.object(
            trace_test_implementations,
            "check_all_requirement_implementations",
            return_value=({}, {}),
        ):
            gaps, _ = trace_test_implementations.validate_traceability(
                cases, results, {}, {"TEST-backend-product"}, {}
            )

        self.assertNotIn("unexpected_execution:TEST-scripts-support", gaps)
        self.assertIn("unexpected_execution:TEST-backend-product", gaps)

    def test_support_test_executions_are_not_counted_as_product_gaps(self):
        implementation = {
            "docs/scripts/generate_impl_rst.py": ["get_impl_id"]
        }
        results = [
            {
                "test_id": "TEST-scripts-support",
                "requirements": [],
                "functions": implementation.copy(),
                "module_level_files": [],
            },
            {
                "test_id": "TEST-backend-product",
                "requirements": [],
                "functions": implementation.copy(),
                "module_level_files": [],
                "setup_functions": {
                    "backend/server.py": ["configure_http_logger"]
                },
                "setup_module_level_files": ["backend/server.py"],
            },
        ]
        trace_test_implementations.compare_test_implementations(
            results, {}, {"TEST-backend-product"}
        )

        self.assertEqual(
            results[0]["implementation_trace"]["unexpected_exercised_code"], []
        )
        self.assertEqual(
            results[1]["implementation_trace"]["unexpected_exercised_code"],
            ["IMPL-docs/scripts/generate_impl_rst.py/get_impl_id"],
        )

    def test_import_setup_executions_are_not_unexpected_product_executions(self):
        results = [
            {
                "test_id": "TEST-backend-imports-server",
                "requirements": [],
                "functions": {},
                "module_level_files": [],
                "setup_functions": {
                    "backend/server.py": ["configure_http_logger"]
                },
                "setup_module_level_files": ["backend/server.py"],
            }
        ]
        trace_test_implementations.compare_test_implementations(
            results, {}, {"TEST-backend-imports-server"}
        )

        self.assertEqual(
            results[0]["implementation_trace"]["unexpected_exercised_code"], []
        )
        self.assertEqual(
            results[0]["implementation_trace"]["setup_module_level_files"],
            ["backend/server.py"],
        )

    def test_nested_python_functions_are_not_traced_as_implementations(self):
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            source_dir = root / "backend"
            source_dir.mkdir()
            source_file = source_dir / "nested_functions.py"
            source_file.write_text(
                "TOP_LEVEL = True\n"
                "def flatten_recommendation_tree():\n"
                "    def visit():\n"
                "        return None\n"
                "    visit()\n",
                encoding="utf-8",
            )
            namespace = {}

            with patch.object(trace_test_implementations, "ROOT", root):
                trace, functions, module_files = trace_test_implementations.make_trace([])
                previous_trace = sys.gettrace()
                try:
                    sys.settrace(trace)
                    exec(
                        compile(source_file.read_text(), str(source_file), "exec"),
                        namespace,
                    )
                    namespace["flatten_recommendation_tree"]()
                finally:
                    sys.settrace(previous_trace)

            self.assertEqual(
                functions["backend/nested_functions.py"],
                {"flatten_recommendation_tree"},
            )
            self.assertEqual(module_files, {"backend/nested_functions.py"})

    def test_python_module_execution_during_test_import_is_traced(self):
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            source_dir = root / "backend"
            test_dir = source_dir / "tests"
            test_dir.mkdir(parents=True)
            (source_dir / "__init__.py").write_text("", encoding="utf-8")
            (source_dir / "module.py").write_text(
                "def initialize_module():\n"
                "    return 1\n"
                "MODULE_VALUE = initialize_module()\n",
                encoding="utf-8",
            )
            test_file = test_dir / "test_module.py"
            test_file.write_text(
                "import unittest\n"
                "from backend import module\n"
                "class TestModuleExecution(unittest.TestCase):\n"
                "    def test_module_execution_is_traced(self):\n"
                "        self.assertEqual(module.MODULE_VALUE, 1)\n",
                encoding="utf-8",
            )
            output = io.StringIO()
            old_path = list(sys.path)
            previous_backend_modules = {
                name: module
                for name, module in sys.modules.items()
                if name == "backend" or name.startswith("backend.")
            }
            for name in previous_backend_modules:
                del sys.modules[name]
            try:
                with (
                    patch.object(trace_test_implementations, "ROOT", root),
                    patch.object(
                        trace_test_implementations, "PYTHON_TEST_DIRS", (test_dir,)
                    ),
                    patch.object(trace_test_implementations, "PYTHON_SUPPORT_TESTS", ()),
                    contextlib.redirect_stdout(output),
                ):
                    result = trace_test_implementations.run_python_test_child(
                        "backend/tests/test_module.py",
                        "TestModuleExecution",
                        "test_module_execution_is_traced",
                    )
            finally:
                sys.path[:] = old_path
                for name in list(sys.modules):
                    if name == "backend" or name.startswith("backend."):
                        del sys.modules[name]
                sys.modules.update(previous_backend_modules)

            self.assertEqual(result, 0, output.getvalue())
            payload = json.loads(output.getvalue())
            self.assertIn(
                "backend/module.py", payload["setup_module_level_files"]
            )
            self.assertIn(
                "initialize_module", payload["setup_functions"]["backend/module.py"]
            )
            self.assertEqual(payload["module_level_files"], [])
            self.assertEqual(payload["functions"], {})

    def test_nested_javascript_functions_are_not_traced_as_implementations(self):
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            source_file = root / "extension" / "nested-functions.js"
            source_file.parent.mkdir()
            source_file.write_text(
                "const initialized = true;\n"
                "function outer() {\n"
                "  function visit() {}\n"
                "  visit();\n"
                "}\n"
                "outer();\n",
                encoding="utf-8",
            )
            coverage_dir = root / "coverage"
            coverage_dir.mkdir()
            coverage_file = coverage_dir / "coverage-1.json"
            coverage_file.write_text(
                json.dumps(
                    {
                        "result": [
                            {
                                "url": source_file.as_uri(),
                                "functions": [
                                    {"functionName": "outer", "ranges": [{"count": 1}]},
                                    {"functionName": "visit", "ranges": [{"count": 1}]},
                                    {"functionName": "", "ranges": [{"count": 1}]},
                                ],
                            }
                        ]
                    }
                ),
                encoding="utf-8",
            )

            with patch.object(trace_test_implementations, "ROOT", root):
                functions, module_files = trace_test_implementations.read_javascript_coverage(
                    coverage_dir
                )

            self.assertEqual(functions["extension/nested-functions.js"], {"outer"})
            self.assertEqual(
                module_files,
                {"extension/nested-functions.js"},
            )
            coverage_file.write_text(
                json.dumps(
                    {
                        "result": [
                            {
                                "url": f"{source_file.as_uri()}?function-under-test=outer",
                                "functions": [
                                    {"functionName": "", "ranges": [{"count": 1}]}
                                ],
                            }
                        ]
                    }
                ),
                encoding="utf-8",
            )
            with patch.object(trace_test_implementations, "ROOT", root):
                _, partial_module_files = (
                    trace_test_implementations.read_javascript_coverage(coverage_dir)
                )
            self.assertEqual(partial_module_files, set())
