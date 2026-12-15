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
~~~~~~~~~~~~~~~~~~~~

.. req:: REQ-SB-GEN-001: Provide assistance
   :id: REQ-SB-GEN-001
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-CE-CHT-001, REQ-CE-CHT-004, REQ-CE-CHT-006, REQ-CE-CHT-008, REQ-CE-CHT-011, REQ-CE-VIS-001, REQ-CE-VIS-002, REQ-CE-VIS-003, REQ-CE-VIS-004

   The SB shall automate requesting ai assistance on educational content

.. req:: REQ-SB-GEN-002: Modes
   :id: REQ-SB-GEN-002
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-CE-AIS-001, REQ-CE-AIS-002, REQ-CE-AIS-003, REQ-CE-AIS-005, REQ-CE-CHT-008, REQ-CE-SET-001, REQ-CE-SET-002, REQ-CE-SET-003

   The SB shall be capable of operating in different modes with local ai, an open web tab and an api key

.. req:: REQ-SB-GEN-003: Providers
   :id: REQ-SB-GEN-003
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-CE-AIS-004, REQ-CE-CHT-008, REQ-CE-CHT-011

   The SB shall be capable of interfacing with Google, Anthropic, Grok and OpenAI

Chat Requirements
~~~~~~~~~~~~~~~~~

.. req:: REQ-SB-CHT-001: Ease of use - Web Tab
   :id: REQ-SB-CHT-001
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-CE-CHT-006, REQ-CE-CHT-007

   The SB shall allow the user to ask a question, read the response and return to watching the video within 3 clicks in web tab mode

.. req:: REQ-SB-CHT-002: Ease of use - API/Local
   :id: REQ-SB-CHT-002
   :priority: Must
   :status: in_progress
   :satisfied_by: REQ-CE-CHT-001, REQ-CE-CHT-002, REQ-CE-CHT-007, REQ-CE-CHT-008, REQ-CE-CHT-010, REQ-CE-CHT-011

   The SB shall allow the user to ask a question, read the response and return to watching the video within 1 click in web API or Local mode

.. req:: REQ-SB-CHT-003:
   :id: REQ-SB-CHT-003
   :priority: Must
   :status: in_progress
   :satisfied_by: REQ-CE-CHT-001, REQ-CE-CHT-003, REQ-CE-CHT-013

   The SB shall accept input queries from either text or voice for the `question prompt`

Suggestion Requirements
~~~~~~~~~~~~~~~~~~~~~~~

.. req:: REQ-SB-SUG-001: Provide Suggestions
   :id: REQ-SB-SUG-001
   :priority: Must
   :status: in_progress
   :satisfied_by: REQ-CE-LIB-001, REQ-CE-LIB-005, REQ-CE-LIB-008, REQ-CE-LIB-009, REQ-CE-LIB-010

   The SB shall provide the user a searchable, heirarchical list of catagorised recommended educational videos

.. req:: REQ-SB-SUG-002: Update Suggestions
   :id: REQ-SB-SUG-002
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-BS-LIB-002, REQ-BS-LIB-003, REQ-CE-LIB-002, REQ-CE-LIB-003, REQ-CE-LIB-004

   The SB shall be updateable without requiring an update to the extension

.. req:: REQ-SB-DOC-001: Build documentation
   :id: REQ-SB-DOC-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-build_docs-main

   The project shall provide a command-line script for building the Sphinx documentation.

.. req:: REQ-SB-GEN-004: Privacy-preserving response storage
   :id: REQ-SB-GEN-004
   :priority: M
   :status: open
   :satisfied_by: REQ-CE-CHT-009, REQ-BS-STR-001

   The SB shall support privacy-preserving storage of submitted questions and AI responses.


Preferences Requirements
~~~~~~~~~~~~~~~~~~~~~~~
.. req:: REQ-SB-PRF-001: Preferences
   :id: REQ-SB-DEB-001
   :priority: M
   :status: draft
   :satisfied_by: REQ-CE-SET-005, REQ-CE-SET-004

   The SB shall be able to configure the user's preferences with the ai chat
   
Diagnostic Requirements
~~~~~~~~~~~~~~~~~~~~~~~
.. req:: REQ-SB-DEB-001: Diagnostics
   :id: REQ-SB-DEB-001
   :priority: M
   :status: implemented
   :satisfied_by: REQ-CE-DEB-001, REQ-BS-DEB-001

   The SB shall provide separate CE and BS diagnostic logging. Diagnostic logs shall be disbaled in production
