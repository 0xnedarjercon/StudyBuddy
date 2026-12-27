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
   :satisfied_by: IMPL-sidepanel-initializeCollapsiblePanels, IMPL-sidepanel-sidepanel-core

   The side panel shall render the settings control, video library, and AI
   source as independent sections or collapsible panels.

.. req:: REQ-L3-SP-LAYOUT-002: Restore Main View
   :id: REQ-L3-SP-LAYOUT-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-initializeCollapsiblePanels

   When settings closes, the side panel shall restore the previous main view.

.. req:: REQ-L3-SP-SETTINGS-VIEW-001: Settings View
   :id: REQ-L3-SP-SETTINGS-VIEW-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-sidepanel-handleSettingsButtonClick, IMPL-sidepanel-handleSettingsCloseButtonClick, IMPL-sidepanel-sidepanel-settings, IMPL-sidepanel-handleAiPreferencesChange, IMPL-sidepanel-handleAiUrlChange, IMPL-sidepanel-handleShowContextChange, IMPL-sidepanel-initializeAiPreferences, IMPL-sidepanel-initializeAiUrl, IMPL-sidepanel-initializeCollapsiblePanels, IMPL-sidepanel-normalizeAiUrl, IMPL-sidepanel-requestAiUrlPermission, IMPL-sidepanel-setShowContext

   The side panel shall replace its main view with a settings view and restore
   the previous main view when settings closes.

Content Script Module
---------------------

.. req:: REQ-L3-YT-CAPTION-CAPTURE-001: Caption Capture
   :id: REQ-L3-YT-CAPTION-CAPTURE-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-content-getCleanContext, IMPL-content-handlePauseAndGetContext, IMPL-content-content, IMPL-sidepanel-bindAiTab, IMPL-sidepanel-bindYouTubeTab, IMPL-sidepanel-connectAiTab, IMPL-sidepanel-createAndBindAiTab, IMPL-sidepanel-isAiWebTab

   While bound to a YouTube video, the content script shall collect caption
   segments.

.. req:: REQ-L3-YT-CAPTION-CAPTURE-002: Context Return
   :id: REQ-L3-YT-CAPTION-CAPTURE-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-content-getCleanContext, IMPL-content-content, IMPL-sidepanel-sidepanel-youtube, IMPL-content-getVideoId, IMPL-content-handlePauseAndGetContext, IMPL-content-handleResumeVideo, IMPL-content-pruneCaptionHistory, IMPL-content-resetIfVideoChanged, IMPL-sidepanel-refreshContextBox, IMPL-sidepanel-sendMessageWithAutoInject

   When the side panel requests context, the content script shall return caption
   text within the configured lookback period.

.. req:: REQ-L3-YT-CAPTION-CONTROL-001: Pause and Resume
   :id: REQ-L3-YT-CAPTION-CONTROL-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-content-handlePauseAndGetContext

   When the side panel requests submission pause control, the content script
   shall pause or resume the bound YouTube player.

.. req:: REQ-L3-YT-CONTEXT-RETENTION-001: Caption Retention
   :id: REQ-L3-YT-CONTEXT-RETENTION-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-content-pruneCaptionHistory, IMPL-content-content, IMPL-content-getVideoId, IMPL-content-handlePauseAndGetContext, IMPL-content-handleResumeVideo, IMPL-content-resetIfVideoChanged

   When a caption entry is older than five minutes, the YouTube content script
   shall discard that entry.

.. req:: REQ-L3-YT-CONTEXT-RETENTION-002: Clear Changed Video Context
   :id: REQ-L3-YT-CONTEXT-RETENTION-002
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-content-resetIfVideoChanged, IMPL-content-content, IMPL-content-handlePauseAndGetContext, IMPL-content-handleResumeVideo

   When the YouTube video ID changes, the content script shall clear stored
   caption state for the previous video.

Side Panel Module
-----------------

