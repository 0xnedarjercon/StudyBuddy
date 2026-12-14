CE Requirements
===============

Purpose and Scope
-----------------

Describe the problem this document covers and what is out of scope.

Requirements
------------

Video Source Requirements
+++++++++++++++++++++++++

.. needtable::
   :types: req
   :columns: id, title, priority, status, satisfies, satisfied_by

.. req:: REQ-CE-Vis-001: Connect Button
   :id: REQ-CE-Vis-001
   :priority: Must
   :status: Implemented
   :satisfies: REQ-SB-Gen-001
   :satisfied_by: REQ-CE-Vis-001 | extension.sidepanel.sidepanel.bindYouTubeTab
   :verification: Manual browser flow

   Satisfies: :need:`REQ-SB-Gen-001`
   Implementation files: :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`, :download:`content.js <../extension/content/content.js>`


   The CE shall contain a `Connect Video To Current Tab` Button
   When `Connect Video To Current Tab` is pressed the CS shall set the current tab as `context source` and
   The CS shall enable `closed captions`

.. req:: REQ-CE-Vis-002: Connect Status
   :id: REQ-CE-Vis-002
   :priority: Must
   :status: Implemented
   :satisfies: REQ-SB-Gen-001
   :satisfied_by: REQ-CE-Vis-002 | extension.sidepanel.sidepanel_youtube.setYtIndicator
   :verification: Review of red/yellow/green status transitions

   Satisfies: :need:`REQ-SB-Gen-001`
   Implementation files: :download:`sidepanel-youtube.js <../extension/sidepanel/sidepanel-youtube.js>`, :download:`sidepanel.css <../extension/sidepanel/sidepanel.css>`


   The CE shall contain an `indicator` of the current `context source` 
   The `indicator` shall be red when not connected
   The `indicator` shall be yellow when connected but no `context text` has been yet received
   The `indicator` shall be green when `context source` and `context text` are set

.. req:: REQ-CE-Vis-003: Collect Context
   :id: REQ-CE-Vis-003
   :priority: Must
   :status: Implemented
   :satisfies: REQ-SB-Gen-001
   :satisfied_by: REQ-CE-Vis-003 | extension.content.content.getCleanContext
   :verification: Manual caption capture review

   Satisfies: :need:`REQ-SB-Gen-001`
   Implementation files: :download:`content.js <../extension/content/content.js>`


   While the `context source` is set the CE shall monitor and store the `closed captions` 

.. req:: REQ-CE-Vis-004: Free Context
   :id: REQ-CE-Vis-004
   :priority: Must
   :status: Implemented
   :satisfies: REQ-SB-Gen-001
   :satisfied_by: REQ-CE-Vis-004 | extension.content.content.pruneCaptionHistory
   :verification: Review of five-minute pruning interval and retention filter

   Satisfies: :need:`REQ-SB-Gen-001`
   Implementation files: :download:`content.js <../extension/content/content.js>`


   Every 5 minutes the CS shall purge all of the stored `closed captions` which are older than 5 minutes

Video Library Requirements
++++++++++++++++++++++++++

.. req:: REQ-CE-Lib-001: Display Suggested Videos
   :id: REQ-CE-Lib-001
   :priority: Must
   :status: Implemented
   :satisfies: REQ-SB-Sug-001
   :satisfied_by: REQ-CE-Lib-001 | extension.sidepanel.sidepanel.renderRecommendations
   :verification: Manual side-panel review

   Satisfies: :need:`REQ-SB-Sug-001`
   Implementation files: :download:`sidepanel.html <../extension/sidepanel/sidepanel.html>`, :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`


   The CE shall display a list of `suggested videos`

.. req:: REQ-CE-Lib-002: Initialize Suggested Videos
   :id: REQ-CE-Lib-002
   :priority: Must
   :status: Implemented
   :satisfies: REQ-SB-Sug-002
   :satisfied_by: REQ-CE-Lib-002 | extension.sidepanel.sidepanel.loadRecommendations
   :verification: Review of bundled and locally stored catalog loading

   Satisfies: :need:`REQ-SB-Sug-002`
   Implementation files: :download:`recommendations.json <../extension/sidepanel/recommendations.json>`, :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`


   The CE shall initialise `suggested videos` from hard coded source and `local stored source`

.. req:: REQ-CE-Lib-003: Request Suggested Video Updates
   :id: REQ-CE-Lib-003
   :priority: Must
   :status: Implemented
   :satisfies: REQ-BS-Lib-002, REQ-SB-Sug-002
   :satisfied_by: REQ-CE-Lib-003 | extension.sidepanel.sidepanel.loadRecommendations
   :verification: Recommendation sync unit tests

   Satisfies: :need:`REQ-BS-Lib-002`, :need:`REQ-SB-Sug-002`
   Implementation files: :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`, :download:`server.py <../backend/server.py>`


   When the CE is initialised then
   the CE shall send `suggested videos request` to BS
   `suggested videos request` shall contain the `current suggested version`

