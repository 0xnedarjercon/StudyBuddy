.. _sb-requirements:

StudyBuddy Requirements
=======================

Document Information
--------------------

:Status: Draft
:Owner: [Name or team]
:Last updated: [YYYY-MM-DD]



Purpose and Scope
-----------------

The scope of the requirements include the Title, Id, priority, status and satisfied by links of each requirement

Requirements
------------

General Requirements
~~~~~~~~~~~~~~~~~~~~

.. req:: REQ-L1-SB-GEN-001: Provide assistance
   :id: REQ-L1-SB-GEN-001
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L2-SP-QUESTION-VALIDATION-001, REQ-L2-SP-CONTEXT-PROMPT-001, REQ-L2-AI-BROWSER-INJECTION-001, REQ-L2-BG-TAB-CONTROL-001, REQ-L2-BG-RUNTIME-DISPATCH-001, REQ-L2-AI-API-PROVIDERS-001, REQ-L2-AI-OLLAMA-001, REQ-L2-SP-CHAT-RENDERING-001, REQ-L2-YT-CAPTION-CAPTURE-001, REQ-L2-YT-CONTEXT-RETENTION-001

   When the user submits a question for educational video content, the SB shall
   request AI assistance using the available video context.

.. req:: REQ-L1-SB-GEN-002: Modes
   :id: REQ-L1-SB-GEN-002
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L2-AI-SOURCE-CONFIG-001, REQ-L2-BG-TAB-CONTROL-001, REQ-L2-AI-SOURCE-STATUS-001, REQ-L2-BG-RUNTIME-DISPATCH-001, REQ-L2-AI-API-PROVIDERS-001, REQ-L2-AI-OLLAMA-001, REQ-L2-SP-SETTINGS-VIEW-001, REQ-L2-SP-LOOKBACK-PERSISTENCE-001, REQ-L2-SP-CONTEXT-VISIBILITY-001

   When the user selects local AI mode, the SB shall support AI assistance
   through a local provider.

.. req:: REQ-L1-SB-GEN-002A: Browser AI mode
   :id: REQ-L1-SB-GEN-002A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L2-AI-SOURCE-CONFIG-001, REQ-L2-BG-TAB-CONTROL-001, REQ-L2-AI-BROWSER-INJECTION-001

   When the user selects browser-tab AI mode, the SB shall support AI assistance
   through a bound browser AI tab.

.. req:: REQ-L1-SB-GEN-002B: API-key mode
   :id: REQ-L1-SB-GEN-002B
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L2-AI-SOURCE-CONFIG-001, REQ-L2-BG-RUNTIME-DISPATCH-001, REQ-L2-AI-API-PROVIDERS-001, REQ-L2-AI-OLLAMA-001

   When the user selects API-key mode, the SB shall support AI assistance
   through a configured API-key provider.

.. req:: REQ-L1-SB-GEN-003: Providers
   :id: REQ-L1-SB-GEN-003
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L2-AI-SOURCE-CONFIG-001, REQ-L2-BG-RUNTIME-DISPATCH-001, REQ-L2-AI-API-PROVIDERS-001, REQ-L2-AI-OLLAMA-001, REQ-L2-SP-CHAT-RENDERING-001

   The SB shall interface with Google Gemini, Anthropic, xAI Grok, and OpenAI
   when the corresponding provider is selected.

Chat Requirements
~~~~~~~~~~~~~~~~~

.. req:: REQ-L1-SB-CHT-001: Ease of use - Web Tab
   :id: REQ-L1-SB-CHT-001
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L2-AI-BROWSER-INJECTION-001, REQ-L2-BG-TAB-CONTROL-001, REQ-L2-SP-QUESTION-CLEAR-001

   When browser-tab AI mode is active, the SB shall let the user ask a question,
   read the injected prompt workflow, and return to watching within three clicks.

.. req:: REQ-L1-SB-CHT-002: Ease of use - API/Local
   :id: REQ-L1-SB-CHT-002
   :priority: Must
   :status: in_progress
   :satisfied_by: REQ-L2-SP-QUESTION-VALIDATION-001, REQ-L2-SP-PAUSE-SUBMISSION-001, REQ-L2-BG-TAB-CONTROL-001, REQ-L2-SP-QUESTION-CLEAR-001, REQ-L2-BG-RUNTIME-DISPATCH-001, REQ-L2-AI-API-PROVIDERS-001, REQ-L2-AI-OLLAMA-001, REQ-L2-SP-CHAT-RENDERING-001

   When API-key or local mode is active, the SB shall let the user ask a
   question, read the response, and return to watching within one click.