.. req:: REQ-L3-SP-CONTEXT-PROMPT-001: Context Prompt Construction
   :id: REQ-L3-SP-CONTEXT-PROMPT-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-getCachedContextIdentity, IMPL-sidepanel-cacheContextIdentity, IMPL-sidepanel-buildContextualAiPrompt, IMPL-sidepanel-sidepanel-chat-submit, IMPL-sidepanel-askQuestion, IMPL-sidepanel-getDescendantPlaylistIds, IMPL-sidepanel-getPlaylistPath, IMPL-sidepanel-handleFollowupKeydown, IMPL-sidepanel-handleQuestionKeydown, IMPL-sidepanel-handleQuickPromptClick, IMPL-sidepanel-loadRecommendations, IMPL-sidepanel-openRecommendedVideo, IMPL-sidepanel-refreshContextBox, IMPL-sidepanel-renderPlaylistBreadcrumb, IMPL-sidepanel-renderPlaylistFolder, IMPL-sidepanel-renderRecommendationVideo, IMPL-sidepanel-renderRecommendations, IMPL-sidepanel-returnToYouTube, IMPL-sidepanel-sendFollowUp, IMPL-sidepanel-sendMessageWithAutoInject, IMPL-sidepanel-waitForTabLoad
   :verified_by: TEST-CE-CHT-002

   When a new conversation starts, the side panel shall construct a prompt
   containing preferences, video metadata, transcript context, and the question.

.. req:: REQ-L3-SP-CONTEXT-PROMPT-002: Follow-up Prompt Construction
   :id: REQ-L3-SP-CONTEXT-PROMPT-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-getCachedContextIdentity, IMPL-sidepanel-cacheContextIdentity, IMPL-sidepanel-buildContextualAiPrompt

   When a follow-up conversation starts, the side panel shall omit context that
   has not changed.

.. req:: REQ-L3-SP-QUESTION-VALIDATION-001: Validate Question
   :id: REQ-L3-SP-QUESTION-VALIDATION-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-askQuestion, IMPL-sidepanel-sidepanel-core, IMPL-sidepanel-sidepanel, IMPL-sidepanel-sidepanel-chat-submit, IMPL-shared-injectPromptOnly, IMPL-sidepanel-handleFollowupKeydown, IMPL-sidepanel-handleQuestionKeydown, IMPL-sidepanel-handleQuickPromptClick, IMPL-sidepanel-refreshContextBox, IMPL-sidepanel-returnToYouTube, IMPL-sidepanel-sendFollowUp, IMPL-sidepanel-sendMessageWithAutoInject

   The side panel shall reject an empty question and focus the question input
   when submission is attempted without question text.

.. req:: REQ-L3-SP-PAUSE-SUBMISSION-001: Pause Before Submission
   :id: REQ-L3-SP-PAUSE-SUBMISSION-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-askQuestion, IMPL-sidepanel-sidepanel-chat-submit, IMPL-sidepanel-handleFollowupKeydown, IMPL-sidepanel-handleQuestionKeydown, IMPL-sidepanel-handleQuickPromptClick, IMPL-sidepanel-refreshContextBox, IMPL-sidepanel-returnToYouTube, IMPL-sidepanel-sendFollowUp, IMPL-sidepanel-sendMessageWithAutoInject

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
   :satisfied_by: IMPL-sidepanel-handleQuestionKeydown, IMPL-sidepanel-handleFollowupKeydown, IMPL-sidepanel-returnToYouTube

   When Enter is pressed with the question or follow-up prompt focused, the side
   panel shall submit that prompt.

.. req:: REQ-L3-SP-ENTER-SUBMISSION-002: Shift-Enter Newline
   :id: REQ-L3-SP-ENTER-SUBMISSION-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-handleQuestionKeydown

   When Shift+Enter is pressed in the multiline question prompt, the side panel
   shall insert a newline instead of submitting.

