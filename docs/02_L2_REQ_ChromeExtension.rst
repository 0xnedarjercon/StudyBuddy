CE Requirements
===============

Purpose and Scope
-----------------

Describe the problem this document covers and what is out of scope.

Requirements
------------

Layout Requirements
~~~~~~~~~~~~~~~~~~~~~~~~~

.. req:: REQ-L2-CE-LAY-001: Settings
   :id: REQ-L2-CE-LAY-001
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-LAYOUT-001

   The Settings button shall be a small cogwheel in the corner of the panel.

.. req:: REQ-L2-CE-LAY-002: Video Library Panel
   :id: REQ-L2-CE-LAY-002
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-LAYOUT-001

   The video library shall be within a collapsible window.

.. req:: REQ-L2-CE-LAY-003: AI Source Panel
   :id: REQ-L2-CE-LAY-003
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-LAYOUT-001

   The AI source shall be within a collapsible window.

Video Source Requirements
~~~~~~~~~~~~~~~~~~~~~~~~~


.. req:: REQ-L2-CE-VIS-001: Connect Button
   :id: REQ-L2-CE-VIS-001
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-YT-CAPTION-CAPTURE-001, REQ-L3-BG-TAB-CONTROL-001

   The CE shall display a `Connect Video To Current Tab` button.

.. req:: REQ-L2-CE-VIS-001A: Connect current video
   :id: REQ-L2-CE-VIS-001A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-YT-CAPTION-CAPTURE-001, REQ-L3-BG-TAB-CONTROL-001

   When the user presses `Connect Video To Current Tab`, the CE shall bind the
   current YouTube tab as the context source.

.. req:: REQ-L2-CE-VIS-001B: Enable captions
   :id: REQ-L2-CE-VIS-001B
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-YT-CAPTION-CAPTURE-001

   After the CE binds a YouTube tab, the CE shall enable closed captions for
   that tab.

.. req:: REQ-L2-CE-VIS-002: Connect Status
   :id: REQ-L2-CE-VIS-002
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-YT-CAPTION-CAPTURE-001

   The CE shall display one context-status indicator beside the connect control.

.. req:: REQ-L2-CE-VIS-002A: Disconnected status
   :id: REQ-L2-CE-VIS-002A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-YT-CAPTION-CAPTURE-001

   When no context source is bound, the CE shall show a red context indicator.

.. req:: REQ-L2-CE-VIS-002B: Waiting status
   :id: REQ-L2-CE-VIS-002B
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-YT-CAPTION-CAPTURE-001

   When a context source is bound without received context text, the CE shall
   show a yellow context indicator.

.. req:: REQ-L2-CE-VIS-002C: Connected status
   :id: REQ-L2-CE-VIS-002C
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-YT-CAPTION-CAPTURE-001

   When a context source and context text are available, the CE shall show a
   green context indicator.

.. req:: REQ-L2-CE-VIS-003: Collect Context
   :id: REQ-L2-CE-VIS-003
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-YT-CAPTION-CAPTURE-001

   While a context source is bound, the CE shall monitor closed captions.

.. req:: REQ-L2-CE-VIS-003A: Store collected context
   :id: REQ-L2-CE-VIS-003A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-YT-CAPTION-CAPTURE-001

   While a context source is bound, the CE shall store collected closed-caption
   text for later AI prompts.

.. req:: REQ-L2-CE-VIS-004: Free Context
   :id: REQ-L2-CE-VIS-004
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-YT-CONTEXT-RETENTION-001

   The CE shall purge stored closed captions older than five minutes.

.. req:: REQ-L2-CE-VIS-005: Connect Button
   :id: REQ-L2-CE-VIS-005
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-YT-CONTEXT-RETENTION-001

   When the bound YouTube video changes, the CE shall clear the previous
   context text.

Video Library Requirements
~~~~~~~~~~~~~~~~~~~~~~~~~~

.. req:: REQ-L2-CE-LIB-001: Display Suggested Videos
   :id: REQ-L2-CE-LIB-001
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-CATALOG-HIERARCHY-001

   The CE shall display a list of `suggested videos`

