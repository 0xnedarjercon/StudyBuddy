.. _studybuddy-docs:

Project Documentation
=====================

Welcome to the documentation. Use the table of contents below to navigate through the sections.

.. toctree::
   :maxdepth: 2
   :caption: Contents:

   README
   01_L1_REQ_StudyBuddy
   02_L2_REQ_ChromeExtension
   03_L2_REQ_BackendServer
   04_L3_REQ_ChromeExtension
   05_L3_REQ_BackendServer
   06_implementations
   07_tests
   08_tracability_report
   ARCHITECTURE
   requirements


Definitions
-----------

* **SB** — The StudyBuddy combined Chrome extension (CE) and backend server (BS), what the complete system shall do working together. everything within `./`
* **CE** — The StudyBuddy Chrome extension, implemented in files `extension/`
* **BS** — The StudyBuddy backend server. implemented in files `backend`
* **TAB** - Web browser tab - external to this system
* **SP** — The Chrome extension side panel implemented by files in `extension/sidepanel/`.
* **SPCORE** — Shared side-panel DOM bindings and state in `extension/sidepanel/sidepanel-core.js`.
* **SPSET** — Side-panel settings and persistence in `extension/sidepanel/sidepanel-settings.js`.
* **SPAI** — Side-panel AI source configuration in `extension/sidepanel/sidepanel-ai-source.js`.
* **SPVOICE** — Side-panel voice input in `extension/sidepanel/sidepanel-voice.js`.
* **SPREC** — Side-panel recommendation catalog in `extension/sidepanel/sidepanel-recommendations.js`.
* **SPPROMPT** — Side-panel prompt construction and tab utilities in `extension/sidepanel/sidepanel-prompt.js`.
* **SPCHAT** — Side-panel chat submission in `extension/sidepanel/sidepanel-chat-submit.js`.
* **SPRT** — Side-panel runtime message handling in `extension/sidepanel/sidepanel-runtime.js`.
* **YT** — YouTube page integration implemented by `extension/content/content.js`.
* **BG** — Chrome extension service-worker orchestration in `extension/background/background.js`.
* **AI** — Provider, Ollama, and browser-AI integration under `extension/shared/`.
* **BSCAT** — Backend recommendation catalog parsing and data models under `backend/server.py`.
* **BSSYNC** — Backend recommendation synchronization and delta response handling under `backend/server.py`.
* **BSUPDATE** — Backend recommendation catalog administrator authentication and updates under `backend/server.py`.
* **BSLOG** — Backend HTTP and privacy-safe diagnostic logging under `backend/server.py`.
* **BSSTORE** — Backend consent-compatible AI response storage under `backend/server.py`.

Rules
-----------

Requirements are defined from L1 decomposed down to L3, each level shall completely describe the behaviour of that particular system.

The requirements shall be written to describe the end to end behaviour at that level e.g no internal signals mentioned until L3

Requirements are strictly `subject` (which system/module) shall do what, e.g Sidepanel shall do X must be completely implemented inside extension/sidepanel/, 
if something additional is needed from e.g background worker then an additional requirement for `BG shall X` must be created

Requirements shall be atomic, i.e one set of input conditions -> one expected output and fix any gaps

Implementation shall be linked via `06_implementations.rst` as IMPL-<folder>-<function_name|file_name (for modules with no functions or implementation not inside a function)>

functions  shall have implements: REQ-L3-* in thier docstrings
files with code outide of functions shall have implements: REQ-L3-* in comments at the top of the file

Indices and tables
------------------

* :ref:`genindex`
* :ref:`modindex`
* :ref:`search`
