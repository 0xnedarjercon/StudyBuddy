Chrome Extension L3 Module Requirements
========================================

Purpose
-------

This document decomposes the Chrome Extension L2 requirements into code-module
contracts. It identifies implemented module behavior and separately records
requirements that remain open.

Layout Module
-------------

.. req:: REQ-L3-SP-LAYOUT-001: Collapsible Side Panel
   :id: REQ-L3-SP-LAYOUT-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-initializeCollapsiblePanels

   The side-panel layout shall render the settings control, video library,
   and AI source as independent sections or collapsible panels and shall
   restore the main view after settings closes.

.. req:: REQ-L3-SP-SETTINGS-VIEW-001: Settings View
   :id: REQ-L3-SP-SETTINGS-VIEW-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-sidepanel-handleSettingsButtonClick, IMPL-sidepanel-handleSettingsCloseButtonClick

   The side panel shall replace its main view with a settings view and restore
   the previous main view when settings closes.

Content Script Module
---------------------

.. req:: REQ-L3-YT-CAPTION-CAPTURE-001: Caption Capture
   :id: REQ-L3-YT-CAPTION-CAPTURE-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-content-getCleanContext, IMPL-content-handlePauseAndGetContext

   The YouTube content script shall collect captions while bound to a video,
   return context for the configured lookback period, and pause/resume the
   player when requested by the side panel.

.. req:: REQ-L3-YT-CONTEXT-RETENTION-001: Caption Retention
   :id: REQ-L3-YT-CONTEXT-RETENTION-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-content-pruneCaptionHistory

   The YouTube content script shall discard caption entries older than five
   minutes and shall clear caption state when the YouTube video changes.

Side Panel Module
-----------------

.. req:: REQ-L3-SP-CONTEXT-PROMPT-001: Context Prompt Construction
   :id: REQ-L3-SP-CONTEXT-PROMPT-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-getCachedContextIdentity, IMPL-sidepanel-cacheContextIdentity, IMPL-sidepanel-buildContextualAiPrompt
   :verified_by: TEST-CE-CHT-002

   The side panel shall construct an initial contextual prompt containing
   preferences, video metadata, current transcript context, and the question.
   Follow-up prompts shall omit unchanged context.

.. req:: REQ-L3-SP-QUESTION-VALIDATION-001: Validate Question
   :id: REQ-L3-SP-QUESTION-VALIDATION-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-askQuestion

   The side panel shall reject an empty question and focus the question input
   when submission is attempted without question text.

.. req:: REQ-L3-SP-PAUSE-SUBMISSION-001: Pause Before Submission
   :id: REQ-L3-SP-PAUSE-SUBMISSION-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-askQuestion

   The side panel shall pause the bound YouTube tab when a non-empty question
   is submitted.

.. req:: REQ-L3-SP-FOLLOW-UP-SUBMISSION-001: Submit Follow-up
   :id: REQ-L3-SP-FOLLOW-UP-SUBMISSION-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-sendFollowUp

   The side panel shall submit a non-empty follow-up prompt to the active AI
   conversation.

.. req:: REQ-L3-SP-ENTER-SUBMISSION-001: Enter Submission
   :id: REQ-L3-SP-ENTER-SUBMISSION-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-handleQuestionKeydown, IMPL-sidepanel-handleFollowupKeydown

   The side panel shall submit with Enter when a prompt is focused and shall
   insert a newline for Shift+Enter in the multiline question prompt.

.. req:: REQ-L3-SP-QUICK-PROMPT-001: Quick Prompt Submission
   :id: REQ-L3-SP-QUICK-PROMPT-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-handleQuickPromptClick

   The side panel shall contain four quick-prompt controls that submit their
   configured prompt text.

.. req:: REQ-L3-SP-CHAT-RENDERING-001: Chat Rendering
   :id: REQ-L3-SP-CHAT-RENDERING-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-appendUserBubble, IMPL-sidepanel-updateOrCreateAiBubble, IMPL-sidepanel-clearChatThread, IMPL-sidepanel-handleAiResultMessage

   The side panel chat module shall render user and streamed AI messages,
   clear the thread when context changes, and display final provider responses.

.. req:: REQ-L3-SP-LOOKBACK-PERSISTENCE-001: Lookback Persistence
   :id: REQ-L3-SP-LOOKBACK-PERSISTENCE-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-sidepanel-initializeLookbackSetting, IMPL-sidepanel-updateLookbackSetting

   The side panel shall persist the transcript lookback setting.

.. req:: REQ-L3-SP-AI-PREFERENCE-PERSISTENCE-001: AI Preference Persistence
   :id: REQ-L3-SP-AI-PREFERENCE-PERSISTENCE-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-sidepanel-initializeAiPreferences, IMPL-sidepanel-handleAiPreferencesChange

   The side panel shall persist AI preferences in extension storage.

