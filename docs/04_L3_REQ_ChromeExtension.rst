Chrome Extension L3 Module Requirements
========================================

Purpose
-------

This document decomposes the Chrome Extension L2 requirements into code-module
contracts. It identifies implemented module behavior and separately records
requirements that remain open.

Layout Module
-------------

.. req:: REQ-L3-CE-LAYOUT-001: Collapsible Side Panel
   :id: REQ-L3-CE-LAYOUT-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-initializeCollapsiblePanels

   The side-panel layout shall render the settings control, video library,
   and AI source as independent sections or collapsible panels and shall
   restore the main view after settings closes.

Content Script Module
---------------------

.. req:: REQ-L3-CE-CONTENT-001: Caption Capture
   :id: REQ-L3-CE-CONTENT-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-content-getCleanContext, IMPL-content-handlePauseAndGetContext

   The YouTube content script shall collect captions while bound to a video,
   return context for the configured lookback period, and pause/resume the
   player when requested by the side panel.

.. req:: REQ-L3-CE-CONTENT-002: Caption Retention
   :id: REQ-L3-CE-CONTENT-002
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-content-pruneCaptionHistory

   The YouTube content script shall discard caption entries older than five
   minutes and shall clear caption state when the YouTube video changes.

Side Panel Module
-----------------

.. req:: REQ-L3-CE-SIDEPANEL-001: Context Prompt Construction
   :id: REQ-L3-CE-SIDEPANEL-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-getCachedContextIdentity, IMPL-sidepanel-cacheContextIdentity, IMPL-sidepanel-buildContextualAiPrompt
   :verified_by: TEST-CE-CHT-002

   The side panel shall construct an initial contextual prompt containing
   preferences, video metadata, current transcript context, and the question.
   Follow-up prompts shall omit unchanged context.

.. req:: REQ-L3-CE-SIDEPANEL-002: Question Submission
   :id: REQ-L3-CE-SIDEPANEL-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-askQuestion, IMPL-sidepanel-sendFollowUp, IMPL-sidepanel-handleQuestionKeydown, IMPL-sidepanel-handleFollowupKeydown

   The side panel shall validate and submit question text, pause the bound
   YouTube tab, support quick prompts and Enter submission, and retain chat
   state for follow-up requests.

.. req:: REQ-L3-CE-SIDEPANEL-003: Chat Rendering
   :id: REQ-L3-CE-SIDEPANEL-003
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-appendUserBubble, IMPL-sidepanel-updateOrCreateAiBubble, IMPL-sidepanel-clearChatThread, IMPL-sidepanel-handleAiResultMessage

   The side panel chat module shall render user and streamed AI messages,
   clear the thread when context changes, and display final provider responses.

.. req:: REQ-L3-CE-SIDEPANEL-004: Settings Persistence
   :id: REQ-L3-CE-SIDEPANEL-004
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-sidepanel-initializeLookbackSetting, IMPL-sidepanel-updateLookbackSetting, IMPL-sidepanel-initializeAiPreferences, IMPL-sidepanel-handleAiPreferencesChange, IMPL-sidepanel-initializeAiUrl, IMPL-sidepanel-handleAiUrlChange

   The side panel shall persist lookback, AI preferences, preferred AI URL,
   context visibility, mode, provider, model, and API-key configuration in
   extension storage as applicable.

.. req:: REQ-L3-CE-SIDEPANEL-005: Voice Input
   :id: REQ-L3-CE-SIDEPANEL-005
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-startVoiceInput, IMPL-sidepanel-stopVoiceInput, IMPL-sidepanel-appendVoiceTranscript, IMPL-sidepanel-speechRecognitionErrorMessage

   The side panel shall use browser speech recognition for both initial and
   follow-up prompts and shall expose recording and recognition error states.

.. req:: REQ-L3-CE-SIDEPANEL-006: Recommendation Catalog
   :id: REQ-L3-CE-SIDEPANEL-006
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-normalizeRecommendationCatalog, IMPL-sidepanel-mergeRecommendationCatalogs, IMPL-sidepanel-applyRecommendationUpdates, IMPL-sidepanel-renderRecommendations

   The recommendation module shall merge the built-in and locally stored
   catalogs, apply backend deltas, filter entries, and render hierarchy and
   search results.

