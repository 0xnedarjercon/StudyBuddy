CE Requirements
===============

Purpose and Scope
-----------------

Describe the problem this document covers and what is out of scope.

Requirements
------------

Layout Requirements
~~~~~~~~~~~~~~~~~~~~~~~~~

.. req:: REQ-CE-LAY-001: Settings
   :id: REQ-CE-LAY-001
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-LAYOUT-001

   The Settings button shall be a small cogwheel in the corner of the panel.

.. req:: REQ-CE-LAY-002: Video Library Panel
   :id: REQ-CE-LAY-002
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-LAYOUT-001

   The video library shall be within a collapsible window.

.. req:: REQ-CE-LAY-003: AI Source Panel
   :id: REQ-CE-LAY-003
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-LAYOUT-001

   The AI source shall be within a collapsible window.

Video Source Requirements
~~~~~~~~~~~~~~~~~~~~~~~~~


.. req:: REQ-CE-VIS-001: Connect Button
   :id: REQ-CE-VIS-001
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-YT-CAPTION-CAPTURE-001, REQ-L3-BG-TAB-CONTROL-001

   The CE shall contain a `Connect Video To Current Tab` Button
   When `Connect Video To Current Tab` is pressed the CS shall set the current tab as `context source` and
   The CS shall enable `closed captions`

.. req:: REQ-CE-VIS-002: Connect Status
   :id: REQ-CE-VIS-002
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-YT-CAPTION-CAPTURE-001

   The CE shall combine the `context source` indicator with the `Connect Video To Current Tab` button.
   The `indicator` shall be red when not connected
   The `indicator` shall be yellow when connected but no `context text` has been yet received
   The `indicator` shall be green when `context source` and `context text` are set

.. req:: REQ-CE-VIS-003: Collect Context
   :id: REQ-CE-VIS-003
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-YT-CAPTION-CAPTURE-001

   While the `context source` is set the CE shall monitor and store the `closed captions`

.. req:: REQ-CE-VIS-004: Free Context
   :id: REQ-CE-VIS-004
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-YT-CONTEXT-RETENTION-001

   Every 5 minutes the CS shall purge all of the stored `closed captions` which are older than 5 minutes

.. req:: REQ-CE-VIS-005: Connect Button
   :id: REQ-CE-VIS-005
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-YT-CONTEXT-RETENTION-001

   When the video is changed the CS shall clear `context text`

Video Library Requirements
~~~~~~~~~~~~~~~~~~~~~~~~~~

.. req:: REQ-CE-LIB-001: Display Suggested Videos
   :id: REQ-CE-LIB-001
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-CATALOG-HIERARCHY-001

   The CE shall display a list of `suggested videos`

.. req:: REQ-CE-LIB-002: Initialize Suggested Videos
   :id: REQ-CE-LIB-002
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-CATALOG-INITIALIZATION-001

   The CE shall initialise `suggested videos` from hard coded source and `local stored source`

.. req:: REQ-CE-LIB-003: Request Suggested Video Updates
   :id: REQ-CE-LIB-003
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-CATALOG-INITIALIZATION-001

   When the CE is initialised then
   the CE shall send `suggested videos request` to BS
   `suggested videos request` shall contain the `current suggested version`

.. req:: REQ-CE-LIB-004: Apply Suggested Video Updates
   :id: REQ-CE-LIB-004
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-CATALOG-DELTA-MERGE-001

   When the CE received `suggested videos response` from BS then
   the CE shall update the `suggested videos`, `local stored source` and `current suggested version`

.. req:: REQ-CE-LIB-005: Navigate Video Hierarchy
   :id: REQ-CE-LIB-005
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-CATALOG-HIERARCHY-001

   The `suggested videos` shall be navigatable heararchically within a catagorised structure

.. req:: REQ-CE-LIB-008: Open Video
   :id: REQ-CE-LIB-008
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-CATALOG-HIERARCHY-001, REQ-L3-BG-TAB-CONTROL-001

   When a video in `suggested videos` is selected then
   CE shall open the video in a new tab and set it as the `context source`