.. req:: REQ-L3-SP-QUICK-PROMPT-001: Quick Prompt Submission
   :id: REQ-L3-SP-QUICK-PROMPT-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-handleQuickPromptClick, IMPL-sidepanel-sidepanel-chat-submit, IMPL-sidepanel-handleFollowupKeydown, IMPL-sidepanel-handleQuestionKeydown, IMPL-sidepanel-returnToYouTube

   The side panel shall contain four quick-prompt controls that submit their
   configured prompt text.

.. req:: REQ-L3-SP-CHAT-RENDERING-001: Chat Rendering
   :id: REQ-L3-SP-CHAT-RENDERING-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-appendUserBubble, IMPL-sidepanel-updateOrCreateAiBubble, IMPL-sidepanel-clearChatThread, IMPL-sidepanel-handleAiResultMessage, IMPL-sidepanel-sidepanel-chat-submit, IMPL-sidepanel-sidepanel-chat, IMPL-shared-requestAnthropic, IMPL-shared-requestGoogle, IMPL-shared-requestOpenAiCompatible, IMPL-shared-runApiChat, IMPL-shared-runOllamaChat, IMPL-sidepanel-handleFollowupKeydown, IMPL-sidepanel-handleQuestionKeydown, IMPL-sidepanel-handleQuickPromptClick, IMPL-sidepanel-refreshContextBox, IMPL-sidepanel-returnToYouTube, IMPL-sidepanel-sendFollowUp, IMPL-sidepanel-sendMessageWithAutoInject

   The side panel chat module shall render user messages and streamed AI
   messages.

.. req:: REQ-L3-SP-CHAT-RENDERING-002: Clear Chat on Context Change
   :id: REQ-L3-SP-CHAT-RENDERING-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-clearChatThread

   When the bound video or AI context changes, the side panel shall clear the
   existing chat thread.

.. req:: REQ-L3-SP-CHAT-RENDERING-003: Final Provider Response
   :id: REQ-L3-SP-CHAT-RENDERING-003
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-handleAiResultMessage, IMPL-sidepanel-sidepanel-runtime, IMPL-sidepanel-sidepanel-chat, IMPL-shared-api-service, IMPL-shared-requestAnthropic, IMPL-shared-requestGoogle, IMPL-shared-requestOpenAiCompatible, IMPL-shared-runApiChat, IMPL-shared-runOllamaChat, IMPL-sidepanel-handleSidepanelRuntimeMessage, IMPL-sidepanel-updateOrCreateAiBubble

   When the provider sends a final response, the side panel shall display that
   response in the chat thread.

.. req:: REQ-L3-SP-LOOKBACK-PERSISTENCE-001: Lookback Persistence
   :id: REQ-L3-SP-LOOKBACK-PERSISTENCE-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-sidepanel-initializeLookbackSetting, IMPL-sidepanel-updateLookbackSetting, IMPL-sidepanel-sidepanel-youtube, IMPL-sidepanel-refreshContextBox, IMPL-sidepanel-sendMessageWithAutoInject

   The side panel shall persist the transcript lookback setting.

.. req:: REQ-L3-SP-AI-PREFERENCE-PERSISTENCE-001: AI Preference Persistence
   :id: REQ-L3-SP-AI-PREFERENCE-PERSISTENCE-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-sidepanel-initializeAiPreferences, IMPL-sidepanel-handleAiPreferencesChange, IMPL-sidepanel-sidepanel-chat-submit, IMPL-sidepanel-askQuestion, IMPL-sidepanel-handleAiUrlChange, IMPL-sidepanel-handleFollowupKeydown, IMPL-sidepanel-handleQuestionKeydown, IMPL-sidepanel-handleQuickPromptClick, IMPL-sidepanel-initializeAiUrl, IMPL-sidepanel-initializeCollapsiblePanels, IMPL-sidepanel-normalizeAiUrl, IMPL-sidepanel-requestAiUrlPermission, IMPL-sidepanel-returnToYouTube, IMPL-sidepanel-sendFollowUp

   The side panel shall persist AI preferences in extension storage.

