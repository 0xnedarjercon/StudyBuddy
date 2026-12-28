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
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-settings.js/initializeCollapsiblePanels, IMPL-extension/sidepanel/sidepanel-core.js

   The side panel shall render the settings control, video library, and AI
   source as independent sections or collapsible panels.

.. req:: REQ-L3-SP-LAYOUT-002: Restore Main View
   :id: REQ-L3-SP-LAYOUT-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-settings.js/initializeCollapsiblePanels

   When settings closes, the side panel shall restore the previous main view.

.. req:: REQ-L3-SP-SETTINGS-VIEW-001: Settings View
   :id: REQ-L3-SP-SETTINGS-VIEW-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-settings.js/handleSettingsButtonClick, IMPL-extension/sidepanel/sidepanel-settings.js/handleSettingsCloseButtonClick, IMPL-extension/sidepanel/sidepanel-settings.js, IMPL-extension/sidepanel/sidepanel-settings.js/handleAiPreferencesChange, IMPL-extension/sidepanel/sidepanel-settings.js/handleAiUrlChange, IMPL-extension/sidepanel/sidepanel-settings.js/handleShowContextChange, IMPL-extension/sidepanel/sidepanel-settings.js/initializeAiPreferences, IMPL-extension/sidepanel/sidepanel-settings.js/initializeAiUrl, IMPL-extension/sidepanel/sidepanel-settings.js/initializeCollapsiblePanels, IMPL-extension/sidepanel/sidepanel-settings.js/normalizeAiUrl, IMPL-extension/sidepanel/sidepanel-settings.js/requestAiUrlPermission, IMPL-extension/sidepanel/sidepanel-settings.js/setShowContext

   The side panel shall replace its main view with a settings view and restore
   the previous main view when settings closes.

Content Script Module
---------------------

.. req:: REQ-L3-YT-CAPTION-CAPTURE-001: Caption Capture
   :id: REQ-L3-YT-CAPTION-CAPTURE-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/content/content.js/getCleanContext, IMPL-extension/content/content.js/handlePauseAndGetContext, IMPL-extension/content/content.js, IMPL-extension/sidepanel/sidepanel.js/bindAiTab, IMPL-extension/sidepanel/sidepanel.js/bindYouTubeTab, IMPL-extension/sidepanel/sidepanel.js/connectAiTab, IMPL-extension/sidepanel/sidepanel.js/createAndBindAiTab, IMPL-extension/sidepanel/sidepanel.js/isAiWebTab

   While bound to a YouTube video, the content script shall collect caption
   segments.

.. req:: REQ-L3-YT-CAPTION-CAPTURE-002: Context Return
   :id: REQ-L3-YT-CAPTION-CAPTURE-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/content/content.js/getCleanContext, IMPL-extension/content/content.js, IMPL-extension/sidepanel/sidepanel-youtube.js, IMPL-extension/content/content.js/getVideoId, IMPL-extension/content/content.js/handlePauseAndGetContext, IMPL-extension/content/content.js/handleResumeVideo, IMPL-extension/content/content.js/pruneCaptionHistory, IMPL-extension/content/content.js/resetIfVideoChanged, IMPL-extension/sidepanel/sidepanel-youtube.js/refreshContextBox, IMPL-extension/sidepanel/sidepanel-youtube.js/sendMessageWithAutoInject

   When the side panel requests context, the content script shall return caption
   text within the configured lookback period.

.. req:: REQ-L3-YT-CAPTION-CONTROL-001: Pause and Resume
   :id: REQ-L3-YT-CAPTION-CONTROL-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/content/content.js/handlePauseAndGetContext

   When the side panel requests submission pause control, the content script
   shall pause or resume the bound YouTube player.

.. req:: REQ-L3-YT-CONTEXT-RETENTION-001: Caption Retention
   :id: REQ-L3-YT-CONTEXT-RETENTION-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-extension/content/content.js/pruneCaptionHistory, IMPL-extension/content/content.js, IMPL-extension/content/content.js/getVideoId, IMPL-extension/content/content.js/handlePauseAndGetContext, IMPL-extension/content/content.js/handleResumeVideo, IMPL-extension/content/content.js/resetIfVideoChanged

   When a caption entry is older than five minutes, the YouTube content script
   shall discard that entry.

.. req:: REQ-L3-YT-CONTEXT-RETENTION-002: Clear Changed Video Context
   :id: REQ-L3-YT-CONTEXT-RETENTION-002
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-extension/content/content.js/resetIfVideoChanged, IMPL-extension/content/content.js, IMPL-extension/content/content.js/handlePauseAndGetContext, IMPL-extension/content/content.js/handleResumeVideo

   When the YouTube video ID changes, the content script shall clear stored
   caption state for the previous video.

Side Panel Module
-----------------