.. req:: REQ-L3-SP-AI-URL-PERSISTENCE-001: Preferred AI URL Persistence
   :id: REQ-L3-SP-AI-URL-PERSISTENCE-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-sidepanel-initializeAiUrl, IMPL-sidepanel-handleAiUrlChange, IMPL-sidepanel-normalizeAiUrl

   The side panel shall persist and validate the preferred AI URL.

.. req:: REQ-L3-SP-CONTEXT-VISIBILITY-001: Context Visibility
   :id: REQ-L3-SP-CONTEXT-VISIBILITY-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-sidepanel-setShowContext, IMPL-sidepanel-handleShowContextChange

   The side panel shall show or hide transcript context and persist that
   preference.

.. req:: REQ-L3-SP-QUESTION-CLEAR-001: Clear Question Prompt
   :id: REQ-L3-SP-QUESTION-CLEAR-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-returnToYouTube

   The side panel shall clear the question prompt when returning to YouTube.

.. req:: REQ-L3-SP-VOICE-INPUT-001: Voice Input
   :id: REQ-L3-SP-VOICE-INPUT-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-startVoiceInput, IMPL-sidepanel-stopVoiceInput, IMPL-sidepanel-appendVoiceTranscript, IMPL-sidepanel-speechRecognitionErrorMessage

   The side panel shall use browser speech recognition for both initial and
   follow-up prompts and shall expose recording and recognition error states.

.. req:: REQ-L3-SP-CATALOG-INITIALIZATION-001: Catalog Initialization
   :id: REQ-L3-SP-CATALOG-INITIALIZATION-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-normalizeRecommendationCatalog, IMPL-sidepanel-loadRecommendations

   The recommendation module shall initialize the built-in and local catalogs
   and request backend updates.

.. req:: REQ-L3-SP-CATALOG-DELTA-MERGE-001: Catalog Delta Merge
   :id: REQ-L3-SP-CATALOG-DELTA-MERGE-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-mergeRecommendationCatalogs, IMPL-sidepanel-applyRecommendationUpdates

   The recommendation module shall merge a full catalog or apply playlist and
   video upserts and deletions received from the backend.

.. req:: REQ-L3-SP-CATALOG-HIERARCHY-001: Catalog Hierarchy Rendering
   :id: REQ-L3-SP-CATALOG-HIERARCHY-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-getPlaylistPath, IMPL-sidepanel-getDescendantPlaylistIds, IMPL-sidepanel-renderPlaylistBreadcrumb, IMPL-sidepanel-renderPlaylistFolder, IMPL-sidepanel-renderRecommendationVideo

   The recommendation module shall render categorized hierarchy navigation.

.. req:: REQ-L3-SP-CATALOG-SEARCH-001: Catalog Search
   :id: REQ-L3-SP-CATALOG-SEARCH-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-renderRecommendations

   The recommendation module shall filter displayed videos using search text.

.. req:: REQ-L3-SP-WATCH-LATER-CONTROL-001: Watch Later Star Control
   :id: REQ-L3-SP-WATCH-LATER-CONTROL-001
   :priority: M
   :status: open

   The side panel shall provide a star control that toggles Watch Later state
   for one suggested video.

.. req:: REQ-L3-SP-WATCH-LATER-PERSISTENCE-001: Watch Later Persistence
   :id: REQ-L3-SP-WATCH-LATER-PERSISTENCE-001
   :priority: M
   :status: open

   The side panel shall persist the set of Watch Later video IDs in
   extension-local storage.

.. req:: REQ-L3-SP-WATCH-LATER-SECTION-001: Watch Later Section
   :id: REQ-L3-SP-WATCH-LATER-SECTION-001
   :priority: M
   :status: open

   The side panel shall display marked videos in a dedicated Watch Later
   section.

.. req:: REQ-L3-SP-GEMINI-INITIAL-PROMPT-001: Gemini Initial Prompt Format
   :id: REQ-L3-SP-GEMINI-INITIAL-PROMPT-001
   :priority: M
   :status: open

   The prompt module shall generate the Gemini initial prompt containing
   preferences, details, video URL, timestamp, and question.

.. req:: REQ-L3-SP-GEMINI-FOLLOWUP-PROMPT-001: Gemini Follow-up Prompt Format
   :id: REQ-L3-SP-GEMINI-FOLLOWUP-PROMPT-001
   :priority: M
   :status: open

   The Gemini prompt module shall omit unchanged video and context fields from
   subsequent prompts.

.. req:: REQ-L3-SP-RESPONSE-CONSENT-001: Response Submission Consent
   :id: REQ-L3-SP-RESPONSE-CONSENT-001
   :priority: M
   :status: open

   The side panel shall require explicit privacy consent before transmitting
   question and response data to the backend.