.. req:: REQ-L3-SP-AI-URL-PERSISTENCE-001: Preferred AI URL Persistence
   :id: REQ-L3-SP-AI-URL-PERSISTENCE-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-sidepanel-initializeAiUrl, IMPL-sidepanel-handleAiUrlChange, IMPL-sidepanel-normalizeAiUrl, IMPL-sidepanel-initializeCollapsiblePanels, IMPL-sidepanel-requestAiUrlPermission

   The side panel shall persist and validate the preferred AI URL.

.. req:: REQ-L3-SP-CONTEXT-VISIBILITY-001: Context Visibility
   :id: REQ-L3-SP-CONTEXT-VISIBILITY-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-sidepanel-setShowContext, IMPL-sidepanel-handleShowContextChange, IMPL-sidepanel-handleAiPreferencesChange, IMPL-sidepanel-handleAiUrlChange, IMPL-sidepanel-initializeAiPreferences, IMPL-sidepanel-initializeAiUrl, IMPL-sidepanel-initializeCollapsiblePanels, IMPL-sidepanel-normalizeAiUrl, IMPL-sidepanel-requestAiUrlPermission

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

   When voice input is activated, the side panel shall capture speech using
   browser speech recognition.

.. req:: REQ-L3-SP-VOICE-INPUT-002: Voice Input Targets
   :id: REQ-L3-SP-VOICE-INPUT-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-startVoiceInput, IMPL-sidepanel-stopVoiceInput, IMPL-sidepanel-appendVoiceTranscript, IMPL-sidepanel-getSpeechRecognitionConstructor, IMPL-sidepanel-handleVoiceInputClick, IMPL-sidepanel-setVoiceInputRecording, IMPL-sidepanel-speechRecognitionErrorMessage

   The side panel shall support voice input for both the initial question and
   follow-up prompt fields.

.. req:: REQ-L3-SP-VOICE-INPUT-003: Voice Input Errors
   :id: REQ-L3-SP-VOICE-INPUT-003
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-speechRecognitionErrorMessage

   When voice recognition fails or is unsupported, the side panel shall expose
   a visible error state.

.. req:: REQ-L3-SP-CATALOG-INITIALIZATION-001: Catalog Initialization
   :id: REQ-L3-SP-CATALOG-INITIALIZATION-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-normalizeRecommendationCatalog, IMPL-sidepanel-loadRecommendations, IMPL-sidepanel-sidepanel, IMPL-sidepanel-applyRecommendationUpdates, IMPL-sidepanel-cacheContextIdentity, IMPL-sidepanel-getCachedContextIdentity, IMPL-sidepanel-getDescendantPlaylistIds, IMPL-sidepanel-getPlaylistPath, IMPL-sidepanel-mergeRecommendationCatalogs, IMPL-sidepanel-openRecommendedVideo, IMPL-sidepanel-renderPlaylistBreadcrumb, IMPL-sidepanel-renderPlaylistFolder, IMPL-sidepanel-renderRecommendationVideo, IMPL-sidepanel-renderRecommendations, IMPL-sidepanel-waitForTabLoad

   When the side panel initializes, the recommendation module shall load the
   built-in and locally stored catalogs.

.. req:: REQ-L3-SP-CATALOG-INITIALIZATION-002: Catalog Update Request
   :id: REQ-L3-SP-CATALOG-INITIALIZATION-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-loadRecommendations, IMPL-sidepanel-openRecommendedVideo, IMPL-sidepanel-waitForTabLoad

   When the side panel initializes, the recommendation module shall request
   catalog updates from the backend.

.. req:: REQ-L3-SP-CATALOG-DELTA-MERGE-001: Catalog Delta Merge
   :id: REQ-L3-SP-CATALOG-DELTA-MERGE-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-mergeRecommendationCatalogs, IMPL-sidepanel-applyRecommendationUpdates, IMPL-sidepanel-cacheContextIdentity, IMPL-sidepanel-getCachedContextIdentity, IMPL-sidepanel-getDescendantPlaylistIds, IMPL-sidepanel-getPlaylistPath, IMPL-sidepanel-renderPlaylistBreadcrumb, IMPL-sidepanel-renderPlaylistFolder, IMPL-sidepanel-renderRecommendationVideo, IMPL-sidepanel-renderRecommendations

   When the backend returns a full catalog, the recommendation module shall
   replace the local displayed catalog with that catalog.