.. req:: REQ-L2-CE-LIB-002: Initialize Suggested Videos
   :id: REQ-L2-CE-LIB-002
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-CATALOG-INITIALIZATION-001

   When the CE initializes, the CE shall initialize suggested videos from the
   bundled catalog and the locally stored catalog.

.. req:: REQ-L2-CE-LIB-003: Request Suggested Video Updates
   :id: REQ-L2-CE-LIB-003
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-CATALOG-INITIALIZATION-001

   When the CE initializes, the CE shall send the current catalog version to
   the BS with the catalog update request.

.. req:: REQ-L2-CE-LIB-004: Apply Suggested Video Updates
   :id: REQ-L2-CE-LIB-004
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-CATALOG-DELTA-MERGE-001

   When the CE receives a catalog response from the BS, the CE shall apply the
   response to the displayed catalog and locally stored catalog.

.. req:: REQ-L2-CE-LIB-004A: Update catalog version
   :id: REQ-L2-CE-LIB-004A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-CATALOG-DELTA-MERGE-001

   When the CE receives a catalog response with a new version, the CE shall
   persist that catalog version.

.. req:: REQ-L2-CE-LIB-005: Navigate Video Hierarchy
   :id: REQ-L2-CE-LIB-005
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-CATALOG-HIERARCHY-001

   The CE shall present suggested videos in a navigable, categorized hierarchy.

.. req:: REQ-L2-CE-LIB-008: Open Video
   :id: REQ-L2-CE-LIB-008
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-CATALOG-HIERARCHY-001, REQ-L3-BG-TAB-CONTROL-001

   When the user selects a suggested video, the CE shall open that video in a
   new browser tab.

.. req:: REQ-L2-CE-LIB-008A: Bind selected video
   :id: REQ-L2-CE-LIB-008A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BG-TAB-CONTROL-001

   When the CE opens a selected suggested video, the CE shall bind that tab as
   the context source.

.. req:: REQ-L2-CE-LIB-009: Search Suggested Videos
   :id: REQ-L2-CE-LIB-009
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-CATALOG-SEARCH-001

   The CE shall filter the displayed suggested videos using the current search text.

.. req:: REQ-L2-CE-LIB-006: Watch Later Button
   :id: REQ-L2-CE-LIB-006
   :priority: M
   :status: open
   :satisfied_by: REQ-L3-SP-WATCH-LATER-CONTROL-001

   The suggested-video list shall display a star control for each video.

.. req:: REQ-L2-CE-LIB-006A: Toggle Watch Later
   :id: REQ-L2-CE-LIB-006A
   :priority: M
   :status: open
   :satisfied_by: REQ-L3-SP-WATCH-LATER-CONTROL-001

   When the user activates a suggested video's star control, the CE shall toggle
   that video's Watch Later state.

.. req:: REQ-L2-CE-LIB-006B: Persist Watch Later
   :id: REQ-L2-CE-LIB-006B
   :priority: M
   :status: open
   :satisfied_by: REQ-L3-SP-WATCH-LATER-PERSISTENCE-001

   When a Watch Later state changes, the CE shall persist it in extension-local
   storage.

.. req:: REQ-L2-CE-LIB-007: Watch Later Section
   :id: REQ-L2-CE-LIB-007
   :priority: M
   :status: open
   :satisfied_by: REQ-L3-SP-WATCH-LATER-PERSISTENCE-001, REQ-L3-SP-WATCH-LATER-SECTION-001

   The CE shall display a dedicated section containing videos marked Watch Later.

.. req:: REQ-L2-CE-LIB-010: Collapse on connect
   :id: REQ-L2-CE-LIB-010
   :priority: M
   :status: implemented
   :satisfied_by: REQ-L3-SP-CATALOG-HIERARCHY-001, REQ-L3-BG-TAB-CONTROL-001

   The `suggested videos` menu shall collapse when a suggested video is connected as the `context source`.

AI Source Requirements
~~~~~~~~~~~~~~~~~~~~~~

