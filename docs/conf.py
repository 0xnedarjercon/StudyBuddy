project = "StudyBuddy"
author = "StudyBuddy contributors"
release = "1.0"

extensions = ["myst_parser", "sphinx_needs",  "sphinx_copybutton",
    "sphinx_design",]
needs_default_layout = "clean"
needs_default_style = "neutral"
needs_types = [
    {
        "directive": "req",
        "title": "Requirement",
        "prefix": "REQ-",
        "color": "#BFD8D2",
        "style": "node",
    },
    {
        "directive": "impl",
        "title": "Implementation",
        "prefix": "IMPL-",
        "color": "#CDE8FF",
        "style": "node",
    },
    {
        "directive": "test",
        "title": "Test",
        "prefix": "TEST-",
        "color": "#F9D5E5",
        "style": "node",
    },
]
needs_fields = {
    "priority": {
        "schema": {"type": "string", "enum": ["Must", "H", "M", "L"]},
        "nullable": True,
    },
    "status": {
        "schema": {
            "type": "string",
            "enum": ["draft", "open", "in_progress", "implemented", "verified", "deprecated"],
        }
    },
}
needs_links = {
    "satisfied_by": {
        "incoming": "satisfies",
        "outgoing": "satisfied by",
        "copy": False,
    },
    "verified_by": {
        "incoming": "verified by",
        "outgoing": "verified by",
        "copy": False,
    },
    "verifies": {
        "incoming": "verified by",
        "outgoing": "verifies",
        "copy": False,
    },
}
needs_id_regex = r"^(REQ-[A-Z][A-Z0-9]*-[A-Za-z][A-Za-z0-9]*-[0-9]{3}|(IMPL|TEST)-[A-Za-z0-9_-]+-[A-Za-z_$][A-Za-z0-9_$]*)$"


root_doc = "00_requirements"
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

html_theme = "furo"