.. req:: REQ-L3-SP-CATALOG-DELTA-MERGE-002: Catalog Delta Items
   :id: REQ-L3-SP-CATALOG-DELTA-MERGE-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-mergeRecommendationCatalogs, IMPL-sidepanel-applyRecommendationUpdates

   When the backend returns catalog updates, the recommendation module shall
   apply playlist and video upserts and deletions.

.. req:: REQ-L3-SP-CATALOG-HIERARCHY-001: Catalog Hierarchy Rendering
   :id: REQ-L3-SP-CATALOG-HIERARCHY-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-getPlaylistPath, IMPL-sidepanel-getDescendantPlaylistIds, IMPL-sidepanel-renderPlaylistBreadcrumb, IMPL-sidepanel-renderPlaylistFolder, IMPL-sidepanel-renderRecommendationVideo, IMPL-sidepanel-bindAiTab, IMPL-sidepanel-bindYouTubeTab, IMPL-sidepanel-connectAiTab, IMPL-sidepanel-createAndBindAiTab, IMPL-sidepanel-handleAiModeChange, IMPL-sidepanel-handleApiKeyInput, IMPL-sidepanel-handleApiModelInput, IMPL-sidepanel-handleOllamaModelChange, IMPL-sidepanel-handleShowApiKeyToggle, IMPL-sidepanel-isAiWebTab, IMPL-sidepanel-openRecommendedVideo, IMPL-sidepanel-refreshContextBox, IMPL-sidepanel-renderRecommendations, IMPL-sidepanel-sendMessageWithAutoInject, IMPL-sidepanel-waitForTabLoad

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

   When response submission is consented, the side panel shall submit the
   question, video timestamp, and AI response to the backend.

Background Module
-----------------

.. req:: REQ-L3-BG-RUNTIME-DISPATCH-001: Runtime Dispatch
   :id: REQ-L3-BG-RUNTIME-DISPATCH-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-background-dispatchAiPrompt, IMPL-background-handleRuntimeMessage, IMPL-background-background, IMPL-sidepanel-sidepanel-chat-submit, IMPL-sidepanel-sidepanel-chat, IMPL-shared-api-service, IMPL-sidepanel-appendUserBubble, IMPL-sidepanel-askQuestion, IMPL-sidepanel-bindAiTab, IMPL-sidepanel-bindYouTubeTab, IMPL-sidepanel-clearChatThread, IMPL-sidepanel-connectAiTab, IMPL-sidepanel-createAndBindAiTab, IMPL-sidepanel-handleAiModeChange, IMPL-sidepanel-handleApiKeyInput, IMPL-sidepanel-handleApiModelInput, IMPL-sidepanel-handleFollowupKeydown, IMPL-sidepanel-handleOllamaModelChange, IMPL-sidepanel-handleQuestionKeydown, IMPL-sidepanel-handleQuickPromptClick, IMPL-sidepanel-handleShowApiKeyToggle, IMPL-sidepanel-handleSidepanelRuntimeMessage, IMPL-sidepanel-isAiWebTab, IMPL-sidepanel-refreshContextBox, IMPL-sidepanel-returnToYouTube, IMPL-sidepanel-sendFollowUp, IMPL-sidepanel-sendMessageWithAutoInject, IMPL-sidepanel-updateOrCreateAiBubble

   When the side panel sends an API or Ollama request, the service worker shall
   dispatch that request to the matching AI service.