.. req:: REQ-L3-SP-RESPONSE-PAYLOAD-001: Response Submission Payload
   :id: REQ-L3-SP-RESPONSE-PAYLOAD-001
   :priority: M
   :status: open

   The side panel shall submit the question, video timestamp, and AI response
   to the backend after consent is granted.

Background Module
-----------------

.. req:: REQ-L3-BG-RUNTIME-DISPATCH-001: Runtime Dispatch
   :id: REQ-L3-BG-RUNTIME-DISPATCH-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-background-dispatchAiPrompt, IMPL-background-handleRuntimeMessage

   The service worker shall dispatch side-panel AI requests to API, Ollama,
   browser-tab, or YouTube return handlers and shall return the result by the
   extension runtime message channel.

.. req:: REQ-L3-BG-TAB-CONTROL-001: Bound Tab Control
   :id: REQ-L3-BG-TAB-CONTROL-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-background-sendToBoundBrowserTab, IMPL-background-switchBackToYouTubeTab

   The service worker shall activate a bound AI tab for prompt injection and
   shall restore the bound YouTube tab when return-to-video is requested.

AI Source Module
----------------

.. req:: REQ-L3-AI-SOURCE-CONFIG-001: Provider and Mode Configuration
   :id: REQ-L3-AI-SOURCE-CONFIG-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-updateModeUI, IMPL-sidepanel-handleAiModeChange, IMPL-sidepanel-bindAiTab, IMPL-sidepanel-isAiWebTab, IMPL-sidepanel-connectAiTab, IMPL-sidepanel-createAndBindAiTab, IMPL-sidepanel-requestAiUrlPermission, IMPL-sidepanel-getApiProviderSettings, IMPL-sidepanel-updateApiProviderUI

   The AI source module shall configure local, browser, and API-key modes;
   persist provider/model/API settings; validate and connect supported AI tabs;
   and open the configured HTTPS or loopback URL when needed.

.. req:: REQ-L3-AI-SOURCE-STATUS-001: Source Status
   :id: REQ-L3-AI-SOURCE-STATUS-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-getAiSourceIdentity, IMPL-sidepanel-setAiIndicator, IMPL-sidepanel-refreshAiIndicator, IMPL-sidepanel-handleAiStatusMessage

   The AI source module shall expose red, yellow, and green status states for
   disconnected, connected-without-conversation, and connected-with-conversation
   sources.

Shared AI Service Modules
-------------------------

.. req:: REQ-L3-AI-API-PROVIDERS-001: API Provider Requests
   :id: REQ-L3-AI-API-PROVIDERS-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-shared-runApiChat, IMPL-shared-requestOpenAiCompatible, IMPL-shared-requestAnthropic, IMPL-shared-requestGoogle
   :verified_by: TEST-extension-OpenAI_and_Grok_use_compatible_chat-completion_APIs, TEST-extension-Anthropic_sends_its_Messages_API_format_and_displays_returned_text, TEST-extension-Google_Gemini_sends_contents_and_displays_candidate_text

   The API service shall construct and stream provider-specific OpenAI,
   Anthropic, Google, and xAI Grok requests and shall return normalized text
   to the chat module.

.. req:: REQ-L3-AI-OLLAMA-001: Local Ollama Requests
   :id: REQ-L3-AI-OLLAMA-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-shared-runOllamaChat

   The Ollama service shall send chat requests to the configured local model,
   optionally enable thinking, stream or normalize the response, and surface
   network or provider errors.

.. req:: REQ-L3-AI-BROWSER-INJECTION-001: Browser Prompt Injection
   :id: REQ-L3-AI-BROWSER-INJECTION-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-shared-injectPromptOnly

   The tab injector shall place the generated prompt into a supported browser
   AI page without submitting it and shall wait until the target is ready.

Diagnostics Module
------------------

.. req:: REQ-L3-SP-DIAGNOSTICS-001: Extension Diagnostics
   :id: REQ-L3-SP-DIAGNOSTICS-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-shared-remoteLog, IMPL-sidepanel-refreshContextBox

   The extension shall send diagnostic events to the backend only outside
   production and shall exclude production logging, API secrets, request bodies,
   and response bodies.

Gap Summary
-----------

The current L3 decomposition identifies three open implementation gaps:

* Watch Later UI and local persistence (REQ-CE-LIB-006 and REQ-CE-LIB-007).
* Gemini-specific prompt formatting (REQ-CE-CHT-005).
* Privacy-consented AI response submission to the backend (REQ-CE-CHT-009).

Additional cross-cutting gaps are the typo-free stable L1 preference ID,
explicit user consent and privacy-policy behavior for response submission,
and verification tests for every L1/L2/L3 requirement.