.. req:: REQ-L3-SP-CONTEXT-PROMPT-001: Context Prompt Construction
   :id: REQ-L3-SP-CONTEXT-PROMPT-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-recommendations.js/getCachedContextIdentity, IMPL-extension/sidepanel/sidepanel-recommendations.js/cacheContextIdentity, IMPL-extension/sidepanel/sidepanel-prompt.js/buildContextualAiPrompt, IMPL-extension/sidepanel/sidepanel-chat-submit.js, IMPL-extension/sidepanel/sidepanel-chat-submit.js/askQuestion, IMPL-extension/sidepanel/sidepanel-recommendations.js/getDescendantPlaylistIds, IMPL-extension/sidepanel/sidepanel-recommendations.js/getPlaylistPath, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleFollowupKeydown, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleQuestionKeydown, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleQuickPromptClick, IMPL-extension/sidepanel/sidepanel-prompt.js/loadRecommendations, IMPL-extension/sidepanel/sidepanel-prompt.js/openRecommendedVideo, IMPL-extension/sidepanel/sidepanel-youtube.js/refreshContextBox, IMPL-extension/sidepanel/sidepanel-recommendations.js/renderPlaylistBreadcrumb, IMPL-extension/sidepanel/sidepanel-recommendations.js/renderPlaylistFolder, IMPL-extension/sidepanel/sidepanel-recommendations.js/renderRecommendationVideo, IMPL-extension/sidepanel/sidepanel-recommendations.js/renderRecommendations, IMPL-extension/sidepanel/sidepanel-chat-submit.js/returnToYouTube, IMPL-extension/sidepanel/sidepanel-chat-submit.js/sendFollowUp, IMPL-extension/sidepanel/sidepanel-youtube.js/sendMessageWithAutoInject, IMPL-extension/sidepanel/sidepanel-prompt.js/waitForTabLoad
   :verified_by: TEST-CE-CHT-002

   When a new conversation starts, the side panel shall construct a prompt
   containing preferences, video metadata, transcript context, and the question.

.. req:: REQ-L3-SP-CONTEXT-PROMPT-002: Follow-up Prompt Construction
   :id: REQ-L3-SP-CONTEXT-PROMPT-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-recommendations.js/getCachedContextIdentity, IMPL-extension/sidepanel/sidepanel-recommendations.js/cacheContextIdentity, IMPL-extension/sidepanel/sidepanel-prompt.js/buildContextualAiPrompt

   When a follow-up conversation starts, the side panel shall omit context that
   has not changed.

.. req:: REQ-L3-SP-QUESTION-VALIDATION-001: Validate Question
   :id: REQ-L3-SP-QUESTION-VALIDATION-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-chat-submit.js/askQuestion, IMPL-extension/sidepanel/sidepanel-core.js, IMPL-extension/sidepanel/sidepanel.js, IMPL-extension/sidepanel/sidepanel-chat-submit.js, IMPL-extension/shared/tab-injector.js/injectPromptOnly, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleFollowupKeydown, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleQuestionKeydown, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleQuickPromptClick, IMPL-extension/sidepanel/sidepanel-youtube.js/refreshContextBox, IMPL-extension/sidepanel/sidepanel-chat-submit.js/returnToYouTube, IMPL-extension/sidepanel/sidepanel-chat-submit.js/sendFollowUp, IMPL-extension/sidepanel/sidepanel-youtube.js/sendMessageWithAutoInject

   The side panel shall reject an empty question and focus the question input
   when submission is attempted without question text.

.. req:: REQ-L3-SP-PAUSE-SUBMISSION-001: Pause Before Submission
   :id: REQ-L3-SP-PAUSE-SUBMISSION-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-chat-submit.js/askQuestion, IMPL-extension/sidepanel/sidepanel-chat-submit.js, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleFollowupKeydown, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleQuestionKeydown, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleQuickPromptClick, IMPL-extension/sidepanel/sidepanel-youtube.js/refreshContextBox, IMPL-extension/sidepanel/sidepanel-chat-submit.js/returnToYouTube, IMPL-extension/sidepanel/sidepanel-chat-submit.js/sendFollowUp, IMPL-extension/sidepanel/sidepanel-youtube.js/sendMessageWithAutoInject

   The side panel shall pause the bound YouTube tab when a non-empty question
   is submitted.

.. req:: REQ-L3-SP-FOLLOW-UP-SUBMISSION-001: Submit Follow-up
   :id: REQ-L3-SP-FOLLOW-UP-SUBMISSION-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-chat-submit.js/sendFollowUp

   The side panel shall submit a non-empty follow-up prompt to the active AI
   conversation.

.. req:: REQ-L3-SP-ENTER-SUBMISSION-001: Enter Submission
   :id: REQ-L3-SP-ENTER-SUBMISSION-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleQuestionKeydown, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleFollowupKeydown, IMPL-extension/sidepanel/sidepanel-chat-submit.js/returnToYouTube

   When Enter is pressed with the question or follow-up prompt focused, the side
   panel shall submit that prompt.

.. req:: REQ-L3-SP-ENTER-SUBMISSION-002: Shift-Enter Newline
   :id: REQ-L3-SP-ENTER-SUBMISSION-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleQuestionKeydown

   When Shift+Enter is pressed in the multiline question prompt, the side panel
   shall insert a newline instead of submitting.