.. req:: REQ-L2-CE-AIS-001: Mode Selection
   :id: REQ-L2-CE-AIS-001
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-SOURCE-CONFIG-001

   The CE shall display a dropdown containing `Local`, `Browser`, and `API Key`.

.. req:: REQ-L2-CE-AIS-002: Connect Button
   :id: REQ-L2-CE-AIS-002
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-SOURCE-CONFIG-001, REQ-L3-BG-TAB-CONTROL-001

   When browser AI mode is selected, the CE shall display a
   `Connect AI To Current Tab` button.

.. req:: REQ-L2-CE-AIS-002A: Connect supported browser tab
   :id: REQ-L2-CE-AIS-002A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-SOURCE-CONFIG-001

   When the user presses `Connect AI To Current Tab` while a supported AI web
   tab is active, the CE shall bind that tab as the AI source.

.. req:: REQ-L2-CE-AIS-002B: Open configured browser AI
   :id: REQ-L2-CE-AIS-002B
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-SOURCE-CONFIG-001

   When the user presses `Connect AI To Current Tab` while no supported AI web
   tab is active, the CE shall open the configured AI URL and bind the resulting
   tab as the AI source.

.. req:: REQ-L2-CE-AIS-003: Local Model Name
   :id: REQ-L2-CE-AIS-003
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-SOURCE-CONFIG-001

   When local AI mode is selected, the CE shall display a `Model Name` field.

.. req:: REQ-L2-CE-AIS-004: API Key Input
   :id: REQ-L2-CE-AIS-004
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-SOURCE-CONFIG-001

   When API-key mode is selected, the CE shall display an `API Key` field.

.. req:: REQ-L2-CE-AIS-004A: Hide API key
   :id: REQ-L2-CE-AIS-004A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-SOURCE-CONFIG-001

   When the user toggles `Show key`, the CE shall show or mask the API-key field.

.. req:: REQ-L2-CE-AIS-004B: Protect API key
   :id: REQ-L2-CE-AIS-004B
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-SOURCE-CONFIG-001

   The CE shall keep the configured API key in extension-local storage.

.. req:: REQ-L2-CE-AIS-005: Connect Status
   :id: REQ-L2-CE-AIS-005
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-SOURCE-STATUS-001

   The CE shall display an indicator for the current AI source.

.. req:: REQ-L2-CE-AIS-005A: Disconnected AI status
   :id: REQ-L2-CE-AIS-005A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-SOURCE-STATUS-001

   When no AI source is available, the CE shall show a red AI-source indicator.

.. req:: REQ-L2-CE-AIS-005B: Connected AI status
   :id: REQ-L2-CE-AIS-005B
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-SOURCE-STATUS-001

   When an AI source is available but no conversation has started, the CE shall
   show a yellow AI-source indicator.

.. req:: REQ-L2-CE-AIS-005C: Active AI status
   :id: REQ-L2-CE-AIS-005C
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-SOURCE-STATUS-001

   When an AI source is available and a conversation has started, the CE shall
   show a green AI-source indicator.

.. req:: REQ-L2-CE-AIS-006: Reset context on model change
   :id: REQ-L2-CE-AIS-006
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-SOURCE-CONFIG-001

   When the `ai model` changes, the CE shall reset the `context`

.. req:: REQ-L2-CE-AIS-007: Create new tab on question
   :id: REQ-L2-CE-AIS-007
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-SOURCE-CONFIG-001, REQ-L3-AI-BROWSER-INJECTION-001

   When browser mode is active, no AI source is bound, and the user submits a
   non-empty question, the CE shall open the configured AI URL and bind it.

.. req:: REQ-L2-CE-AIS-007A: Paste browser prompt
   :id: REQ-L2-CE-AIS-007A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-BROWSER-INJECTION-001

   When browser mode becomes ready with a non-empty question, the CE shall wait
   for the AI tab and paste the generated prompt without submitting it.

Chat Requirements
~~~~~~~~~~~~~~~~~

