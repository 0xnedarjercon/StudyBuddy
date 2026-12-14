project = "StudyBuddy"
author = "StudyBuddy contributors"
release = "1.0"

extensions = ["myst_parser", "sphinx_needs"]

needs_types = [
    {
        "directive": "req",
        "title": "Requirement",
        "prefix": "REQ-",
        "color": "#BFD8D2",
        "style": "node",
    }
]
needs_fields = {
    "priority": {
        "schema": {"type": "string", "enum": ["Must", "H", "M", "L"]},
        "nullable": False,
    },
    "satisfied_by": {"schema": {"type": "string"}, "nullable": False},
    "verification": {"schema": {"type": "string"}},
    "status": {
        "schema": {
            "type": "string",
            "enum": ["Implemented", "Not implemented", "Partially implemented"],
        }
    },
}
needs_links = {
    "satisfies": {
        "incoming": "is satisfied by",
        "outgoing": "satisfies",
        "copy": False,
    }
}
needs_id_regex = r"^REQ-[A-Za-z0-9_-]+$"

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