.. req:: REQ-CE-LIB-009: Search Suggested Videos
   :id: REQ-CE-LIB-009
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-CATALOG-SEARCH-001

   The CE shall filter the displayed suggested videos using the current search text.

.. req:: REQ-CE-LIB-006: Watch Later Button
   :id: REQ-CE-LIB-006
   :priority: M
   :status: open
   :satisfied_by: REQ-L3-SP-WATCH-LATER-CONTROL-001

   The `suggested videos` in the sidepanel shall contain a small star button to set/unset `watch later` for that video and store locally

.. req:: REQ-CE-LIB-007: Watch Later Section
   :id: REQ-CE-LIB-007
   :priority: M
   :status: open
   :satisfied_by: REQ-L3-SP-WATCH-LATER-PERSISTENCE-001, REQ-L3-SP-WATCH-LATER-SECTION-001

   The `suggested videos` in the sidepanel shall contain section to show videos marked `watch later`

.. req:: REQ-CE-LIB-010: Collapse on connect
   :id: REQ-CE-LIB-010
   :priority: M
   :status: implemented
   :satisfied_by: REQ-L3-SP-CATALOG-HIERARCHY-001, REQ-L3-BG-TAB-CONTROL-001

   The `suggested videos` menu shall collapse when a suggested video is connected as the `context source`.

AI Source Requirements
~~~~~~~~~~~~~~~~~~~~~~

.. req:: REQ-CE-AIS-001: Mode Selection
   :id: REQ-CE-AIS-001
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-SOURCE-CONFIG-001

   The CE shall contain a dropdown menu to select the `ai type`
   The `ai type` shall contain the options `local`, `browser` and `API Key`

.. req:: REQ-CE-AIS-002: Connect Button
   :id: REQ-CE-AIS-002
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-SOURCE-CONFIG-001, REQ-L3-BG-TAB-CONTROL-001

   When `ai type` is `browser`, the CE shall contain a "Connect AI To Current Tab" button. When pressed, the CS shall connect the active tab if it is a supported AI web tab; otherwise, it shall open the configured `ai URL` and connect that tab as the `ai source`.

.. req:: REQ-CE-AIS-003: Local Model Name
   :id: REQ-CE-AIS-003
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-SOURCE-CONFIG-001

   when `ai type` == `local`, the CE shall contain a "Model Name" `input field`

.. req:: REQ-CE-AIS-004: API Key Input
   :id: REQ-CE-AIS-004
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-SOURCE-CONFIG-001

   when `ai type` == `API Key`, the CE shall contain a "API Key" `input field`
   the `input field` shall be hideable with a `show key` checkbox
   the `input field` shall not be accessible from outside the CE

.. req:: REQ-CE-AIS-005: Connect Status
   :id: REQ-CE-AIS-005
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-SOURCE-STATUS-001

   The CE shall contain an `indicator` of the current `ai source`
   The `indicator` shall be red when not connected
   The `indicator` shall be yellow when connected but no `conversation` has been started yet
   The `indicator` shall be green when there is an `ai source` and `conversation` has been started

.. req:: REQ-CE-AIS-006: Reset context on model change
   :id: REQ-CE-AIS-006
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-SOURCE-CONFIG-001

   When the `ai model` changes, the CE shall reset the `context`

.. req:: REQ-CE-AIS-007: Create new tab on question
   :id: REQ-CE-AIS-007
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-SOURCE-CONFIG-001, REQ-L3-AI-BROWSER-INJECTION-001

   When `ai type` is `browser`, the user presses the `ask ai button` with a non-empty `question prompt`, and no `ai source` is set, the CS shall open `ai URL` from the settings menu, connect that tab as the `ai source`, wait for it to load, and paste the `ai prompt`.

Chat Requirements
~~~~~~~~~~~~~~~~~