.. req:: REQ-L3-SP-QUICK-PROMPT-001: Quick Prompt Submission
   :id: REQ-L3-SP-QUICK-PROMPT-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleQuickPromptClick, IMPL-extension/sidepanel/sidepanel-chat-submit.js, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleFollowupKeydown, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleQuestionKeydown, IMPL-extension/sidepanel/sidepanel-chat-submit.js/returnToYouTube

   The side panel shall contain four quick-prompt controls that submit their
   configured prompt text.

.. req:: REQ-L3-SP-CHAT-RENDERING-001: Chat Rendering
   :id: REQ-L3-SP-CHAT-RENDERING-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-chat.js/appendUserBubble, IMPL-extension/sidepanel/sidepanel-chat.js/updateOrCreateAiBubble, IMPL-extension/sidepanel/sidepanel-chat.js/clearChatThread, IMPL-extension/sidepanel/sidepanel-runtime.js/handleAiResultMessage, IMPL-extension/sidepanel/sidepanel-chat-submit.js, IMPL-extension/sidepanel/sidepanel-chat.js, IMPL-extension/shared/api-service.js/requestAnthropic, IMPL-extension/shared/api-service.js/requestGoogle, IMPL-extension/shared/api-service.js/requestOpenAiCompatible, IMPL-extension/shared/api-service.js/runApiChat, IMPL-extension/shared/ollama-service.js/runOllamaChat, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleFollowupKeydown, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleQuestionKeydown, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleQuickPromptClick, IMPL-extension/sidepanel/sidepanel-youtube.js/refreshContextBox, IMPL-extension/sidepanel/sidepanel-chat-submit.js/returnToYouTube, IMPL-extension/sidepanel/sidepanel-chat-submit.js/sendFollowUp, IMPL-extension/sidepanel/sidepanel-youtube.js/sendMessageWithAutoInject

   The side panel chat module shall render user messages and streamed AI
   messages.

.. req:: REQ-L3-SP-CHAT-RENDERING-002: Clear Chat on Context Change
   :id: REQ-L3-SP-CHAT-RENDERING-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-chat.js/clearChatThread

   When the bound video or AI context changes, the side panel shall clear the
   existing chat thread.

.. req:: REQ-L3-SP-CHAT-RENDERING-003: Final Provider Response
   :id: REQ-L3-SP-CHAT-RENDERING-003
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-runtime.js/handleAiResultMessage, IMPL-extension/sidepanel/sidepanel-runtime.js, IMPL-extension/sidepanel/sidepanel-chat.js, IMPL-extension/shared/api-service.js, IMPL-extension/shared/api-service.js/requestAnthropic, IMPL-extension/shared/api-service.js/requestGoogle, IMPL-extension/shared/api-service.js/requestOpenAiCompatible, IMPL-extension/shared/api-service.js/runApiChat, IMPL-extension/shared/ollama-service.js/runOllamaChat, IMPL-extension/sidepanel/sidepanel-runtime.js/handleSidepanelRuntimeMessage, IMPL-extension/sidepanel/sidepanel-chat.js/updateOrCreateAiBubble

   When the provider sends a final response, the side panel shall display that
   response in the chat thread.

.. req:: REQ-L3-SP-LOOKBACK-PERSISTENCE-001: Lookback Persistence
   :id: REQ-L3-SP-LOOKBACK-PERSISTENCE-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-youtube.js/initializeLookbackSetting, IMPL-extension/sidepanel/sidepanel-youtube.js/updateLookbackSetting, IMPL-extension/sidepanel/sidepanel-youtube.js, IMPL-extension/sidepanel/sidepanel-youtube.js/refreshContextBox, IMPL-extension/sidepanel/sidepanel-youtube.js/sendMessageWithAutoInject

   The side panel shall persist the transcript lookback setting.

.. req:: REQ-L3-SP-AI-PREFERENCE-PERSISTENCE-001: AI Preference Persistence
   :id: REQ-L3-SP-AI-PREFERENCE-PERSISTENCE-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-settings.js/initializeAiPreferences, IMPL-extension/sidepanel/sidepanel-settings.js/handleAiPreferencesChange, IMPL-extension/sidepanel/sidepanel-chat-submit.js, IMPL-extension/sidepanel/sidepanel-chat-submit.js/askQuestion, IMPL-extension/sidepanel/sidepanel-settings.js/handleAiUrlChange, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleFollowupKeydown, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleQuestionKeydown, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleQuickPromptClick, IMPL-extension/sidepanel/sidepanel-settings.js/initializeAiUrl, IMPL-extension/sidepanel/sidepanel-settings.js/initializeCollapsiblePanels, IMPL-extension/sidepanel/sidepanel-settings.js/normalizeAiUrl, IMPL-extension/sidepanel/sidepanel-settings.js/requestAiUrlPermission, IMPL-extension/sidepanel/sidepanel-chat-submit.js/returnToYouTube, IMPL-extension/sidepanel/sidepanel-chat-submit.js/sendFollowUp

   The side panel shall persist AI preferences in extension storage.