.. req:: REQ-CE-Lib-004: Apply Suggested Video Updates
   :id: REQ-CE-Lib-004
   :priority: Must
   :status: Implemented
   :satisfies: REQ-BS-Lib-002, REQ-SB-Sug-002
   :satisfied_by: REQ-CE-Lib-004 | extension.sidepanel.sidepanel.applyRecommendationUpdates
   :verification: Recommendation sync unit tests; cached version persisted in extension storage

   Satisfies: :need:`REQ-BS-Lib-002`, :need:`REQ-SB-Sug-002`
   Implementation files: :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`, :download:`server.py <../backend/server.py>`


   When the CE received `suggested videos response` from BS then
   the CE shall update the `suggested videos`, `local stored source` and `current suggested version`

.. req:: REQ-CE-Lib-005: Navigate Video Hierarchy
   :id: REQ-CE-Lib-005
   :priority: Must
   :status: Implemented
   :satisfies: REQ-SB-Sug-001
   :satisfied_by: REQ-CE-Lib-005 | extension.sidepanel.sidepanel.renderPlaylistBreadcrumb
   :verification: Manual folder, breadcrumb, and Back navigation review

   Satisfies: :need:`REQ-SB-Sug-001`
   Implementation files: :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`


   The `suggested videos` shall be navigatable heararchically within a catagorised structure

.. req:: REQ-CE-Lib-006: Add Watch Later
   :id: REQ-CE-Lib-006
   :priority: M
   :status: Not implemented
   :satisfies: REQ-SB-Sug-001
   :satisfied_by: REQ-CE-Lib-006 | Not implemented
   :verification: Review

   Satisfies: :need:`REQ-SB-Sug-001`
   Implementation files: No watch-later control is currently implemented; see :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`.
   No implementation currently satisfies this requirement.
   No implementation currently satisfies this requirement.


   The `suggested videos` shall contain a button to set `watch later` and add the video to that catagory

.. req:: REQ-CE-Lib-007: Remove Watch Later
   :id: REQ-CE-Lib-007
   :priority: M
   :status: Not implemented
   :satisfies: REQ-SB-Sug-001
   :satisfied_by: REQ-CE-Lib-007 | Not implemented
   :verification: Review

   Satisfies: :need:`REQ-SB-Sug-001`
   Implementation files: No watch-later removal control is currently implemented; see :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`.
   No implementation currently satisfies this requirement.
   No implementation currently satisfies this requirement.


   The `suggested videos` shall contain a button to unset `watch later` and add the video to that catagory

AI Source Requirements
++++++++++++++++++++++

.. req:: REQ-CE-Ais-001: Mode Selection
   :id: REQ-CE-Ais-001
   :priority: Must
   :status: Implemented
   :satisfies: REQ-SB-Gen-002
   :satisfied_by: REQ-CE-Ais-001 | extension.sidepanel.sidepanel.updateModeUI
   :verification: Manual mode selection review

   Satisfies: :need:`REQ-SB-Gen-002`
   Implementation files: :download:`sidepanel.html <../extension/sidepanel/sidepanel.html>`, :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`


   The CE shall contain a dropdown menu to select the `ai type`
   The `ai type` shall contain the options `local`, `browser` and `API Key`

.. req:: REQ-CE-Ais-002: Connect Button
   :id: REQ-CE-Ais-002
   :priority: Must
   :status: Implemented
   :satisfies: REQ-SB-Gen-002
   :satisfied_by: REQ-CE-Ais-002 | extension.sidepanel.sidepanel.bindAiTab
   :verification: Manual browser-tab binding and prompt paste review

   Satisfies: :need:`REQ-SB-Gen-002`
   Implementation files: :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`, :download:`background.js <../extension/background/background.js>`, :download:`tab-injector.js <../extension/shared/tab-injector.js>`


   When `ai type` == `browser`, the CE shall contain a "Connect Ai To Current Tab" Button
   When pressed the CS shall set the current tab as `ai source`