.. req:: REQ-CE-CHT-001: Question Input
   :id: REQ-CE-CHT-001
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-QUESTION-VALIDATION-001

   The CE shall contain a text box to input a `question prompt`

.. req:: REQ-CE-CHT-002: Pause Video
   :id: REQ-CE-CHT-002
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-PAUSE-SUBMISSION-001

   The CE shall contain an `ask ai button`
   When the `ask ai button` is pressed the CE shall pause the video

.. req:: REQ-CE-CHT-003: Focus Empty Question
   :id: REQ-CE-CHT-003
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-QUESTION-VALIDATION-001

   When the `ask ai button` is pressed and the `question prompt` is empty the CE shall place the typing cursor in the `question prompt`

.. req:: REQ-CE-CHT-004: Contextual Prompt Format
   :id: REQ-CE-CHT-004
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-CONTEXT-PROMPT-001
   :verified_by: TEST-CE-CHT-002

   For a new conversation, the CS shall include the user's `ai preferences`, video title, chapter, current transcript context, and question in the `ai request`.
   For subsequent requests, the CS shall send only information that changed. It shall not resend transcript context when that context is unchanged.

.. req:: REQ-CE-CHT-005: Gemini Video URL Prompt
   :id: REQ-CE-CHT-005
   :priority: M
   :status: open
   :satisfied_by: REQ-L3-SP-GEMINI-INITIAL-PROMPT-001, REQ-L3-SP-GEMINI-FOLLOWUP-PROMPT-001

   CS shall generate the `ai request` as follows only for Google Gemini:
   - "My preferences are `ai preferences` my details are `my details` I am watching YT Video {Video URL} at {Video Timestamp} My Question: {`question prompt`}"
   - for subsequent `ai request`, only the changing information shall be filled i.e dont send Video Title unless a new video is opened

   :Note: This is because Gemini can uniquely access video transcripts, includes `API Key` and `web browser` modes

.. req:: REQ-CE-CHT-006: Paste to Browser AI
   :id: REQ-CE-CHT-006
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-BROWSER-INJECTION-001, REQ-L3-BG-TAB-CONTROL-001

   When `ai type` == `browser` and `ask ai button` is pressed and the `question prompt` is not empty the CS shall:
   - Navigate to the `ai source` tab
   - Paste the `ai request`

   :Note: We cannot automatically submit as this may violate the providers ToS and must leave this step to the user

.. req:: REQ-CE-CHT-007: Return to YouTube
   :id: REQ-CE-CHT-007
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BG-TAB-CONTROL-001, REQ-L3-SP-QUESTION-CLEAR-001

   The CS shall contain a `back to Youtube` button
   when `back to Youtube` is pressed, the CS shall clear `question prompt` and switch back to `context source` tab

.. req:: REQ-CE-CHT-008: Direct AI Request
   :id: REQ-CE-CHT-008
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BG-RUNTIME-DISPATCH-001, REQ-L3-AI-API-PROVIDERS-001, REQ-L3-AI-OLLAMA-001

   When `ai type` == `API key` or `local` and `ask ai button` is pressed and the `question prompt` is not empty the CS shall:
   send `ai request` to the selected provider. For API-key mode, supported providers shall include OpenAI, Google Gemini, Anthropic, and xAI Grok.

.. req:: REQ-CE-CHT-010: Create Chat Window
   :id: REQ-CE-CHT-010
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-CHAT-RENDERING-001, REQ-L3-AI-API-PROVIDERS-001, REQ-L3-AI-OLLAMA-001

   When `ai type` == `API key` or `local` and `ai request` is sent then the CS shall:
   - create a `chat window` to continue the conversation with the ai and
   - post the user's queries in the `chat window`