.. req:: REQ-L3-SP-AI-URL-PERSISTENCE-001: Preferred AI URL Persistence
   :id: REQ-L3-SP-AI-URL-PERSISTENCE-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-settings.js/initializeAiUrl, IMPL-extension/sidepanel/sidepanel-settings.js/handleAiUrlChange, IMPL-extension/sidepanel/sidepanel-settings.js/normalizeAiUrl, IMPL-extension/sidepanel/sidepanel-settings.js/initializeCollapsiblePanels, IMPL-extension/sidepanel/sidepanel-settings.js/requestAiUrlPermission

   The side panel shall persist and validate the preferred AI URL.

.. req:: REQ-L3-SP-CONTEXT-VISIBILITY-001: Context Visibility
   :id: REQ-L3-SP-CONTEXT-VISIBILITY-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-settings.js/setShowContext, IMPL-extension/sidepanel/sidepanel-settings.js/handleShowContextChange, IMPL-extension/sidepanel/sidepanel-settings.js/handleAiPreferencesChange, IMPL-extension/sidepanel/sidepanel-settings.js/handleAiUrlChange, IMPL-extension/sidepanel/sidepanel-settings.js/initializeAiPreferences, IMPL-extension/sidepanel/sidepanel-settings.js/initializeAiUrl, IMPL-extension/sidepanel/sidepanel-settings.js/initializeCollapsiblePanels, IMPL-extension/sidepanel/sidepanel-settings.js/normalizeAiUrl, IMPL-extension/sidepanel/sidepanel-settings.js/requestAiUrlPermission

   The side panel shall show or hide transcript context and persist that
   preference.

.. req:: REQ-L3-SP-QUESTION-CLEAR-001: Clear Question Prompt
   :id: REQ-L3-SP-QUESTION-CLEAR-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-chat-submit.js/returnToYouTube

   The side panel shall clear the question prompt when returning to YouTube.

.. req:: REQ-L3-SP-VOICE-INPUT-001: Voice Input
   :id: REQ-L3-SP-VOICE-INPUT-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-voice.js/startVoiceInput, IMPL-extension/sidepanel/sidepanel-voice.js/stopVoiceInput, IMPL-extension/sidepanel/sidepanel-voice.js/appendVoiceTranscript, IMPL-extension/sidepanel/sidepanel-voice.js/speechRecognitionErrorMessage

   When voice input is activated, the side panel shall capture speech using
   browser speech recognition.

.. req:: REQ-L3-SP-VOICE-INPUT-002: Voice Input Targets
   :id: REQ-L3-SP-VOICE-INPUT-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-voice.js/startVoiceInput, IMPL-extension/sidepanel/sidepanel-voice.js/stopVoiceInput, IMPL-extension/sidepanel/sidepanel-voice.js/appendVoiceTranscript, IMPL-extension/sidepanel/sidepanel-voice.js/getSpeechRecognitionConstructor, IMPL-extension/sidepanel/sidepanel-voice.js/handleVoiceInputClick, IMPL-extension/sidepanel/sidepanel-voice.js/setVoiceInputRecording, IMPL-extension/sidepanel/sidepanel-voice.js/speechRecognitionErrorMessage

   The side panel shall support voice input for both the initial question and
   follow-up prompt fields.

.. req:: REQ-L3-SP-VOICE-INPUT-003: Voice Input Errors
   :id: REQ-L3-SP-VOICE-INPUT-003
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-voice.js/speechRecognitionErrorMessage

   When voice recognition fails or is unsupported, the side panel shall expose
   a visible error state.

.. req:: REQ-L3-SP-CATALOG-INITIALIZATION-001: Catalog Initialization
   :id: REQ-L3-SP-CATALOG-INITIALIZATION-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-recommendations.js/normalizeRecommendationCatalog, IMPL-extension/sidepanel/sidepanel-prompt.js/loadRecommendations, IMPL-extension/sidepanel/sidepanel.js, IMPL-extension/sidepanel/sidepanel-recommendations.js/applyRecommendationUpdates, IMPL-extension/sidepanel/sidepanel-recommendations.js/cacheContextIdentity, IMPL-extension/sidepanel/sidepanel-recommendations.js/getCachedContextIdentity, IMPL-extension/sidepanel/sidepanel-recommendations.js/getDescendantPlaylistIds, IMPL-extension/sidepanel/sidepanel-recommendations.js/getPlaylistPath, IMPL-extension/sidepanel/sidepanel-recommendations.js/mergeRecommendationCatalogs, IMPL-extension/sidepanel/sidepanel-prompt.js/openRecommendedVideo, IMPL-extension/sidepanel/sidepanel-recommendations.js/renderPlaylistBreadcrumb, IMPL-extension/sidepanel/sidepanel-recommendations.js/renderPlaylistFolder, IMPL-extension/sidepanel/sidepanel-recommendations.js/renderRecommendationVideo, IMPL-extension/sidepanel/sidepanel-recommendations.js/renderRecommendations, IMPL-extension/sidepanel/sidepanel-prompt.js/waitForTabLoad

   When the side panel initializes, the recommendation module shall load the
   built-in and locally stored catalogs.

