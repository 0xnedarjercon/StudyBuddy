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
            "<!--\nimplements:REQ-L3-TEST-001\n-->\n<!doctype html>\n",
            "/*\nimplements:REQ-L3-TEST-001\n*/\nbody {}\n",
        )

        for source in sources:
            with self.subTest(source=source):
                self.assertEqual(
                    generator.get_top_requirement_markers(source),
                    ["REQ-L3-TEST-001"],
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
                "# implements:REQ-L3-TEST-001\n"
                "VALUE = 1\n"
                "\n"
                "def run():\n"
                '    """implements:REQ-L3-TEST-001"""\n'
                "    return VALUE\n",
                encoding="utf-8",
            )
            requirement_file = docs_dir / "04_L3_REQ_ChromeExtension.rst"
            requirement_file.write_text(
                ".. req:: REQ-L3-TEST-001: Test\n"
                "   :id: REQ-L3-TEST-001\n"
                "   :status: implemented\n"
                "\n"
                "   Test requirement.\n",
                encoding="utf-8",
            )

            with patch.object(generator, "PROJECT_ROOT", root):
                generator.synchronize_l3_implementation_links(
                    docs_dir, [source_dir]
                )

            self.assertIn(
                ":satisfied_by: IMPL-extension/module.py, "
                "IMPL-extension/module.py/run",
                requirement_file.read_text(encoding="utf-8"),
            )


if __name__ == "__main__":
    unittest.main()