.. req:: REQ-L3-CE-SIDEPANEL-007: Watch Later State
   :id: REQ-L3-CE-SIDEPANEL-007
   :priority: M
   :status: open

   The side panel shall provide a star control and Watch Later section backed
   by extension-local storage. It shall support add, remove, persistence,
   search, and hierarchy rendering for marked videos.

.. req:: REQ-L3-CE-SIDEPANEL-008: Gemini Prompt Format
   :id: REQ-L3-CE-SIDEPANEL-008
   :priority: M
   :status: open

   The prompt module shall generate the Gemini-specific video URL, timestamp,
   preferences, details, and question format for API and browser modes, while
   omitting unchanged fields on subsequent requests.

.. req:: REQ-L3-CE-SIDEPANEL-009: Response Submission
   :id: REQ-L3-CE-SIDEPANEL-009
   :priority: M
   :status: open

   After receiving a provider response, the side panel shall submit the
   question, video timestamp, and response to the backend only when the user's
   consent state permits it.

Background Module
-----------------

.. req:: REQ-L3-CE-BACKGROUND-001: Runtime Dispatch
   :id: REQ-L3-CE-BACKGROUND-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-background-dispatchAiPrompt, IMPL-background-handleRuntimeMessage

   The service worker shall dispatch side-panel AI requests to API, Ollama,
   browser-tab, or YouTube return handlers and shall return the result by the
   extension runtime message channel.

.. req:: REQ-L3-CE-BACKGROUND-002: Bound Tab Control
   :id: REQ-L3-CE-BACKGROUND-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-background-sendToBoundBrowserTab, IMPL-background-switchBackToYouTubeTab

   The service worker shall activate a bound AI tab for prompt injection and
   shall restore the bound YouTube tab when return-to-video is requested.

AI Source Module
----------------

.. req:: REQ-L3-CE-AISOURCE-001: Provider and Mode Configuration
   :id: REQ-L3-CE-AISOURCE-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-updateModeUI, IMPL-sidepanel-handleAiModeChange, IMPL-sidepanel-bindAiTab, IMPL-sidepanel-isAiWebTab, IMPL-sidepanel-connectAiTab, IMPL-sidepanel-createAndBindAiTab, IMPL-sidepanel-requestAiUrlPermission, IMPL-sidepanel-getApiProviderSettings, IMPL-sidepanel-updateApiProviderUI

   The AI source module shall configure local, browser, and API-key modes;
   persist provider/model/API settings; validate and connect supported AI tabs;
   and open the configured HTTPS or loopback URL when needed.

.. req:: REQ-L3-CE-AISOURCE-002: Source Status
   :id: REQ-L3-CE-AISOURCE-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-getAiSourceIdentity, IMPL-sidepanel-setAiIndicator, IMPL-sidepanel-refreshAiIndicator, IMPL-sidepanel-handleAiStatusMessage

   The AI source module shall expose red, yellow, and green status states for
   disconnected, connected-without-conversation, and connected-with-conversation
   sources.

Shared AI Service Modules
-------------------------

.. req:: REQ-L3-CE-SERVICE-001: API Provider Requests
   :id: REQ-L3-CE-SERVICE-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-shared-runApiChat, IMPL-shared-requestOpenAiCompatible, IMPL-shared-requestAnthropic, IMPL-shared-requestGoogle
   :verified_by: TEST-extension-OpenAI_and_Grok_use_compatible_chat-completion_APIs, TEST-extension-Anthropic_sends_its_Messages_API_format_and_displays_returned_text, TEST-extension-Google_Gemini_sends_contents_and_displays_candidate_text

   The API service shall construct and stream provider-specific OpenAI,
   Anthropic, Google, and xAI Grok requests and shall return normalized text
   to the chat module.

.. req:: REQ-L3-CE-SERVICE-002: Local Ollama Requests
   :id: REQ-L3-CE-SERVICE-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-shared-runOllamaChat

   The Ollama service shall send chat requests to the configured local model,
   optionally enable thinking, stream or normalize the response, and surface
   network or provider errors.

.. req:: REQ-L3-CE-SERVICE-003: Browser Prompt Injection
   :id: REQ-L3-CE-SERVICE-003
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-shared-injectPromptOnly

   The tab injector shall place the generated prompt into a supported browser
   AI page without submitting it and shall wait until the target is ready.

Diagnostics Module
------------------

.. req:: REQ-L3-CE-DIAGNOSTICS-001: Extension Diagnostics
   :id: REQ-L3-CE-DIAGNOSTICS-001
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