.. req:: REQ-L3-SP-CATALOG-INITIALIZATION-002: Catalog Update Request
   :id: REQ-L3-SP-CATALOG-INITIALIZATION-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-prompt.js/loadRecommendations, IMPL-extension/sidepanel/sidepanel-prompt.js/openRecommendedVideo, IMPL-extension/sidepanel/sidepanel-prompt.js/waitForTabLoad

   When the side panel initializes, the recommendation module shall request
   catalog updates from the backend.

.. req:: REQ-L3-SP-CATALOG-DELTA-MERGE-001: Catalog Delta Merge
   :id: REQ-L3-SP-CATALOG-DELTA-MERGE-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-recommendations.js/mergeRecommendationCatalogs, IMPL-extension/sidepanel/sidepanel-recommendations.js/applyRecommendationUpdates, IMPL-extension/sidepanel/sidepanel-recommendations.js/cacheContextIdentity, IMPL-extension/sidepanel/sidepanel-recommendations.js/getCachedContextIdentity, IMPL-extension/sidepanel/sidepanel-recommendations.js/getDescendantPlaylistIds, IMPL-extension/sidepanel/sidepanel-recommendations.js/getPlaylistPath, IMPL-extension/sidepanel/sidepanel-recommendations.js/renderPlaylistBreadcrumb, IMPL-extension/sidepanel/sidepanel-recommendations.js/renderPlaylistFolder, IMPL-extension/sidepanel/sidepanel-recommendations.js/renderRecommendationVideo, IMPL-extension/sidepanel/sidepanel-recommendations.js/renderRecommendations

   When the backend returns a full catalog, the recommendation module shall
   replace the local displayed catalog with that catalog.

.. req:: REQ-L3-SP-CATALOG-DELTA-MERGE-002: Catalog Delta Items
   :id: REQ-L3-SP-CATALOG-DELTA-MERGE-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-recommendations.js/mergeRecommendationCatalogs, IMPL-extension/sidepanel/sidepanel-recommendations.js/applyRecommendationUpdates

   When the backend returns catalog updates, the recommendation module shall
   apply playlist and video upserts and deletions.

.. req:: REQ-L3-SP-CATALOG-HIERARCHY-001: Catalog Hierarchy Rendering
   :id: REQ-L3-SP-CATALOG-HIERARCHY-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-recommendations.js/getPlaylistPath, IMPL-extension/sidepanel/sidepanel-recommendations.js/getDescendantPlaylistIds, IMPL-extension/sidepanel/sidepanel-recommendations.js/renderPlaylistBreadcrumb, IMPL-extension/sidepanel/sidepanel-recommendations.js/renderPlaylistFolder, IMPL-extension/sidepanel/sidepanel-recommendations.js/renderRecommendationVideo, IMPL-extension/sidepanel/sidepanel.js/bindAiTab, IMPL-extension/sidepanel/sidepanel.js/bindYouTubeTab, IMPL-extension/sidepanel/sidepanel.js/connectAiTab, IMPL-extension/sidepanel/sidepanel.js/createAndBindAiTab, IMPL-extension/sidepanel/sidepanel.js/handleAiModeChange, IMPL-extension/sidepanel/sidepanel.js/handleApiKeyInput, IMPL-extension/sidepanel/sidepanel.js/handleApiModelInput, IMPL-extension/sidepanel/sidepanel.js/handleOllamaModelChange, IMPL-extension/sidepanel/sidepanel.js/handleShowApiKeyToggle, IMPL-extension/sidepanel/sidepanel.js/isAiWebTab, IMPL-extension/sidepanel/sidepanel-prompt.js/openRecommendedVideo, IMPL-extension/sidepanel/sidepanel-youtube.js/refreshContextBox, IMPL-extension/sidepanel/sidepanel-recommendations.js/renderRecommendations, IMPL-extension/sidepanel/sidepanel-youtube.js/sendMessageWithAutoInject, IMPL-extension/sidepanel/sidepanel-prompt.js/waitForTabLoad

   The recommendation module shall render categorized hierarchy navigation.

