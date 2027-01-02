import sys
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

from docs.scripts import build_docs


class DocumentationBuildTests(unittest.TestCase):
    def test_build_script_passes_builder_output_and_strict_options_to_sphinx(self):
        """verifies:REQ-L2-DOC-BUILD-001"""
        output = Path("test-doc-output")
        with (
            patch.object(
                sys,
                "argv",
                [
                    "build_docs.py",
                    "--builder",
                    "dirhtml",
                    "--output",
                    str(output),
                    "--strict",
                ],
            ),
            patch.object(
                build_docs.subprocess,
                "run",
                return_value=SimpleNamespace(returncode=0),
            ) as run,
        ):
            build_docs.main()

        command = run.call_args.args[0]
        self.assertEqual(command[command.index("-b") + 1], "dirhtml")
        self.assertIn("-W", command)
        self.assertEqual(command[-1], str(output.resolve()))