.. req:: REQ-L2-CE-CHT-001: Question Input
   :id: REQ-L2-CE-CHT-001
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-QUESTION-VALIDATION-001

   The CE shall contain a text box to input a `question prompt`

.. req:: REQ-L2-CE-CHT-002: Pause Video
   :id: REQ-L2-CE-CHT-002
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-PAUSE-SUBMISSION-001

   The CE shall display an `Ask AI` button.

.. req:: REQ-L2-CE-CHT-002A: Pause on submit
   :id: REQ-L2-CE-CHT-002A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-PAUSE-SUBMISSION-001

   When the user submits a non-empty question, the CE shall pause the bound
   YouTube video.

.. req:: REQ-L2-CE-CHT-003: Focus Empty Question
   :id: REQ-L2-CE-CHT-003
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-QUESTION-VALIDATION-001

   When the `ask ai button` is pressed and the `question prompt` is empty the CE shall place the typing cursor in the `question prompt`

.. req:: REQ-L2-CE-CHT-004: Contextual Prompt Format
   :id: REQ-L2-CE-CHT-004
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-CONTEXT-PROMPT-001
   :verified_by: TEST-extension-L3_context_prompt_initial_and_followup_format

   For a new conversation, the CE shall include AI preferences, video metadata,
   current transcript context, and the question in the AI request.

.. req:: REQ-L2-CE-CHT-004A: Follow-up prompt changes
   :id: REQ-L2-CE-CHT-004A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-CONTEXT-PROMPT-001
   :verified_by: TEST-extension-L3_context_prompt_initial_and_followup_format, TEST-extension-initial_prompts_include_context_and_follow-ups_omit_unchanged_context

   For a follow-up request, the CE shall omit transcript and video information
   that has not changed.

.. req:: REQ-L2-CE-CHT-005: Gemini Video URL Prompt
   :id: REQ-L2-CE-CHT-005
   :priority: M
   :status: open
   :satisfied_by: REQ-L3-SP-GEMINI-INITIAL-PROMPT-001, REQ-L3-SP-GEMINI-FOLLOWUP-PROMPT-001

   When a Gemini request starts a new conversation, the CE shall include user
   preferences, user details, the YouTube URL, the video timestamp, and the
   question.

   :Note: This is because Gemini can uniquely access video transcripts, includes `API Key` and `web browser` modes

.. req:: REQ-L2-CE-CHT-005A: Gemini follow-up prompt
   :id: REQ-L2-CE-CHT-005A
   :priority: M
   :status: open
   :satisfied_by: REQ-L3-SP-GEMINI-FOLLOWUP-PROMPT-001

   When a Gemini follow-up request is sent, the CE shall omit unchanged video
   URL, timestamp, and context fields.

.. req:: REQ-L2-CE-CHT-006: Paste to Browser AI
   :id: REQ-L2-CE-CHT-006
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-BROWSER-INJECTION-001, REQ-L3-BG-TAB-CONTROL-001

   When browser mode is selected and a non-empty question is submitted, the CE
   shall activate the bound AI tab.

.. req:: REQ-L2-CE-CHT-006A: Paste browser request
   :id: REQ-L2-CE-CHT-006A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-BROWSER-INJECTION-001

   When browser mode is selected and a non-empty question is submitted, the CE
   shall paste the generated AI request into the bound AI tab without submitting
   it.

   :Note: We cannot automatically submit as this may violate the providers ToS and must leave this step to the user

.. req:: REQ-L2-CE-CHT-007: Return to YouTube
   :id: REQ-L2-CE-CHT-007
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BG-TAB-CONTROL-001, REQ-L3-SP-QUESTION-CLEAR-001

   The CE shall display a `Back to YouTube` button.

.. req:: REQ-L2-CE-CHT-007A: Return to YouTube
   :id: REQ-L2-CE-CHT-007A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BG-TAB-CONTROL-001, REQ-L3-SP-QUESTION-CLEAR-001

   When `Back to YouTube` is pressed, the CE shall clear the question prompt
   and activate the bound YouTube tab.