.. req:: REQ-L3-SP-CATALOG-SEARCH-001: Catalog Search
   :id: REQ-L3-SP-CATALOG-SEARCH-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-recommendations.js/renderRecommendations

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
   :satisfied_by: IMPL-extension/background/background.js/dispatchAiPrompt, IMPL-extension/background/background.js/handleRuntimeMessage, IMPL-extension/background/background.js, IMPL-extension/sidepanel/sidepanel-chat-submit.js, IMPL-extension/sidepanel/sidepanel-chat.js, IMPL-extension/shared/api-service.js, IMPL-extension/sidepanel/sidepanel-chat.js/appendUserBubble, IMPL-extension/sidepanel/sidepanel-chat-submit.js/askQuestion, IMPL-extension/sidepanel/sidepanel.js/bindAiTab, IMPL-extension/sidepanel/sidepanel.js/bindYouTubeTab, IMPL-extension/sidepanel/sidepanel-chat.js/clearChatThread, IMPL-extension/sidepanel/sidepanel.js/connectAiTab, IMPL-extension/sidepanel/sidepanel.js/createAndBindAiTab, IMPL-extension/sidepanel/sidepanel.js/handleAiModeChange, IMPL-extension/sidepanel/sidepanel.js/handleApiKeyInput, IMPL-extension/sidepanel/sidepanel.js/handleApiModelInput, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleFollowupKeydown, IMPL-extension/sidepanel/sidepanel.js/handleOllamaModelChange, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleQuestionKeydown, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleQuickPromptClick, IMPL-extension/sidepanel/sidepanel.js/handleShowApiKeyToggle, IMPL-extension/sidepanel/sidepanel-runtime.js/handleSidepanelRuntimeMessage, IMPL-extension/sidepanel/sidepanel.js/isAiWebTab, IMPL-extension/sidepanel/sidepanel-youtube.js/refreshContextBox, IMPL-extension/sidepanel/sidepanel-chat-submit.js/returnToYouTube, IMPL-extension/sidepanel/sidepanel-chat-submit.js/sendFollowUp, IMPL-extension/sidepanel/sidepanel-youtube.js/sendMessageWithAutoInject, IMPL-extension/sidepanel/sidepanel-chat.js/updateOrCreateAiBubble

   When the side panel sends an API or Ollama request, the service worker shall
   dispatch that request to the matching AI service.

.. req:: REQ-L3-BG-RUNTIME-DISPATCH-002: Browser Tab Dispatch
   :id: REQ-L3-BG-RUNTIME-DISPATCH-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/background/background.js/dispatchAiPrompt, IMPL-extension/background/background.js/handleRuntimeMessage

   When the side panel sends a browser-tab request, the service worker shall
   dispatch it to the bound browser tab.

.. req:: REQ-L3-BG-RUNTIME-DISPATCH-003: AI Result Return
   :id: REQ-L3-BG-RUNTIME-DISPATCH-003
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/background/background.js/handleRuntimeMessage

   When an AI service or tab injector produces a result, the service worker
   shall return that result through the extension runtime message channel.

.. req:: REQ-L3-BG-TAB-CONTROL-001: Bound Tab Control
   :id: REQ-L3-BG-TAB-CONTROL-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/background/background.js/sendToBoundBrowserTab, IMPL-extension/background/background.js/switchBackToYouTubeTab

   When prompt injection is requested, the service worker shall activate the
   bound AI tab.

.. req:: REQ-L3-BG-TAB-CONTROL-002: Restore YouTube Tab
   :id: REQ-L3-BG-TAB-CONTROL-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/background/background.js/switchBackToYouTubeTab, IMPL-extension/background/background.js, IMPL-extension/background/background.js/dispatchAiPrompt, IMPL-extension/background/background.js/handleRuntimeMessage, IMPL-extension/content/content.js/handleResumeVideo, IMPL-extension/sidepanel/sidepanel-runtime.js/handleSidepanelRuntimeMessage, IMPL-extension/sidepanel/sidepanel-youtube.js/refreshContextBox, IMPL-extension/sidepanel/sidepanel-chat-submit.js/returnToYouTube, IMPL-extension/sidepanel/sidepanel-youtube.js/sendMessageWithAutoInject

   When return-to-video is requested, the service worker shall activate the
   bound YouTube tab.

AI Source Module
----------------

.. req:: REQ-L3-AI-SOURCE-CONFIG-001: Provider and Mode Configuration
   :id: REQ-L3-AI-SOURCE-CONFIG-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel.js/updateModeUI, IMPL-extension/sidepanel/sidepanel.js/handleAiModeChange, IMPL-extension/sidepanel/sidepanel.js/bindAiTab, IMPL-extension/sidepanel/sidepanel.js/isAiWebTab, IMPL-extension/sidepanel/sidepanel.js/connectAiTab, IMPL-extension/sidepanel/sidepanel.js/createAndBindAiTab, IMPL-extension/sidepanel/sidepanel-settings.js/requestAiUrlPermission, IMPL-extension/sidepanel/sidepanel-ai-source.js/getApiProviderSettings, IMPL-extension/sidepanel/sidepanel-ai-source.js/updateApiProviderUI, IMPL-extension/sidepanel/sidepanel.js, IMPL-extension/sidepanel/sidepanel-ai-source.js, IMPL-extension/sidepanel/sidepanel.js/bindYouTubeTab, IMPL-extension/sidepanel/sidepanel.js/handleApiKeyInput, IMPL-extension/sidepanel/sidepanel.js/handleApiModelInput, IMPL-extension/sidepanel/sidepanel.js/handleOllamaModelChange, IMPL-extension/sidepanel/sidepanel.js/handleShowApiKeyToggle

   When the user selects an AI mode, the AI source module shall configure the
   corresponding local, browser, or API-key behavior.

