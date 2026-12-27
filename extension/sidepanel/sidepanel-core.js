// implements:REQ-L3-SP-LAYOUT-001
// implements:REQ-L3-SP-LAYOUT-001
// implements:REQ-L3-SP-LAYOUT-001
// implements:REQ-L3-AI-SOURCE-STATUS-001
// implements:REQ-L3-SP-QUESTION-VALIDATION-001
const boundAiLabel = document.getElementById("bound-ai-label");
const aiStatusText = document.getElementById("ai-status-text");
const aiModeSelect = document.getElementById("ai-mode");
const tabTargetSection = document.getElementById("tab-target-section");
const ollamaSection = document.getElementById("ollama-section");
const ollamaModelInput = document.getElementById("ollama-model");
const thinkingCheckbox = document.getElementById("enable-thinking");
const apiSection = document.getElementById("api-section");
const apiProviderSelect = document.getElementById("api-provider");
const apiKeyLabel = document.getElementById("api-key-label");
const apiKeyInput = document.getElementById("api-key");
const showApiKeyCheckbox = document.getElementById("show-api-key");
const apiModelLabel = document.getElementById("api-model-label");
const apiModelInput = document.getElementById("api-model");
const questionInput = document.getElementById("question");
const voiceInputButton = document.getElementById("voice-input-btn");
const voiceInputLabel = document.getElementById("voice-input-label");
const speechStatus = document.getElementById("speech-status");
const followupInput = document.getElementById("followup-input");
const followupVoiceInputButton = document.getElementById(
  "followup-voice-input-btn",
);
const followupVoiceInputLabel = document.getElementById(
  "followup-voice-input-label",
);
const followupSpeechStatus = document.getElementById("followup-speech-status");
const questionVoiceControls = {
  input: questionInput,
  button: voiceInputButton,
  label: voiceInputLabel,
  status: speechStatus,
  promptName: "question",
};
const followupVoiceControls = {
  input: followupInput,
  button: followupVoiceInputButton,
  label: followupVoiceInputLabel,
  status: followupSpeechStatus,
  promptName: "follow-up",
};
const statusEl = document.getElementById("status");
const backToYoutubeBtn = document.getElementById("back-to-youtube-btn");
const playlistBackButton = document.getElementById("playlist-back");
const playlistBreadcrumb = document.getElementById("playlist-breadcrumb");
const recommendationSearchInput = document.getElementById(
  "recommendation-search",
);
const recommendationCategorySelect = document.getElementById(
  "recommendation-category",
);
const recommendationStatus = document.getElementById("recommendation-status");
const recommendationsList = document.getElementById("recommendations-list");
const recommendationsSection = document.getElementById(
  "recommendations-section",
);
const aiSourcePanel = document.getElementById("ai-source-panel");
const settingsButton = document.getElementById("settings-btn");
const settingsCloseButton = document.getElementById("settings-close-btn");
const mainView = document.getElementById("main-view");
const settingsView = document.getElementById("settings-view");
const showContextCheckbox = document.getElementById("show-context");
const contextSection = document.getElementById("context-section");
const aiPreferencesInput = document.getElementById("ai-preferences");
const aiPreferencesStatus = document.getElementById("ai-preferences-status");
const aiUrlInput = document.getElementById("ai-url");
const aiUrlStatus = document.getElementById("ai-url-status");
const DEFAULT_AI_URL = "https://www.google.com/search?udm=50";

let recommendations = [];
let recommendationPlaylists = [];
let selectedPlaylistId = null;
let recommendationLoadNote = "";
let recommendationVideosExpanded = false;
let activeSpeechRecognition = null;
let activeVoiceInputControls = null;
let aiConversationStarted = false;
let aiPreferences = "";
let aiUrl = DEFAULT_AI_URL;