.. req:: REQ-CE-Ais-003: Local Model Name
   :id: REQ-CE-Ais-003
   :priority: Must
   :status: Implemented
   :satisfies: REQ-SB-Gen-002
   :satisfied_by: REQ-CE-Ais-003 | extension.sidepanel.sidepanel.updateModeUI
   :verification: Manual local model setting review

   Satisfies: :need:`REQ-SB-Gen-002`
   Implementation files: :download:`sidepanel.html <../extension/sidepanel/sidepanel.html>`, :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`, :download:`ollama-service.js <../extension/shared/ollama-service.js>`


   when `ai type` == `local`, the CE shall contain a "Model Name" `input field`

.. req:: REQ-CE-Ais-004: API Key Input
   :id: REQ-CE-Ais-004
   :priority: Must
   :status: Implemented
   :satisfies: REQ-SB-Gen-003
   :satisfied_by: REQ-CE-Ais-004 | extension.sidepanel.sidepanel.updateApiProviderUI
   :verification: Review of password masking, show-key toggle, and extension-only storage

   Satisfies: :need:`REQ-SB-Gen-003`
   Implementation files: :download:`sidepanel.html <../extension/sidepanel/sidepanel.html>`, :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`


   when `ai type` == `API Key`, the CE shall contain a "API Key" `input field`
   the `input field` shall be hideable with a `show key` checkbox
   the `input field` shall not be accessible from outside the CE

.. req:: REQ-CE-Ais-005: Connect Status
   :id: REQ-CE-Ais-005
   :priority: Must
   :status: Implemented
   :satisfies: REQ-SB-Gen-002
   :satisfied_by: REQ-CE-Ais-005 | extension.sidepanel.sidepanel.refreshAiIndicator
   :verification: Review of red/yellow/green status transitions

   Satisfies: :need:`REQ-SB-Gen-002`
   Implementation files: :download:`sidepanel.html <../extension/sidepanel/sidepanel.html>`, :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`, :download:`sidepanel.css <../extension/sidepanel/sidepanel.css>`


   The CE shall contain an `indicator` of the current `ai source` 
   The `indicator` shall be red when not connected
   The `indicator` shall be yellow when connected but no `conversation` has been started yet
   The `indicator` shall be green when there is an `ai source` and `conversation` has been started

Chat Requirements
+++++++++++++++++

.. req:: REQ-CE-Cht-001: Question Input
   :id: REQ-CE-Cht-001
   :priority: Must
   :status: Implemented
   :satisfies: REQ-SB-Cht-003
   :satisfied_by: REQ-CE-Cht-001 | extension.sidepanel.sidepanel.askQuestion
   :verification: Manual side-panel review

   Satisfies: :need:`REQ-SB-Cht-003`
   Implementation files: :download:`sidepanel.html <../extension/sidepanel/sidepanel.html>`, :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`


   The CE shall contain a text box to input a `question prompt`

.. req:: REQ-CE-Cht-002: Pause Video
   :id: REQ-CE-Cht-002
   :priority: Must
   :status: Implemented
   :satisfies: REQ-SB-Cht-002
   :satisfied_by: REQ-CE-Cht-002 | extension.sidepanel.sidepanel.askQuestion
   :verification: Manual ask flow review

   Satisfies: :need:`REQ-SB-Cht-002`
   Implementation files: :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`, :download:`content.js <../extension/content/content.js>`


   The CE shall contain an `ask ai button` 
   When the `ask ai button` is pressed the CE shall pause the video

.. req:: REQ-CE-Cht-003: Focus Empty Question
   :id: REQ-CE-Cht-003
   :priority: Must
   :status: Implemented
   :satisfies: REQ-SB-Cht-003
   :satisfied_by: REQ-CE-Cht-003 | extension.sidepanel.sidepanel.askQuestion
   :verification: Review of empty-question handler

   Satisfies: :need:`REQ-SB-Cht-003`
   Implementation files: :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`


   When the `ask ai button` is pressed and the `question prompt` is empty the CE shall place the typing cursor in the `question prompt`

.. req:: REQ-CE-Cht-004: Contextual Prompt Format
   :id: REQ-CE-Cht-004
   :priority: Must
   :status: Implemented
   :satisfies: REQ-SB-Gen-001
   :satisfied_by: REQ-CE-Cht-004 | extension.sidepanel.sidepanel.askQuestion
   :verification: Review of first-request and subsequent-request prompt construction

   Satisfies: :need:`REQ-SB-Gen-001`
   Implementation files: :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`, :download:`content.js <../extension/content/content.js>`


   CS shall generate the `ai request` as follows:
   - "I am watching YT Video: {Video Title} at Chapter:{Chapter} with context:{the last `settings.lookbackTime` of context} My Question: {`question prompt`}"
   - for subsequent `ai request`, only the changing information shall be filled i.e dont send Video Title unless a new video is opened

.. req:: REQ-CE-Cht-005: Gemini Video URL Prompt
   :id: REQ-CE-Cht-005
   :priority: M
   :status: Not implemented
   :satisfies: REQ-SB-Gen-003
   :satisfied_by: REQ-CE-Cht-005 | Not implemented
   :verification: Review

   Satisfies: :need:`REQ-SB-Gen-003`
   Implementation files: No Gemini-specific URL/timestamp prompt is currently generated; see :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`.
   No implementation currently satisfies this requirement.
   No implementation currently satisfies this requirement.


   CS shall generate the `ai request` as follows only for Google Gemini:
   - "I am watching YT Video: {Video URL} at {Video Timestamp} My Question: {`question prompt`}"
   - for subsequent `ai request`, only the changing information shall be filled i.e dont send Video Title unless a new video is opened

   :Note: This is because Gemini can uniquely access video transcripts, includes `API Key` and `web browser` modes

