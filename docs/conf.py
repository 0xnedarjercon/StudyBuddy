project = "StudyBuddy"
author = "StudyBuddy contributors"
release = "1.0"

extensions = [
    "myst_parser",
    "sphinx_needs",
    "sphinxcontrib.plantuml",
    "sphinxcontrib.mermaid",
    "sphinx_copybutton",
    "sphinx_design",
]
plantuml = "java -jar /usr/share/plantuml/plantuml.jar"
plantuml_output_format = "svg"

import re
import sphinx_needs.directives.needsequence as _needsequence

_original_needsequence_get_message_needs = _needsequence.get_message_needs


def _sanitize_needsequence_uml(participants, connections):
    participants = re.sub(
        r'(?m)^participant ".*" as ([A-Za-z0-9_$-]+)$',
        lambda match: match.group(0).replace(
            match.group(1),
            match.group(1).replace("-", "_"),
        ),
        participants,
    )
    lines = []
    for line in connections.splitlines():
        match = re.match(r"^([A-Za-z0-9_$-]+) -> ([A-Za-z0-9_$-]+):(.*)$", line)
        if match:
            sender = match.group(1).replace("-", "_")
            receiver = match.group(2).replace("-", "_")
            lines.append(f"{sender} -> {receiver}:{match.group(3)}")
        else:
            lines.append(line)
    return participants, "\n".join(lines) + ("\n" if connections else "")


def _needsequence_get_message_needs(
    app,
    sender,
    link_types,
    all_needs_dict,
    tracked_receivers=None,
    filter=None,
    *,
    counter,
    origin_docname=None,
):
    result = _original_needsequence_get_message_needs(
        app,
        sender,
        link_types,
        all_needs_dict,
        tracked_receivers,
        filter,
        counter=counter,
        origin_docname=origin_docname,
    )
    messages, participants, connections = result
    participants, connections = _sanitize_needsequence_uml(
        participants,
        connections,
    )
    return messages, participants, connections


_needsequence.get_message_needs = _needsequence_get_message_needs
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
            "enum": [
                "draft",
                "open",
                "in_progress",
                "implemented",
                "verified",
                "deprecated",
            ],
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
needs_id_regex = r"^(REQ-[A-Z][A-Z0-9]*(?:-[A-Za-z][A-Za-z0-9]*)*-[0-9]{3}[A-Za-z]*|(IMPL|TEST)-[A-Za-z0-9_$_-]+)$"
suppress_warnings = ["misc.highlighting_failure"]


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
]

html_theme = "furo"