.. req:: REQ-L1-SB-CHT-003:
   :id: REQ-L1-SB-CHT-003
   :priority: Must
   :status: in_progress
   :satisfied_by: REQ-L2-SP-QUESTION-VALIDATION-001, REQ-L2-SP-VOICE-INPUT-001

   When the user uses the question prompt, the SB shall accept text entry.

.. req:: REQ-L1-SB-CHT-003A: Voice question input
   :id: REQ-L1-SB-CHT-003A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L2-SP-VOICE-INPUT-001

   When the user activates voice input for the question prompt, the SB shall
   append recognized speech to that prompt.

Suggestion Requirements
~~~~~~~~~~~~~~~~~~~~~~~

.. req:: REQ-L1-SB-SUG-001: Provide Suggestions
   :id: REQ-L1-SB-SUG-001
   :priority: Must
   :status: in_progress
   :satisfied_by: REQ-L2-SP-CATALOG-HIERARCHY-001, REQ-L2-BG-TAB-CONTROL-001, REQ-L2-SP-CATALOG-SEARCH-001

   When educational recommendations are available, the SB shall present them
   as a searchable, hierarchical, categorized video list.

.. req:: REQ-L1-SB-SUG-002: Update Suggestions
   :id: REQ-L1-SB-SUG-002
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L2-BS-SYNC-FULL-CATALOG-001, REQ-L2-BS-SYNC-MINOR-DELTA-001, REQ-L2-BS-SYNC-SNAPSHOT-FALLBACK-001, REQ-L2-BS-UPDATE-ADMIN-AUTHENTICATION-001, REQ-L2-BS-UPDATE-VALIDATION-001, REQ-L2-BS-UPDATE-ATOMIC-WRITE-001, REQ-L2-SP-CATALOG-INITIALIZATION-001, REQ-L2-SP-CATALOG-DELTA-MERGE-001

   When the recommendation catalog changes, the SB shall deliver the changes
   without requiring an extension update.

.. req:: REQ-L1-SB-DOC-001: Build documentation
   :id: REQ-L1-SB-DOC-001
   :priority: M
   :status: implemented

   The SB project shall provide a command-line script that builds the Sphinx
   documentation.

.. req:: REQ-L1-SB-GEN-004: Privacy-preserving response storage
   :id: REQ-L1-SB-GEN-004
   :priority: M
   :status: open
   :satisfied_by: REQ-L2-SP-RESPONSE-CONSENT-001, REQ-L2-SP-RESPONSE-PAYLOAD-001, REQ-L2-BS-STORAGE-FIELD-VALIDATION-001, REQ-L2-BS-STORAGE-PRIVACY-PERSISTENCE-001, REQ-L2-BS-STORAGE-CONSENT-CHECK-001, REQ-L2-BS-STORAGE-RETENTION-001, REQ-L2-BS-STORAGE-DELETION-001

   When the user submits a question and AI response with consent, the SB shall
   store them according to the privacy policy.


Preferences Requirements
~~~~~~~~~~~~~~~~~~~~~~~~
.. req:: REQ-L1-SB-PRF-001: Preferences
   :id: REQ-L1-SB-PRF-001
   :priority: M
   :status: draft
   :satisfied_by: REQ-L2-SP-CONTEXT-PROMPT-001, REQ-L2-SP-AI-PREFERENCE-PERSISTENCE-001

   When the user configures AI-chat preferences, the SB shall use those
   preferences in subsequent AI conversations.
   
Diagnostic Requirements
~~~~~~~~~~~~~~~~~~~~~~~
.. req:: REQ-L1-SB-DEB-001: Diagnostics
   :id: REQ-L1-SB-DEB-001
   :priority: M
   :status: implemented
   :satisfied_by: REQ-L2-SP-DIAGNOSTICS-001, REQ-L2-BS-HTTP-LOGGING-001

   The SB shall provide CE diagnostic events without exposed credentials or
   request and response bodies.

.. req:: REQ-L1-SB-DEB-001A: Backend diagnostics
   :id: REQ-L1-SB-DEB-001A
   :priority: M
   :status: implemented
   :satisfied_by: REQ-L2-BS-HTTP-LOGGING-001

   The SB shall provide BS diagnostic metadata and shall disable diagnostic
   logging in production.