.. req:: REQ-CE-Cht-006: Paste to Browser AI
   :id: REQ-CE-Cht-006
   :priority: Must
   :status: Implemented
   :satisfies: REQ-SB-Cht-001
   :satisfied_by: REQ-CE-Cht-006 | extension.shared.tab_injector.injectPromptOnly
   :verification: Manual browser-tab prompt review; injection code does not submit

   Satisfies: :need:`REQ-SB-Cht-001`
   Implementation files: :download:`background.js <../extension/background/background.js>`, :download:`tab-injector.js <../extension/shared/tab-injector.js>`, :download:`manifest.json <../extension/manifest.json>`


   When `ai type` == `browser` and `ask ai button` is pressed and the `question prompt` is not empty the CS shall:
   - Navigate to the `ai source` tab 
   - Paste the `ai request`

   :Note: We cannot automatically submit as this may violate the providers ToS and must leave this step to the user

.. req:: REQ-CE-Cht-007: Return to YouTube
   :id: REQ-CE-Cht-007
   :priority: Must
   :status: Implemented
   :satisfies: REQ-SB-Cht-001, REQ-SB-Cht-002
   :satisfied_by: REQ-CE-Cht-007 | extension.sidepanel.sidepanel.returnToYouTube
   :verification: Manual return and playback-resume review

   Satisfies: :need:`REQ-SB-Cht-001`, :need:`REQ-SB-Cht-002`
   Implementation files: :download:`sidepanel.html <../extension/sidepanel/sidepanel.html>`, :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`, :download:`content.js <../extension/content/content.js>`


   The CS shall contain a `back to Youtube` button
   when `back to Youtube` is pressed, the CS shall clear `question prompt` and switch back to `context source` tab

.. req:: REQ-CE-Cht-008: Direct AI Request and Response
   :id: REQ-CE-Cht-008
   :priority: Must
   :status: Implemented
   :satisfies: REQ-SB-Gen-002, REQ-SB-Gen-003
   :satisfied_by: REQ-CE-Cht-008 | extension.shared.api_service.runApiChat
   :verification: JavaScript syntax check; manual response rendering review

   Satisfies: :need:`REQ-SB-Gen-002`, :need:`REQ-SB-Gen-003`
..    Implementation files: :download:`background.js <../extension/background/background.js>`, :download:`ollama-service.js <../extension/shared/ollama-service.js>`, :download:`api-service.js <../extension/shared/api-service.js>`, :download:`sidepanel-chat.js <../extension/sidepanel/sidepanel-chat.js>`


   When `ai type` == `local` or `ai type` == `API Key` and `ask ai button` is pressed and the `question prompt` is not empty the CS shall:
   - Send the `ai request` to the selected provider and
   - Receive and display the `ai response` 

.. req:: REQ-CE-Cht-009: Send Responses to Backend
   :id: REQ-CE-Cht-009
   :priority: M
   :status: Not implemented
   :satisfies: REQ-SB-Gen-001
   :satisfied_by: REQ-CE-Cht-009 | Not implemented
   :verification: Review

   Satisfies: :need:`REQ-SB-Gen-001`
   Implementation files: AI responses are not uploaded to the backend; see :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>` and :download:`server.py <../backend/server.py>`.
   No implementation currently satisfies this requirement.
   No implementation currently satisfies this requirement.


   When the CS receives an `ai response` then the CS shall: 
   - Send the `question prompt`, `video timestamp` and `ai response` to the BS

   :Note: response in sent to BS to use for future features (showing other's questions+responses) MUST ensure this is in the Privacy policy/Permissions

Settings Requirements
+++++++++++++++++++++

.. req:: REQ-CE-Set-001: Settings Menu
   :id: REQ-CE-Set-001
   :priority: M
   :status: Partially implemented
   :satisfies: REQ-SB-Gen-002
   :satisfied_by: REQ-CE-Set-001 | extension.sidepanel.sidepanel_youtube.initializeLookbackSetting
   :verification: Review

   Satisfies: :need:`REQ-SB-Gen-002`
   Implementation files: The lookback setting is present; the requested settings menu, custom buttons, and show-context setting are not. See :download:`sidepanel.html <../extension/sidepanel/sidepanel.html>` and :download:`sidepanel.js <../extension/sidepanel/sidepanel.js>`.


   The CS shall have a `settings button`
   When the `settings button` is pressed the CS shall show the `settings menu`
   The `settings menu` shall be able to configure:
   `settings.lookbackTime`
   `settings.customButtons`
   `settings.showContext`