.. req:: REQ-L3-BG-RUNTIME-DISPATCH-002: Browser Tab Dispatch
   :id: REQ-L3-BG-RUNTIME-DISPATCH-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-background-dispatchAiPrompt, IMPL-background-handleRuntimeMessage

   When the side panel sends a browser-tab request, the service worker shall
   dispatch it to the bound browser tab.

.. req:: REQ-L3-BG-RUNTIME-DISPATCH-003: AI Result Return
   :id: REQ-L3-BG-RUNTIME-DISPATCH-003
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-background-handleRuntimeMessage

   When an AI service or tab injector produces a result, the service worker
   shall return that result through the extension runtime message channel.

.. req:: REQ-L3-BG-TAB-CONTROL-001: Bound Tab Control
   :id: REQ-L3-BG-TAB-CONTROL-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-background-sendToBoundBrowserTab, IMPL-background-switchBackToYouTubeTab

   When prompt injection is requested, the service worker shall activate the
   bound AI tab.

.. req:: REQ-L3-BG-TAB-CONTROL-002: Restore YouTube Tab
   :id: REQ-L3-BG-TAB-CONTROL-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-background-switchBackToYouTubeTab, IMPL-background-background, IMPL-background-dispatchAiPrompt, IMPL-background-handleRuntimeMessage, IMPL-content-handleResumeVideo, IMPL-sidepanel-handleSidepanelRuntimeMessage, IMPL-sidepanel-refreshContextBox, IMPL-sidepanel-returnToYouTube, IMPL-sidepanel-sendMessageWithAutoInject

   When return-to-video is requested, the service worker shall activate the
   bound YouTube tab.

AI Source Module
----------------

.. req:: REQ-L3-AI-SOURCE-CONFIG-001: Provider and Mode Configuration
   :id: REQ-L3-AI-SOURCE-CONFIG-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-updateModeUI, IMPL-sidepanel-handleAiModeChange, IMPL-sidepanel-bindAiTab, IMPL-sidepanel-isAiWebTab, IMPL-sidepanel-connectAiTab, IMPL-sidepanel-createAndBindAiTab, IMPL-sidepanel-requestAiUrlPermission, IMPL-sidepanel-getApiProviderSettings, IMPL-sidepanel-updateApiProviderUI, IMPL-sidepanel-sidepanel, IMPL-sidepanel-sidepanel-ai-source, IMPL-sidepanel-bindYouTubeTab, IMPL-sidepanel-handleApiKeyInput, IMPL-sidepanel-handleApiModelInput, IMPL-sidepanel-handleOllamaModelChange, IMPL-sidepanel-handleShowApiKeyToggle

   When the user selects an AI mode, the AI source module shall configure the
   corresponding local, browser, or API-key behavior.

.. req:: REQ-L3-AI-SOURCE-CONFIG-002: Persist AI Settings
   :id: REQ-L3-AI-SOURCE-CONFIG-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-getApiProviderSettings, IMPL-sidepanel-updateApiProviderUI, IMPL-sidepanel-sidepanel, IMPL-sidepanel-sidepanel-ai-source, IMPL-sidepanel-bindAiTab, IMPL-sidepanel-bindYouTubeTab, IMPL-sidepanel-connectAiTab, IMPL-sidepanel-createAndBindAiTab, IMPL-sidepanel-getAiSourceIdentity, IMPL-sidepanel-handleApiKeyInput, IMPL-sidepanel-handleApiModelInput, IMPL-sidepanel-handleOllamaModelChange, IMPL-sidepanel-handleShowApiKeyToggle, IMPL-sidepanel-isAiWebTab, IMPL-sidepanel-refreshAiIndicator, IMPL-sidepanel-setAiIndicator

   When provider, model, or API settings change, the AI source module shall
   persist them in extension storage.

.. req:: REQ-L3-AI-SOURCE-CONFIG-003: Connect Supported AI Tab
   :id: REQ-L3-AI-SOURCE-CONFIG-003
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-bindAiTab, IMPL-sidepanel-isAiWebTab, IMPL-sidepanel-connectAiTab, IMPL-sidepanel-sidepanel, IMPL-sidepanel-sidepanel-ai-source, IMPL-sidepanel-createAndBindAiTab, IMPL-sidepanel-initializeCollapsiblePanels, IMPL-sidepanel-requestAiUrlPermission

   When a supported browser AI tab is available, the AI source module shall
   validate and bind that tab.

