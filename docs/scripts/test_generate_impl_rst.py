import importlib.util
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


GENERATOR_PATH = Path(__file__).with_name("generate_impl_rst.py")
SPEC = importlib.util.spec_from_file_location("generate_impl_rst", GENERATOR_PATH)
generator = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(generator)


class ImplementationGeneratorTests(unittest.TestCase):
    def test_top_asset_markers_inside_html_and_css_comments_are_read(self):
        sources = (
            "<!--\nimplements:REQ-L2-TEST-001\n-->\n<!doctype html>\n",
            "/*\nimplements:REQ-L2-TEST-001\n*/\nbody {}\n",
        )

        for source in sources:
            with self.subTest(source=source):
                self.assertEqual(
                    generator.get_top_requirement_markers(source),
                    ["REQ-L2-TEST-001"],
                )

    def test_python_module_and_function_markers_are_synchronized(self):
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            source_dir = root / "extension"
            docs_dir = root / "docs"
            source_dir.mkdir()
            docs_dir.mkdir()
            source_file = source_dir / "module.py"
            source_file.write_text(
                "# implements:REQ-L2-TEST-001\n"
                "VALUE = 1\n"
                "\n"
                "def run():\n"
                '    """implements:REQ-L2-TEST-001"""\n'
                "    return VALUE\n",
                encoding="utf-8",
            )
            requirement_file = docs_dir / "02_L2_REQ_ChromeExtension.rst"
            requirement_file.write_text(
                ".. req:: REQ-L2-TEST-001: Test\n"
                "   :id: REQ-L2-TEST-001\n"
                "   :status: implemented\n"
                "\n"
                "   Test requirement.\n",
                encoding="utf-8",
            )

            with patch.object(generator, "PROJECT_ROOT", root):
                generator.synchronize_l2_implementation_links(
                    docs_dir, [source_dir]
                )

            self.assertIn(
                ":satisfied_by: IMPL-extension/module.py, "
                "IMPL-extension/module.py/run",
                requirement_file.read_text(encoding="utf-8"),
            )

    def test_nested_python_functions_are_not_generated_as_implementations(self):
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            source_dir = root / "backend"
            docs_dir = root / "docs"
            source_dir.mkdir()
            docs_dir.mkdir()
            source_file = source_dir / "server.py"
            source_file.write_text(
                "def flatten_recommendation_tree(catalog):\n"
                '    """implements:REQ-L2-TEST-001"""\n'
                "    def visit(node):\n"
                '        """implements:REQ-L2-TEST-002"""\n'
                "        return node\n"
                "    def helper_without_marker():\n"
                "        return catalog\n"
                "    return visit(catalog)\n",
                encoding="utf-8",
            )
            requirement_file = docs_dir / "03_L2_REQ_BackendServer.rst"
            requirement_file.write_text(
                ".. req:: REQ-L2-TEST-001: Outer function\n"
                "   :id: REQ-L2-TEST-001\n"
                "   :status: implemented\n"
                "\n"
                "   Outer requirement.\n"
                "\n"
                ".. req:: REQ-L2-TEST-002: Nested function\n"
                "   :id: REQ-L2-TEST-002\n"
                "   :status: implemented\n"
                "\n"
                "   Nested requirement.\n",
                encoding="utf-8",
            )
            output_file = docs_dir / "06_implementations.rst"

            with (
                patch.object(generator, "PROJECT_ROOT", root),
                patch.object(generator, "SOURCE_DIRS", [source_dir]),
                patch.object(generator, "DOCS_DIR", docs_dir),
                patch.object(generator, "OUTPUT_FILE", output_file),
            ):
                generator.main()

            generated_links = requirement_file.read_text(encoding="utf-8")
            generated_implementations = output_file.read_text(encoding="utf-8")
            self.assertEqual(generator.find_missing_function_markers(source_file), [])
            self.assertIn(
                ":satisfied_by: IMPL-backend/server.py/flatten_recommendation_tree",
                generated_links,
            )
            self.assertIn(
                ".. impl:: IMPL-backend/server.py/flatten_recommendation_tree",
                generated_implementations,
            )
            self.assertNotIn("IMPL-backend/server.py/visit", generated_implementations)
            nested_requirement = generated_links.split(
                ".. req:: REQ-L2-TEST-002:", maxsplit=1
            )[1]
            self.assertNotIn(":satisfied_by:", nested_requirement)

    def test_documentation_builder_module_code_is_generated_and_linked(self):
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            source_dir = root / "backend"
            docs_dir = root / "docs"
            build_scripts_dir = docs_dir / "scripts"
            source_dir.mkdir()
            build_scripts_dir.mkdir(parents=True)
            build_docs = build_scripts_dir / "build_docs.py"
            build_docs.write_text(
                "# implements:REQ-L2-TEST-001\n"
                "ROOT = 1\n"
                "def main():\n"
                '    """implements:REQ-L2-TEST-001"""\n'
                "    return ROOT\n",
                encoding="utf-8",
            )
            requirement_file = docs_dir / "02_L2_REQ_ChromeExtension.rst"
            requirement_file.write_text(
                ".. req:: REQ-L2-TEST-001: Test\n"
                "   :id: REQ-L2-TEST-001\n"
                "   :status: implemented\n"
                "\n"
                "   Test requirement.\n",
                encoding="utf-8",
            )
            output_file = docs_dir / "06_implementations.rst"

            with (
                patch.object(generator, "PROJECT_ROOT", root),
                patch.object(generator, "SOURCE_DIRS", [source_dir]),
                patch.object(generator, "DOCS_DIR", docs_dir),
                patch.object(generator, "OUTPUT_FILE", output_file),
            ):
                generator.main()

            generated_links = requirement_file.read_text(encoding="utf-8")
            generated_implementations = output_file.read_text(encoding="utf-8")
            self.assertIn(
                "IMPL-docs/scripts/build_docs.py, "
                "IMPL-docs/scripts/build_docs.py/main",
                generated_links,
            )
            self.assertIn(
                ".. impl:: IMPL-docs/scripts/build_docs.py\n",
                generated_implementations,
            )
            self.assertIn(
                ".. impl:: IMPL-docs/scripts/build_docs.py/main",
                generated_implementations,
            )


if __name__ == "__main__":
    unittest.main()
