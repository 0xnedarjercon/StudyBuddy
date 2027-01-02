#!/usr/bin/env python3
# implements:REQ-L2-DOC-BUILD-001
"""Build the StudyBuddy Sphinx documentation."""

import argparse
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

def main():

    """IMPL-docs/scripts/build_docs.py/main
    implements:REQ-L2-DOC-BUILD-001
    """

    parser = argparse.ArgumentParser(
        description="Build the StudyBuddy documentation with Sphinx."
    )
    parser.add_argument(
        "-b",
        "--builder",
        default="html",
        help="Sphinx builder to use (defaults to html)",
    )
    parser.add_argument(
        "-o",
        "--output",
        type=Path,
        default=ROOT.parent / "docs" / "_build" / "html",
        help="Output directory",
    )
    parser.add_argument(
        "--strict",
        action="store_true",
        help="Treat Sphinx warnings as errors",
    )
    args = parser.parse_args()

    command = [
        sys.executable,
        "-m",
        "sphinx",
        "-b",
        args.builder,
        "-c",
        str(ROOT),
        str(ROOT),
        str(args.output.resolve()),
    ]
    if args.strict:
        command.insert(3, "-W")

    result = subprocess.run(command, cwd=ROOT, check=False)
    if result.returncode:
        raise SystemExit(result.returncode)
    print(f"Built Sphinx documentation in {args.output.resolve()}")

if __name__ == "__main__":
    main()