.. req:: REQ-L3-AI-SOURCE-CONFIG-004: Open Configured AI URL
   :id: REQ-L3-AI-SOURCE-CONFIG-004
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-requestAiUrlPermission, IMPL-sidepanel-createAndBindAiTab, IMPL-sidepanel-sidepanel-chat-submit, IMPL-sidepanel-askQuestion, IMPL-sidepanel-bindAiTab, IMPL-sidepanel-connectAiTab, IMPL-sidepanel-handleFollowupKeydown, IMPL-sidepanel-handleQuestionKeydown, IMPL-sidepanel-handleQuickPromptClick, IMPL-sidepanel-initializeCollapsiblePanels, IMPL-sidepanel-openRecommendedVideo, IMPL-sidepanel-returnToYouTube, IMPL-sidepanel-sendFollowUp, IMPL-sidepanel-waitForTabLoad

   When no supported AI tab is available, the AI source module shall open the
   configured HTTPS or loopback URL.

.. req:: REQ-L3-AI-SOURCE-STATUS-001: Source Status
   :id: REQ-L3-AI-SOURCE-STATUS-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-getAiSourceIdentity, IMPL-sidepanel-setAiIndicator, IMPL-sidepanel-refreshAiIndicator, IMPL-sidepanel-handleAiStatusMessage, IMPL-sidepanel-sidepanel-runtime, IMPL-sidepanel-sidepanel-core, IMPL-sidepanel-sidepanel-youtube, IMPL-sidepanel-handleAiResultMessage, IMPL-sidepanel-handleSidepanelRuntimeMessage, IMPL-sidepanel-initializeLookbackSetting, IMPL-sidepanel-refreshContextBox, IMPL-sidepanel-sendMessageWithAutoInject, IMPL-sidepanel-setYtIndicator, IMPL-sidepanel-updateLookbackSetting

   When no AI source is available, the AI source module shall expose the
   disconnected status.

.. req:: REQ-L3-AI-SOURCE-STATUS-002: Connected Without Conversation
   :id: REQ-L3-AI-SOURCE-STATUS-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-getAiSourceIdentity, IMPL-sidepanel-refreshAiIndicator

   When an AI source is available without a conversation, the AI source module
   shall expose the connected-without-conversation status.

.. req:: REQ-L3-AI-SOURCE-STATUS-003: Connected With Conversation
   :id: REQ-L3-AI-SOURCE-STATUS-003
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-sidepanel-getAiSourceIdentity, IMPL-sidepanel-refreshAiIndicator

   When an AI source is available with a conversation, the AI source module
   shall expose the connected-with-conversation status.

Shared AI Service Modules
-------------------------

.. req:: REQ-L3-AI-API-PROVIDERS-001: API Provider Requests
   :id: REQ-L3-AI-API-PROVIDERS-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-shared-runApiChat, IMPL-shared-requestOpenAiCompatible, IMPL-shared-requestAnthropic, IMPL-shared-requestGoogle
   :verified_by: TEST-extension-OpenAI_and_Grok_use_compatible_chat-completion_APIs, TEST-extension-Anthropic_sends_its_Messages_API_format_and_displays_returned_text, TEST-extension-Google_Gemini_sends_contents_and_displays_candidate_text

   The API service shall construct and stream OpenAI-compatible requests.

.. req:: REQ-L3-AI-API-PROVIDERS-002: Anthropic Requests
   :id: REQ-L3-AI-API-PROVIDERS-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-shared-requestAnthropic

   The API service shall construct and stream Anthropic Messages API requests.