.. req:: REQ-L2-CE-CHT-008: Direct AI Request
   :id: REQ-L2-CE-CHT-008
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BG-RUNTIME-DISPATCH-001, REQ-L3-AI-API-PROVIDERS-001, REQ-L3-AI-OLLAMA-001

   When API-key or local mode is selected and a non-empty question is submitted,
   the CE shall send the AI request to the selected provider.

.. req:: REQ-L2-CE-CHT-008A: Supported API providers
   :id: REQ-L2-CE-CHT-008A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-AI-API-PROVIDERS-001

   In API-key mode, the CE shall support OpenAI, Google Gemini, Anthropic, and
   xAI Grok.

.. req:: REQ-L2-CE-CHT-010: Create Chat Window
   :id: REQ-L2-CE-CHT-010
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-CHAT-RENDERING-001, REQ-L3-AI-API-PROVIDERS-001, REQ-L3-AI-OLLAMA-001

   When API-key or local mode sends an AI request, the CE shall create a chat
   thread and display the user's query.


.. req:: REQ-L2-CE-CHT-009: Send Responses to Backend
   :id: REQ-L2-CE-CHT-009
   :priority: M
   :status: open
   :satisfied_by: REQ-L3-SP-RESPONSE-CONSENT-001, REQ-L3-SP-RESPONSE-PAYLOAD-001

   When consent is granted and the CE receives an AI response, the CE shall
   send the question, video timestamp, and AI response to the BS.

   :Note: response in sent to BS to use for future features (showing other's questions+responses) MUST ensure this is in the Privacy policy/Permissions


.. req:: REQ-L2-CE-CHT-011: Display AI Result
   :id: REQ-L2-CE-CHT-011
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-CHAT-RENDERING-001, REQ-L3-AI-API-PROVIDERS-001, REQ-L3-AI-OLLAMA-001

   When the CE receives an AI response, the CE shall render the response with
   KaTeX and Markdown formatting in the chat thread.

.. req:: REQ-L2-CE-CHT-012: Quick Prompts
   :id: REQ-L2-CE-CHT-012
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-QUICK-PROMPT-001

   The CE shall display four quick-prompt buttons.

.. req:: REQ-L2-CE-CHT-012A: Quick prompt submission
   :id: REQ-L2-CE-CHT-012A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-QUICK-PROMPT-001

   When a quick-prompt button is pressed, the CE shall submit its configured
   text as the question.


.. req:: REQ-L2-CE-CHT-013: Voice Input
   :id: REQ-L2-CE-CHT-013
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-VOICE-INPUT-001

   The CE shall provide voice input controls for the question and follow-up
   prompts.

.. req:: REQ-L2-CE-CHT-013A: Append voice text
   :id: REQ-L2-CE-CHT-013A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-VOICE-INPUT-001

   When voice recognition succeeds, the CE shall append recognized text to the
   prompt from which voice input was activated.

.. req:: REQ-L2-CE-CHT-014: Enter Handling
   :id: REQ-L2-CE-CHT-014
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-ENTER-SUBMISSION-001

   When Enter is pressed in the question or follow-up prompt, the CE shall
   submit that prompt.

.. req:: REQ-L2-CE-CHT-014A: Shift Enter newline
   :id: REQ-L2-CE-CHT-014A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-ENTER-SUBMISSION-001

   When Shift+Enter is pressed in the multiline question prompt, the CE shall
   insert a newline instead of submitting.


Settings Requirements
~~~~~~~~~~~~~~~~~~~~~

.. req:: REQ-L2-CE-SET-001: Settings Menu
   :id: REQ-L2-CE-SET-001
   :priority: M
   :status: implemented
   :satisfied_by: REQ-L3-SP-SETTINGS-VIEW-001

   When the Settings button is pressed, the CE shall replace the main side-panel
   content with a dedicated settings view.

.. req:: REQ-L2-CE-SET-001A: Restore settings view
   :id: REQ-L2-CE-SET-001A
   :priority: M
   :status: implemented
   :satisfied_by: REQ-L3-SP-SETTINGS-VIEW-001

   When the settings view is closed, the CE shall restore the previous main
   side-panel content and UI state.

.. req:: REQ-L2-CE-SET-002: Lookback
   :id: REQ-L2-CE-SET-002
   :priority: M
   :status: implemented
   :satisfied_by: REQ-L3-SP-LOOKBACK-PERSISTENCE-001

   The settings menu shall allow the user to configure the transcript lookback period from 15 to 300 seconds.

.. req:: REQ-L2-CE-SET-003: showContext
   :id: REQ-L2-CE-SET-003
   :priority: M
   :status: implemented
   :satisfied_by: REQ-L3-SP-CONTEXT-VISIBILITY-001

   The settings menu shall allow the user to show or hide the transcript context
   section.

.. req:: REQ-L2-CE-SET-003A: Persist context visibility
   :id: REQ-L2-CE-SET-003A
   :priority: M
   :status: implemented
   :satisfied_by: REQ-L3-SP-CONTEXT-VISIBILITY-001

   The CE shall persist context-section visibility and default it to visible.

.. req:: REQ-L2-CE-SET-004: ai preferences
   :id: REQ-L2-CE-SET-004
   :priority: M
   :status: implemented
   :satisfied_by: REQ-L3-SP-CONTEXT-PROMPT-001, REQ-L3-SP-AI-PREFERENCE-PERSISTENCE-001

   The settings menu shall contain a text field for AI preferences.

.. req:: REQ-L2-CE-SET-004A: Persist AI preferences
   :id: REQ-L2-CE-SET-004A
   :priority: M
   :status: implemented
   :satisfied_by: REQ-L3-SP-AI-PREFERENCE-PERSISTENCE-001

   When the user changes AI preferences, the CE shall persist them for later
   side-panel sessions.

.. req:: REQ-L2-CE-SET-004B: Apply AI preferences
   :id: REQ-L2-CE-SET-004B
   :priority: M
   :status: implemented
   :satisfied_by: REQ-L3-SP-CONTEXT-PROMPT-001

   When a new AI conversation starts, the CE shall include the persisted AI
   preferences in the initial request.

   Information: Preferences may include instructions such as "prefer Amazon for shopping" or "when I ask for in-depth details or how to implement something, mention possible existing projects which achieve a similar function".


.. req:: REQ-L2-CE-SET-006: Preferred AI URL
   :id: REQ-L2-CE-SET-006
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-AI-URL-PERSISTENCE-001

   The settings menu shall contain a URL field for the preferred AI website.

.. req:: REQ-L2-CE-SET-006A: Validate preferred AI URL
   :id: REQ-L2-CE-SET-006A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-AI-URL-PERSISTENCE-001

   When the preferred AI URL is changed, the CE shall accept HTTPS URLs and
   HTTP URLs for local loopback addresses.

.. req:: REQ-L2-CE-SET-006B: Persist preferred AI URL
   :id: REQ-L2-CE-SET-006B
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-SP-AI-URL-PERSISTENCE-001

   The CE shall persist the preferred AI URL and default to
   `https://www.google.com/search?udm=50`.


Debug Requirements
~~~~~~~~~~~~~~~~~~~~~
.. req:: REQ-L2-CE-DEB-001: logging
   :id: REQ-L2-CE-DEB-001
   :priority: M
   :status: implemented
   :satisfied_by: REQ-L3-SP-DIAGNOSTICS-001

   When non-production diagnostics are enabled, the CE shall send diagnostic
   events to the BS.

.. req:: REQ-L2-CE-DEB-002: Disable diagnostics
   :id: REQ-L2-CE-DEB-002
   :priority: M
   :status: implemented
   :satisfied_by: REQ-L3-SP-DIAGNOSTICS-001

   When the CE runs in production, the CE shall not send diagnostic events.

.. req:: REQ-L2-CE-DEB-003: Privacy-safe diagnostics
   :id: REQ-L2-CE-DEB-003
   :priority: M
   :status: implemented
   :satisfied_by: REQ-L3-SP-DIAGNOSTICS-001

   When the CE sends diagnostics, it shall omit API keys, request bodies, and
   response bodies.
