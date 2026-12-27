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
   :satisfied_by: REQ-L2-CE-CHT-001, REQ-L2-CE-CHT-004, REQ-L2-CE-CHT-006, REQ-L2-CE-CHT-008, REQ-L2-CE-CHT-011, REQ-L2-CE-VIS-001, REQ-L2-CE-VIS-002, REQ-L2-CE-VIS-003, REQ-L2-CE-VIS-004

   When the user submits a question for educational video content, the SB shall
   request AI assistance using the available video context.

.. req:: REQ-L1-SB-GEN-002: Modes
   :id: REQ-L1-SB-GEN-002
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L2-CE-AIS-001, REQ-L2-CE-AIS-002, REQ-L2-CE-AIS-003, REQ-L2-CE-AIS-005, REQ-L2-CE-CHT-008, REQ-L2-CE-SET-001, REQ-L2-CE-SET-002, REQ-L2-CE-SET-003

   When the user selects local AI mode, the SB shall support AI assistance
   through a local provider.

.. req:: REQ-L1-SB-GEN-002A: Browser AI mode
   :id: REQ-L1-SB-GEN-002A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L2-CE-AIS-002, REQ-L2-CE-CHT-006

   When the user selects browser-tab AI mode, the SB shall support AI assistance
   through a bound browser AI tab.

.. req:: REQ-L1-SB-GEN-002B: API-key mode
   :id: REQ-L1-SB-GEN-002B
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L2-CE-AIS-004, REQ-L2-CE-CHT-008

   When the user selects API-key mode, the SB shall support AI assistance
   through a configured API-key provider.

.. req:: REQ-L1-SB-GEN-003: Providers
   :id: REQ-L1-SB-GEN-003
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L2-CE-AIS-004, REQ-L2-CE-CHT-008, REQ-L2-CE-CHT-011

   The SB shall interface with Google Gemini, Anthropic, xAI Grok, and OpenAI
   when the corresponding provider is selected.

Chat Requirements
~~~~~~~~~~~~~~~~~

.. req:: REQ-L1-SB-CHT-001: Ease of use - Web Tab
   :id: REQ-L1-SB-CHT-001
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L2-CE-CHT-006, REQ-L2-CE-CHT-007

   When browser-tab AI mode is active, the SB shall let the user ask a question,
   read the injected prompt workflow, and return to watching within three clicks.

.. req:: REQ-L1-SB-CHT-002: Ease of use - API/Local
   :id: REQ-L1-SB-CHT-002
   :priority: Must
   :status: in_progress
   :satisfied_by: REQ-L2-CE-CHT-001, REQ-L2-CE-CHT-002, REQ-L2-CE-CHT-007, REQ-L2-CE-CHT-008, REQ-L2-CE-CHT-010, REQ-L2-CE-CHT-011

   When API-key or local mode is active, the SB shall let the user ask a
   question, read the response, and return to watching within one click.

.. req:: REQ-L1-SB-CHT-003:
   :id: REQ-L1-SB-CHT-003
   :priority: Must
   :status: in_progress
   :satisfied_by: REQ-L2-CE-CHT-001, REQ-L2-CE-CHT-003, REQ-L2-CE-CHT-013

   When the user uses the question prompt, the SB shall accept text entry.

.. req:: REQ-L1-SB-CHT-003A: Voice question input
   :id: REQ-L1-SB-CHT-003A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L2-CE-CHT-013

   When the user activates voice input for the question prompt, the SB shall
   append recognized speech to that prompt.

Suggestion Requirements
~~~~~~~~~~~~~~~~~~~~~~~

.. req:: REQ-L1-SB-SUG-001: Provide Suggestions
   :id: REQ-L1-SB-SUG-001
   :priority: Must
   :status: in_progress
   :satisfied_by: REQ-L2-CE-LIB-001, REQ-L2-CE-LIB-005, REQ-L2-CE-LIB-008, REQ-L2-CE-LIB-009, REQ-L2-CE-LIB-010

   When educational recommendations are available, the SB shall present them
   as a searchable, hierarchical, categorized video list.

.. req:: REQ-L1-SB-SUG-002: Update Suggestions
   :id: REQ-L1-SB-SUG-002
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L2-BS-LIB-002, REQ-L2-BS-LIB-003, REQ-L2-CE-LIB-002, REQ-L2-CE-LIB-003, REQ-L2-CE-LIB-004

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
   :satisfied_by: REQ-L2-CE-CHT-009, REQ-L2-BS-STR-001

   When the user submits a question and AI response with consent, the SB shall
   store them according to the privacy policy.


Preferences Requirements
~~~~~~~~~~~~~~~~~~~~~~~~
.. req:: REQ-L1-SB-PRF-001: Preferences
   :id: REQ-L1-SB-PRF-001
   :priority: M
   :status: draft
   :satisfied_by: REQ-L2-CE-SET-004

   When the user configures AI-chat preferences, the SB shall use those
   preferences in subsequent AI conversations.
   
Diagnostic Requirements
~~~~~~~~~~~~~~~~~~~~~~~
.. req:: REQ-L1-SB-DEB-001: Diagnostics
   :id: REQ-L1-SB-DEB-001
   :priority: M
   :status: implemented
   :satisfied_by: REQ-L2-CE-DEB-001, REQ-L2-BS-DEB-001

   The SB shall provide CE diagnostic events without exposed credentials or
   request and response bodies.

.. req:: REQ-L1-SB-DEB-001A: Backend diagnostics
   :id: REQ-L1-SB-DEB-001A
   :priority: M
   :status: implemented
   :satisfied_by: REQ-L2-BS-DEB-001

   The SB shall provide BS diagnostic metadata and shall disable diagnostic
   logging in production.