.. req:: REQ-L3-AI-API-PROVIDERS-003: Google Requests
   :id: REQ-L3-AI-API-PROVIDERS-003
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-shared-requestGoogle

   The API service shall construct and stream Google Gemini requests.

.. req:: REQ-L3-AI-API-PROVIDERS-004: Normalize Provider Response
   :id: REQ-L3-AI-API-PROVIDERS-004
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-shared-runApiChat

   The API service shall return normalized response text to the side-panel chat
   module.

.. req:: REQ-L3-AI-OLLAMA-001: Local Ollama Requests
   :id: REQ-L3-AI-OLLAMA-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-shared-runOllamaChat

   The Ollama service shall send chat requests to the configured local model.

.. req:: REQ-L3-AI-OLLAMA-002: Ollama Thinking and Streaming
   :id: REQ-L3-AI-OLLAMA-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-shared-runOllamaChat

   The Ollama service shall stream responses and support the configured thinking
   option.

.. req:: REQ-L3-AI-OLLAMA-003: Ollama Errors
   :id: REQ-L3-AI-OLLAMA-003
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-shared-runOllamaChat

   When Ollama networking or provider processing fails, the Ollama service shall
   return an actionable error to the chat module.

.. req:: REQ-L3-AI-BROWSER-INJECTION-001: Browser Prompt Injection
   :id: REQ-L3-AI-BROWSER-INJECTION-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-shared-injectPromptOnly, IMPL-background-background, IMPL-background-dispatchAiPrompt, IMPL-background-handleRuntimeMessage, IMPL-background-sendToBoundBrowserTab, IMPL-background-switchBackToYouTubeTab

   When a supported browser AI page is ready, the tab injector shall place the
   generated prompt into its prompt editor.

.. req:: REQ-L3-AI-BROWSER-INJECTION-002: Paste Without Submit
   :id: REQ-L3-AI-BROWSER-INJECTION-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-shared-injectPromptOnly

   The tab injector shall not submit or activate the prompt after inserting it.

.. req:: REQ-L3-AI-BROWSER-INJECTION-003: Wait for Target
   :id: REQ-L3-AI-BROWSER-INJECTION-003
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-shared-injectPromptOnly

   When the target prompt editor is not yet ready, the tab injector shall wait
   until it becomes ready or the injection attempt fails.

Diagnostics Module
------------------

.. req:: REQ-L3-SP-DIAGNOSTICS-001: Extension Diagnostics
   :id: REQ-L3-SP-DIAGNOSTICS-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-shared-remoteLog, IMPL-sidepanel-refreshContextBox

   When non-production diagnostics are enabled, the extension shall send
   diagnostic events to the backend.

.. req:: REQ-L3-SP-DIAGNOSTICS-002: Disable Production Diagnostics
   :id: REQ-L3-SP-DIAGNOSTICS-002
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-shared-remoteLog

   When the extension runs in production, it shall not send diagnostic events.

.. req:: REQ-L3-SP-DIAGNOSTICS-003: Redact Diagnostics
   :id: REQ-L3-SP-DIAGNOSTICS-003
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-shared-remoteLog

   The extension shall exclude API secrets, request bodies, and response bodies
   from diagnostic events.

Project Documentation Module
----------------------------

.. req:: REQ-L3-DOC-BUILD-001: Documentation Build
   :id: REQ-L3-DOC-BUILD-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-build_docs-main

   The documentation build script shall invoke Sphinx with the selected builder,
   configuration, and output directory.

Gap Summary
-----------

The current L3 decomposition identifies three open implementation gaps:

* Watch Later toggle, persistence, and section behavior (REQ-L2-CE-LIB-006,
  REQ-L2-CE-LIB-006A, REQ-L2-CE-LIB-006B, and REQ-L2-CE-LIB-007).
* Gemini initial and follow-up prompt formatting (REQ-L2-CE-CHT-005 and
  REQ-L2-CE-CHT-005A).
* Privacy-consented AI response submission (REQ-L2-CE-CHT-009).

Verification coverage remains open for each new L1/L2/L3 requirement.