.. req:: REQ-L3-AI-SOURCE-CONFIG-002: Persist AI Settings
   :id: REQ-L3-AI-SOURCE-CONFIG-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-ai-source.js/getApiProviderSettings, IMPL-extension/sidepanel/sidepanel-ai-source.js/updateApiProviderUI, IMPL-extension/sidepanel/sidepanel.js, IMPL-extension/sidepanel/sidepanel-ai-source.js, IMPL-extension/sidepanel/sidepanel.js/bindAiTab, IMPL-extension/sidepanel/sidepanel.js/bindYouTubeTab, IMPL-extension/sidepanel/sidepanel.js/connectAiTab, IMPL-extension/sidepanel/sidepanel.js/createAndBindAiTab, IMPL-extension/sidepanel/sidepanel-ai-source.js/getAiSourceIdentity, IMPL-extension/sidepanel/sidepanel.js/handleApiKeyInput, IMPL-extension/sidepanel/sidepanel.js/handleApiModelInput, IMPL-extension/sidepanel/sidepanel.js/handleOllamaModelChange, IMPL-extension/sidepanel/sidepanel.js/handleShowApiKeyToggle, IMPL-extension/sidepanel/sidepanel.js/isAiWebTab, IMPL-extension/sidepanel/sidepanel-ai-source.js/refreshAiIndicator, IMPL-extension/sidepanel/sidepanel-ai-source.js/setAiIndicator

   When provider, model, or API settings change, the AI source module shall
   persist them in extension storage.

.. req:: REQ-L3-AI-SOURCE-CONFIG-003: Connect Supported AI Tab
   :id: REQ-L3-AI-SOURCE-CONFIG-003
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel.js/bindAiTab, IMPL-extension/sidepanel/sidepanel.js/isAiWebTab, IMPL-extension/sidepanel/sidepanel.js/connectAiTab, IMPL-extension/sidepanel/sidepanel.js, IMPL-extension/sidepanel/sidepanel-ai-source.js, IMPL-extension/sidepanel/sidepanel.js/createAndBindAiTab, IMPL-extension/sidepanel/sidepanel-settings.js/initializeCollapsiblePanels, IMPL-extension/sidepanel/sidepanel-settings.js/requestAiUrlPermission

   When a supported browser AI tab is available, the AI source module shall
   validate and bind that tab.

.. req:: REQ-L3-AI-SOURCE-CONFIG-004: Open Configured AI URL
   :id: REQ-L3-AI-SOURCE-CONFIG-004
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-settings.js/requestAiUrlPermission, IMPL-extension/sidepanel/sidepanel.js/createAndBindAiTab, IMPL-extension/sidepanel/sidepanel-chat-submit.js, IMPL-extension/sidepanel/sidepanel-chat-submit.js/askQuestion, IMPL-extension/sidepanel/sidepanel.js/bindAiTab, IMPL-extension/sidepanel/sidepanel.js/connectAiTab, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleFollowupKeydown, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleQuestionKeydown, IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleQuickPromptClick, IMPL-extension/sidepanel/sidepanel-settings.js/initializeCollapsiblePanels, IMPL-extension/sidepanel/sidepanel-prompt.js/openRecommendedVideo, IMPL-extension/sidepanel/sidepanel-chat-submit.js/returnToYouTube, IMPL-extension/sidepanel/sidepanel-chat-submit.js/sendFollowUp, IMPL-extension/sidepanel/sidepanel-prompt.js/waitForTabLoad

   When no supported AI tab is available, the AI source module shall open the
   configured HTTPS or loopback URL.

.. req:: REQ-L3-AI-SOURCE-STATUS-001: Source Status
   :id: REQ-L3-AI-SOURCE-STATUS-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-ai-source.js/getAiSourceIdentity, IMPL-extension/sidepanel/sidepanel-ai-source.js/setAiIndicator, IMPL-extension/sidepanel/sidepanel-ai-source.js/refreshAiIndicator, IMPL-extension/sidepanel/sidepanel-runtime.js/handleAiStatusMessage, IMPL-extension/sidepanel/sidepanel-runtime.js, IMPL-extension/sidepanel/sidepanel-core.js, IMPL-extension/sidepanel/sidepanel-youtube.js, IMPL-extension/sidepanel/sidepanel-runtime.js/handleAiResultMessage, IMPL-extension/sidepanel/sidepanel-runtime.js/handleSidepanelRuntimeMessage, IMPL-extension/sidepanel/sidepanel-youtube.js/initializeLookbackSetting, IMPL-extension/sidepanel/sidepanel-youtube.js/refreshContextBox, IMPL-extension/sidepanel/sidepanel-youtube.js/sendMessageWithAutoInject, IMPL-extension/sidepanel/sidepanel-youtube.js/setYtIndicator, IMPL-extension/sidepanel/sidepanel-youtube.js/updateLookbackSetting

   When no AI source is available, the AI source module shall expose the
   disconnected status.

.. req:: REQ-L3-AI-SOURCE-STATUS-002: Connected Without Conversation
   :id: REQ-L3-AI-SOURCE-STATUS-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-ai-source.js/getAiSourceIdentity, IMPL-extension/sidepanel/sidepanel-ai-source.js/refreshAiIndicator

   When an AI source is available without a conversation, the AI source module
   shall expose the connected-without-conversation status.

