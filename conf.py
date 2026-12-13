project = "StudyBuddy"
author = "StudyBuddy contributors"
release = "1.0"

extensions = ["myst_parser"]

root_doc = "requirements"
source_suffix = {
    ".md": "markdown",
    ".rst": "restructuredtext",
}

exclude_patterns = [
    ".venv/**",
    "backend/**",
    "extension/**",
    "logs/**",
    "docs/_build/**",
    "agent.md",
    "build_docs.py",
    "requirements-docs.txt",
    "quiz.txt",
]

html_theme = "alabaster"
