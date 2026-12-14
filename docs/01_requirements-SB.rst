.. _sb-requirements:

StudyBuddy Requirements
=======================

Document Information
--------------------

:Status: Draft
:Owner: [Name or team]
:Last updated: [YYYY-MM-DD]

Definitions
-----------

* **SB** — The StudyBuddy combined Chrome extension (CE) and backend server (BS).
* **CE** — The StudyBuddy Chrome extension.
* **BS** — The StudyBuddy backend server.

Purpose and Scope
-----------------

Describe the problem this document covers and what is out of scope.

Requirements
------------

General Requirements
++++++++++++++++++++

.. needtable::
   :types: req
   :columns: id, title, priority, status, satisfies, satisfied_by

.. req:: REQ-SB-Gen-001: Provide assistance
   :id: REQ-SB-Gen-001
   :priority: Must
   :status: Implemented
   :satisfies: REQ-CE-Vis-001, REQ-CE-Vis-003, REQ-CE-Cht-004, REQ-CE-Cht-008
   :satisfied_by: REQ-SB-Gen-001 | extension.sidepanel.sidepanel.askQuestion
   :verification: Manual browser flow; JavaScript syntax check

   Satisfies: :need:`REQ-CE-Vis-001`, :need:`REQ-CE-Vis-003`, :need:`REQ-CE-Cht-004`, :need:`REQ-CE-Cht-008`
   Implementation files: :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`, :download:`background.js <../extension/background/background.js>`


   The SB shall automate requesting ai assistance on educational content

.. req:: REQ-SB-Gen-002: Modes
   :id: REQ-SB-Gen-002
   :priority: Must
   :status: Implemented
   :satisfies: REQ-CE-Ais-001, REQ-CE-Ais-002, REQ-CE-Ais-003, REQ-CE-Cht-006, REQ-CE-Cht-008
   :satisfied_by: REQ-SB-Gen-002 | extension.sidepanel.sidepanel.updateModeUI
   :verification: Manual provider-mode review; JavaScript syntax check

   Satisfies: :need:`REQ-CE-Ais-001`, :need:`REQ-CE-Ais-002`, :need:`REQ-CE-Ais-003`, :need:`REQ-CE-Cht-006`, :need:`REQ-CE-Cht-008`
   Implementation files: :download:`sidepanel.html <../extension/sidepanel/sidepanel.html>`, :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`, :download:`ollama-service.js <../extension/shared/ollama-service.js>`, :download:`api-service.js <../extension/shared/api-service.js>`, :download:`tab-injector.js <../extension/shared/tab-injector.js>`


   The SB shall be capable of operating in different modes with local ai, an open web tab and an api key

.. req:: REQ-SB-Gen-003: Providers
   :id: REQ-SB-Gen-003
   :priority: Must
   :status: Implemented
   :satisfies: REQ-CE-Ais-004, REQ-CE-Cht-008
   :satisfied_by: REQ-SB-Gen-003 | extension.shared.api_service.runApiChat
   :verification: Provider request/response implementation review; JavaScript syntax check

   Satisfies: :need:`REQ-CE-Ais-004`, :need:`REQ-CE-Cht-008`
   Implementation files: :download:`api-service.js <../extension/shared/api-service.js>`, :download:`tab-injector.js <../extension/shared/tab-injector.js>`, :download:`manifest.json <../extension/manifest.json>`


   The SB shall be capable of interfacing with Google, Anthropic, Grok and OpenAI

Chat Requirements
+++++++++++++++++

.. req:: REQ-SB-Cht-001: Ease of use - Web Tab
   :id: REQ-SB-Cht-001
   :priority: Must
   :status: Implemented
   :satisfies:
   :satisfied_by: REQ-SB-Cht-001 | extension.shared.tab_injector.injectPromptOnly
   :verification: Manual browser flow

   Satisfies: :need:`REQ-CE-Cht-006`, :need:`REQ-CE-Cht-007`
   Implementation files: :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`, :download:`tab-injector.js <../extension/shared/tab-injector.js>`


   The SB shall allow the user to ask a question, read the response and return to watching the video within 3 clicks in web tab mode

.. req:: REQ-SB-Cht-002: Ease of use - API/Local
   :id: REQ-SB-Cht-002
   :priority: Must
   :status: Implemented
   :satisfies: 
   :satisfied_by: REQ-SB-Cht-002 | extension.sidepanel.sidepanel.askQuestion
   :verification: Manual browser flow

   Satisfies: :need:`REQ-CE-Cht-002`, :need:`REQ-CE-Cht-007`, :need:`REQ-CE-Cht-008`
   Implementation files: :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`, :download:`content.js <../extension/content/content.js>`


   The SB shall allow the user to ask a question, read the response and return to watching the video within 1 click in web API or Local mode

.. req:: REQ-SB-Cht-003: 
   :id: REQ-SB-Cht-003
   :priority: Must
   :status: Implemented
   :satisfies: REQ-CE-Cht-001
   :satisfied_by: REQ-SB-Cht-003 | extension.sidepanel.sidepanel.startVoiceInput
   :verification: Manual text and voice input review

   Implementation files: :download:`sidepanel.html <../extension/sidepanel/sidepanel.html>`, :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`


   The SB shall accept input queries from either text or voice for the `question prompt`

Suggestion Requirements
+++++++++++++++++++++++

.. req:: REQ-SB-Sug-001: Provide Suggestions
   :id: REQ-SB-Sug-001
   :priority: Must
   :status: Implemented
   :satisfies: REQ-CE-Lib-001, REQ-CE-Lib-005
   :satisfied_by: REQ-SB-Sug-001 | extension.sidepanel.sidepanel.renderRecommendations
   :verification: Manual search, filter, and hierarchy review

   Satisfies: :need:`REQ-CE-Lib-001`, :need:`REQ-CE-Lib-005`
   Implementation files: :download:`sidepanel.html <../extension/sidepanel/sidepanel.html>`, :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`, :download:`recommendations.json <../extension/sidepanel/recommendations.json>`


   The SB shall provide the user a searchable, heirarchical list of catagorised recommended educational videos 

.. req:: REQ-SB-Sug-002: Update Suggestions
   :id: REQ-SB-Sug-002
   :priority: Must
   :status: Implemented
   :satisfies: REQ-CE-Lib-002, REQ-CE-Lib-003, REQ-CE-Lib-004, REQ-BS-Lib-003
   :satisfied_by: REQ-SB-Sug-002 | extension.sidepanel.sidepanel.loadRecommendations
   :verification: Recommendation sync unit tests; manual offline/online review

   Satisfies: :need:`REQ-CE-Lib-002`, :need:`REQ-CE-Lib-003`, :need:`REQ-CE-Lib-004`, :need:`REQ-BS-Lib-003`
   Implementation files: :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`, :download:`server.py <../backend/server.py>`


   The SB shall be able to update the video list without requiring to user to update the extension


.. req:: REQ-SB-Doc-001: Build documentation
   :id: REQ-SB-Doc-001
   :priority: M
   :status: Implemented
   :satisfies: REQ-SB-Gen-001
   :satisfied_by: REQ-SB-Doc-001 | build_docs.main
   :verification: Strict Sphinx build with warnings treated as errors

   Satisfies: :need:`REQ-SB-Gen-001`
   Implementation files: :download:`build_docs.py <../build_docs.py>`

   The project shall provide a command-line script for building the Sphinx documentation.