.. req:: REQ-L3-AI-SOURCE-STATUS-003: Connected With Conversation
   :id: REQ-L3-AI-SOURCE-STATUS-003
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/sidepanel/sidepanel-ai-source.js/getAiSourceIdentity, IMPL-extension/sidepanel/sidepanel-ai-source.js/refreshAiIndicator

   When an AI source is available with a conversation, the AI source module
   shall expose the connected-with-conversation status.

Shared AI Service Modules
-------------------------

.. req:: REQ-L3-AI-API-PROVIDERS-001: API Provider Requests
   :id: REQ-L3-AI-API-PROVIDERS-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/shared/api-service.js/runApiChat, IMPL-extension/shared/api-service.js/requestOpenAiCompatible, IMPL-extension/shared/api-service.js/requestAnthropic, IMPL-extension/shared/api-service.js/requestGoogle
   :verified_by: TEST-extension-OpenAI_and_Grok_use_compatible_chat-completion_APIs, TEST-extension-Anthropic_sends_its_Messages_API_format_and_displays_returned_text, TEST-extension-Google_Gemini_sends_contents_and_displays_candidate_text

   The API service shall construct and stream OpenAI-compatible requests.

.. req:: REQ-L3-AI-API-PROVIDERS-002: Anthropic Requests
   :id: REQ-L3-AI-API-PROVIDERS-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/shared/api-service.js/requestAnthropic

   The API service shall construct and stream Anthropic Messages API requests.

.. req:: REQ-L3-AI-API-PROVIDERS-003: Google Requests
   :id: REQ-L3-AI-API-PROVIDERS-003
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/shared/api-service.js/requestGoogle

   The API service shall construct and stream Google Gemini requests.

.. req:: REQ-L3-AI-API-PROVIDERS-004: Normalize Provider Response
   :id: REQ-L3-AI-API-PROVIDERS-004
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/shared/api-service.js/runApiChat

   The API service shall return normalized response text to the side-panel chat
   module.

.. req:: REQ-L3-AI-OLLAMA-001: Local Ollama Requests
   :id: REQ-L3-AI-OLLAMA-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/shared/ollama-service.js/runOllamaChat

   The Ollama service shall send chat requests to the configured local model.

.. req:: REQ-L3-AI-OLLAMA-002: Ollama Thinking and Streaming
   :id: REQ-L3-AI-OLLAMA-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/shared/ollama-service.js/runOllamaChat

   The Ollama service shall stream responses and support the configured thinking
   option.

.. req:: REQ-L3-AI-OLLAMA-003: Ollama Errors
   :id: REQ-L3-AI-OLLAMA-003
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/shared/ollama-service.js/runOllamaChat

   When Ollama networking or provider processing fails, the Ollama service shall
   return an actionable error to the chat module.

.. req:: REQ-L3-AI-BROWSER-INJECTION-001: Browser Prompt Injection
   :id: REQ-L3-AI-BROWSER-INJECTION-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/shared/tab-injector.js/injectPromptOnly, IMPL-extension/background/background.js, IMPL-extension/background/background.js/dispatchAiPrompt, IMPL-extension/background/background.js/handleRuntimeMessage, IMPL-extension/background/background.js/sendToBoundBrowserTab, IMPL-extension/background/background.js/switchBackToYouTubeTab

   When a supported browser AI page is ready, the tab injector shall place the
   generated prompt into its prompt editor.

.. req:: REQ-L3-AI-BROWSER-INJECTION-002: Paste Without Submit
   :id: REQ-L3-AI-BROWSER-INJECTION-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/shared/tab-injector.js/injectPromptOnly

   The tab injector shall not submit or activate the prompt after inserting it.

.. req:: REQ-L3-AI-BROWSER-INJECTION-003: Wait for Target
   :id: REQ-L3-AI-BROWSER-INJECTION-003
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-extension/shared/tab-injector.js/injectPromptOnly

   When the target prompt editor is not yet ready, the tab injector shall wait
   until it becomes ready or the injection attempt fails.

Diagnostics Module
------------------

.. req:: REQ-L3-SP-DIAGNOSTICS-001: Extension Diagnostics
   :id: REQ-L3-SP-DIAGNOSTICS-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-extension/shared/utils.js/remoteLog, IMPL-extension/sidepanel/sidepanel-youtube.js/refreshContextBox

   When non-production diagnostics are enabled, the extension shall send
   diagnostic events to the backend.

.. req:: REQ-L3-SP-DIAGNOSTICS-002: Disable Production Diagnostics
   :id: REQ-L3-SP-DIAGNOSTICS-002
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-extension/shared/utils.js/remoteLog

   When the extension runs in production, it shall not send diagnostic events.

.. req:: REQ-L3-SP-DIAGNOSTICS-003: Redact Diagnostics
   :id: REQ-L3-SP-DIAGNOSTICS-003
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-extension/shared/utils.js/remoteLog

   The extension shall exclude API secrets, request bodies, and response bodies
   from diagnostic events.

Project Documentation Module
----------------------------

.. req:: REQ-L3-DOC-BUILD-001: Documentation Build
   :id: REQ-L3-DOC-BUILD-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-docs/scripts/build_docs.py/main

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