.. req:: REQ-CE-CHT-009: Send Responses to Backend
   :id: REQ-CE-CHT-009
   :priority: M
   :status: open
   :satisfied_by: REQ-L3-SP-RESPONSE-CONSENT-001, REQ-L3-SP-RESPONSE-PAYLOAD-001

   When the CS receives an `ai response` then the CS shall:
   - Send the `question prompt`, `video timestamp` and `ai response` to the BS

   :Note: response in sent to BS to use for future features (showing other's questions+responses) MUST ensure this is in the Privacy policy/Permissions


.. req:: REQ-CE-CHT-011: Display AI Result
   :id: REQ-CE-CHT-011
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-CHAT-RENDERING-001, REQ-L3-AI-API-PROVIDERS-001, REQ-L3-AI-OLLAMA-001

   When the CS receives an `ai response` then the CS shall:
   - format the response with katex
   - display the result in `chat window`

.. req:: REQ-CE-CHT-012: Quick Prompts
   :id: REQ-CE-CHT-012
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-QUICK-PROMPT-001

   When the CS shall contain 4 `quick prompt` buttons
   the `quick prompt` buttons shall directly send the `ai request` with the question being the button text


.. req:: REQ-CE-CHT-013: Voice Input
   :id: REQ-CE-CHT-013
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-VOICE-INPUT-001

   The CS shall provide a voice input button for both the chat follow-up prompt and the question prompt. When pressed, the button shall transcribe speech and append the recognized text to the corresponding prompt.

.. req:: REQ-CE-CHT-014: Enter Handling
   :id: REQ-CE-CHT-014
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-ENTER-SUBMISSION-001

   When Enter is pressed while the chat follow-up input or question prompt is focused, the CE shall submit the question to the configured AI mode. Shift+Enter in the multiline question prompt shall insert a newline.


Settings Requirements
~~~~~~~~~~~~~~~~~~~~~

.. req:: REQ-CE-SET-001: Settings Menu
   :id: REQ-CE-SET-001
   :priority: M
   :status: implemented
   :satisfied_by: REQ-L3-SP-SETTINGS-VIEW-001

   When the Settings button is pressed, the CE shall replace the main sidepanel content with a dedicated settings view. Closing the settings view shall restore the main content and its previous UI state.

.. req:: REQ-CE-SET-002: Lookback
   :id: REQ-CE-SET-002
   :priority: M
   :status: implemented
   :satisfied_by: REQ-L3-SP-LOOKBACK-PERSISTENCE-001

   The settings menu shall allow the user to configure the transcript lookback period from 15 to 300 seconds.

.. req:: REQ-CE-SET-003: showContext
   :id: REQ-CE-SET-003
   :priority: M
   :status: implemented
   :satisfied_by: REQ-L3-SP-CONTEXT-VISIBILITY-001

   The settings menu shall allow the user to show or hide the transcript context section. The preference shall persist between side panel sessions and default to visible.

.. req:: REQ-CE-SET-004: ai preferences
   :id: REQ-CE-SET-004
   :priority: M
   :status: implemented
   :satisfied_by: REQ-L3-SP-CONTEXT-PROMPT-001, REQ-L3-SP-AI-PREFERENCE-PERSISTENCE-001

   The settings menu shall contain a text field for `ai preferences`. The CS shall persist these preferences and include them at the start of each new AI conversation.

   Information: Preferences may include instructions such as "prefer Amazon for shopping" or "when I ask for in-depth details or how to implement something, mention possible existing projects which achieve a similar function".


.. req:: REQ-CE-SET-006: Preferred AI URL
   :id: REQ-CE-SET-006
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-AI-URL-PERSISTENCE-001

   The settings menu shall contain a URL field where the user can set their preferred AI website. The URL shall use HTTPS, or HTTP on a local loopback address, persist between side panel sessions, and default to `https://www.google.com/search?udm=50`.


Debug Requirements
~~~~~~~~~~~~~~~~~~~~~
.. req:: REQ-CE-DEB-001: logging
   :id: REQ-CE-DEB-001
   :priority: M
   :status: implemented
   :satisfied_by: REQ-L3-SP-DIAGNOSTICS-001

   The CS shall send logging info to the BS (will be disabled in Production)
