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
// const startQuizBtn = document.getElementById("start-quiz-btn");
const quizSection = document.getElementById("quiz-section");
const quizProgress = document.getElementById("quiz-progress");
const quizQuestion = document.getElementById("quiz-question");
const quizOptions = document.getElementById("quiz-options");
const quizFeedback = document.getElementById("quiz-feedback");
const quizNextBtn = document.getElementById("quiz-next-btn");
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

let quizQuestions = [];
let quizIndex = 0;
let quizScore = 0;
let quizAnswered = false;
let quizRequestPending = false;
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

/**
 * Opens the dedicated settings view in place of the main sidepanel.
 *
 * IMPL-sidepanel-handleSettingsButtonClick
 * implements:REQ-CE-SET-001
 *
 * Args:
 *   None.
 * Returns:
 *   None.
 * Raises:
 *   None.
 */
function handleSettingsButtonClick() {
  mainView.hidden = true;
  settingsView.hidden = false;
  settingsButton.setAttribute("aria-expanded", "true");
  settingsCloseButton.focus();
}

/**
 * Closes Settings and restores the existing main sidepanel view.
 *
 * IMPL-sidepanel-handleSettingsCloseButtonClick
 * implements:REQ-CE-SET-001
 *
 * Args:
 *   None.
 * Returns:
 *   None.
 * Raises:
 *   None.
 */
function handleSettingsCloseButtonClick() {
  settingsView.hidden = true;
  mainView.hidden = false;
  settingsButton.setAttribute("aria-expanded", "false");
  settingsButton.focus();
}
settingsCloseButton.addEventListener("click", handleSettingsCloseButtonClick);

/**
 * Applies the context visibility setting to its UI section.
 *
 * IMPL-sidepanel-setShowContext
 * implements:REQ-CE-SET-003
 *
 * Args:
 *   isVisible (boolean): Whether transcript context should be shown.
 * Returns:
 *   None.
 * Raises:
 *   None.
 */
function setShowContext(isVisible) {
  showContextCheckbox.checked = isVisible;
  contextSection.hidden = !isVisible;
}

/**
 * Persists the user's transcript context visibility preference.
 *
 * IMPL-sidepanel-handleShowContextChange
 * implements:REQ-CE-SET-003
 *
 * Args:
 *   None.
 * Returns:
 *   None.
 * Raises:
 *   None.
 */
function handleShowContextChange() {
  const isVisible = showContextCheckbox.checked;
  setShowContext(isVisible);
  chrome.storage.local.set({ showContext: isVisible });
}

settingsButton.addEventListener("click", handleSettingsButtonClick);
showContextCheckbox.addEventListener("change", handleShowContextChange);

/**
 * Loads the saved AI preferences into the settings field and runtime state.
 *
 * IMPL-sidepanel-initializeAiPreferences
 * implements:REQ-CE-SET-004
 *
 * Args:
 *   preferences (string): Previously saved AI preferences.
 * Returns:
 *   None.
 * Raises:
 *   None.
 */
function initializeAiPreferences(preferences) {
  aiPreferences = preferences;
  aiPreferencesInput.value = preferences;
}

/**
 * Saves AI preferences for use when a new conversation starts.
 *
 * IMPL-sidepanel-handleAiPreferencesChange
 * implements:REQ-CE-SET-004
 *
 * Args:
 *   None.
 * Returns:
 *   Promise<void>.
 * Raises:
 *   None; storage failures are reported in the settings status.
 */
async function handleAiPreferencesChange() {
  const preferences = aiPreferencesInput.value.trim();
  try {
    await chrome.storage.local.set({ aiPreferences: preferences });
    aiPreferences = preferences;
    aiPreferencesStatus.textContent = "AI preferences saved.";
  } catch (error) {
    aiPreferencesStatus.textContent = `Could not save AI preferences: ${error.message}`;
  }
}

aiPreferencesInput.addEventListener("change", handleAiPreferencesChange);

/**
 * Validates and normalizes a secure AI website URL.
 *
 * IMPL-sidepanel-normalizeAiUrl
 * implements:REQ-CE-SET-006
 *
 * Args:
 *   value (string): AI website URL entered by the user.
 * Returns:
 *   string: Normalized HTTPS URL or local loopback HTTP URL.
 * Raises:
 *   Error: If the value is not a valid secure URL or contains credentials.
 */
function normalizeAiUrl(value) {
  const parsedUrl = new URL(value.trim());
  const isLoopback =
    parsedUrl.hostname === "localhost" || parsedUrl.hostname === "127.0.0.1";
  if (
    !parsedUrl.hostname ||
    parsedUrl.username ||
    parsedUrl.password ||
    (parsedUrl.protocol !== "https:" &&
      !(parsedUrl.protocol === "http:" && isLoopback))
  ) {
    throw new Error(
      "Use an HTTPS URL, or HTTP on localhost, without embedded credentials.",
    );
  }
  return parsedUrl.href;
}

/**
 * Loads the saved AI website URL into the settings field and runtime state.
 *
 * IMPL-sidepanel-initializeAiUrl
 * implements:REQ-CE-SET-006
 *
 * Args:
 *   savedUrl (string): Previously saved AI URL.
 * Returns:
 *   None.
 * Raises:
 *   None; invalid saved URLs are reported in Settings and replaced with default.
 */
function initializeAiUrl(savedUrl) {
  try {
    aiUrl = normalizeAiUrl(savedUrl || DEFAULT_AI_URL);
  } catch (error) {
    aiUrl = DEFAULT_AI_URL;
    aiUrlStatus.textContent = `Saved AI URL is invalid; using the default: ${error.message}`;
  }
  aiUrlInput.value = aiUrl;
}

/**
 * Persists the user's preferred AI website URL.
 *
 * IMPL-sidepanel-handleAiUrlChange
 * implements:REQ-CE-SET-006
 *
 * Args:
 *   None.
 * Returns:
 *   Promise<void>.
 * Raises:
 *   None; validation and storage failures are reported in Settings.
 */
async function handleAiUrlChange() {
  try {
    const normalizedUrl = normalizeAiUrl(aiUrlInput.value);
    await chrome.storage.local.set({ aiUrl: normalizedUrl });
    aiUrl = normalizedUrl;
    aiUrlInput.value = normalizedUrl;
    aiUrlStatus.textContent = "Preferred AI URL saved.";
  } catch (error) {
    aiUrlStatus.textContent = `Could not save AI URL: ${error.message}`;
  }
}

/**
 * Requests Chrome permission to access the configured AI website.
 *
 * IMPL-sidepanel-requestAiUrlPermission
 * implements:REQ-CE-AIS-002
 * implements:REQ-CE-AIS-007
 *
 * Args:
 *   None.
 * Returns:
 *   Promise<boolean>: Whether the user granted access to the AI website.
 * Raises:
 *   Error: If the permission request cannot be completed.
 */
function requestAiUrlPermission() {
  const parsedUrl = new URL(aiUrl);
  const requiredHosts = new Set([
    "google.com",
    "www.google.com",
    "chatgpt.com",
    "gemini.google.com",
    "claude.ai",
    "grok.com",
    "x.com",
  ]);
  if (requiredHosts.has(parsedUrl.hostname)) return Promise.resolve(true);

  const origin = parsedUrl.origin;
  return chrome.permissions.request({ origins: [`${origin}/*`] });
}

aiUrlInput.addEventListener("change", handleAiUrlChange);

/**
 * Opens the collapsible feature panels on sidepanel startup.
 *
 * IMPL-sidepanel-initializeCollapsiblePanels
 * implements:REQ-CE-LAY-002
 * implements:REQ-CE-LAY-003
 *
 * Args:
 *   None.
 * Returns:
 *   None.
 * Raises:
 *   None.
 */
function initializeCollapsiblePanels() {
  recommendationsSection.open = true;
  aiSourcePanel.open = true;
}
initializeCollapsiblePanels();

const API_PROVIDERS = {
  openai: {
    name: "OpenAI",
    model: "gpt-4o-mini",
    placeholder: "e.g., gpt-4o-mini",
    keyPlaceholder: "sk-...",
  },
  google: {
    name: "Google Gemini",
    model: "gemini-2.0-flash",
    placeholder: "e.g., gemini-2.0-flash",
    keyPlaceholder: "Google AI API key",
  },
  anthropic: {
    name: "Anthropic Claude",
    model: "claude-3-5-haiku-20241022",
    placeholder: "e.g., claude-3-5-haiku-20241022",
    keyPlaceholder: "Anthropic API key",
  },
  grok: {
    name: "xAI Grok",
    model: "grok-2-latest",
    placeholder: "e.g., grok-2-latest",
    keyPlaceholder: "xAI API key",
  },
};

/**
 *
 * implements:REQ-CE-AIS-004
 */
function getApiProviderSettings(provider = apiProviderSelect.value) {
  return API_PROVIDERS[provider] || API_PROVIDERS.openai;
}

/**
 *
 * implements:REQ-CE-AIS-004
 */
function updateApiProviderUI(keys = {}, models = {}) {
  const provider = apiProviderSelect.value;
  const settings = getApiProviderSettings(provider);
  apiKeyLabel.textContent = `${settings.name} API Key:`;
  apiKeyInput.placeholder = settings.keyPlaceholder;
  apiKeyInput.value = keys[provider] || "";
  apiModelLabel.textContent = `${settings.name} Model:`;
  apiModelInput.placeholder = settings.placeholder;
  apiModelInput.value = models[provider] || settings.model;
}

/** implements:REQ-CE-AIS-005 */
/**  */
function getAiSourceIdentity() {
  if (aiModeSelect.value === "tab") {
    return `tab:${boundAiLabel.dataset.tabId || ""}`;
  }
  if (aiModeSelect.value === "api") {
    return `api:${apiProviderSelect.value}:${apiModelInput.value.trim()}`;
  }
  return `ollama:${ollamaModelInput.value.trim() || "qwen3.5:4b"}`;
}

/** implements:REQ-CE-AIS-005 */
/**  */
function setAiIndicator(state, message) {
  boundAiLabel.classList.remove("badge-red", "badge-yellow", "badge-green");
  boundAiLabel.classList.add(`badge-${state}`);
  aiStatusText.textContent = message;
}

/** implements:REQ-CE-AIS-005 */
/**  */
async function refreshAiIndicator() {
  if (aiModeSelect.value === "tab") {
    const tabId = boundAiLabel.dataset.tabId;
    if (!tabId) {
      setAiIndicator("red", "No AI tab selected");
      return;
    }
    const sourceIdentity = getAiSourceIdentity();
    try {
      const tab = await chrome.tabs.get(Number(tabId));
      if (sourceIdentity !== getAiSourceIdentity()) return;
      boundAiLabel.dataset.tabTitle =
        tab.title || boundAiLabel.dataset.tabTitle;
    } catch (error) {
      if (sourceIdentity === getAiSourceIdentity()) {
        setAiIndicator("red", `AI tab disconnected: ${error.message}`);
      }
      return;
    }
    setAiIndicator(
      aiConversationStarted ? "green" : "yellow",
      `${aiConversationStarted ? "Conversation started" : "Connected"}: ${boundAiLabel.dataset.tabTitle || "AI tab"}`,
    );
    return;
  }

  if (aiModeSelect.value === "api" && !apiKeyInput.value.trim()) {
    setAiIndicator("red", `${getApiProviderSettings().name} API key required`);
    return;
  }
  if (aiModeSelect.value === "api") {
    setAiIndicator(
      aiConversationStarted ? "green" : "yellow",
      aiConversationStarted
        ? `Conversation started: ${getApiProviderSettings().name}`
        : `API key configured: ${getApiProviderSettings().name}`,
    );
    return;
  }

  const sourceIdentity = getAiSourceIdentity();
  setAiIndicator("yellow", "Checking local Ollama...");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2000);
  try {
    const response = await fetch("http://localhost:11434/api/tags", {
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    if (sourceIdentity !== getAiSourceIdentity()) return;
    setAiIndicator(
      aiConversationStarted ? "green" : "yellow",
      aiConversationStarted
        ? "Conversation started: Local Ollama"
        : "Connected: Local Ollama",
    );
  } catch (error) {
    if (sourceIdentity === getAiSourceIdentity()) {
      setAiIndicator("red", `Local Ollama unavailable: ${error.message}`);
    }
  } finally {
    clearTimeout(timeout);
  }
}

/** implements:REQ-CE-CHT-013 */
/**
 * Returns the browser's supported speech recognition constructor.
 *
 * IMPL-sidepanel-getSpeechRecognitionConstructor
 * implements:REQ-CE-CHT-013
 *
 * Args:
 *   None.
 * Returns:
 *   Function | undefined.
 * Raises:
 *   None.
 */
function getSpeechRecognitionConstructor() {
  return window.SpeechRecognition || window.webkitSpeechRecognition;
}

/**
 * Updates the selected voice button's recording state and accessible label.
 *
 * IMPL-sidepanel-setVoiceInputRecording
 * implements:REQ-CE-CHT-013
 *
 * Args:
 *   recording (boolean): Whether recognition is active.
 *   controls (object): Input, button, label, status, and prompt name.
 * Returns:
 *   None.
 * Raises:
 *   None.
 */
function setVoiceInputRecording(recording, controls) {
  controls.button.setAttribute("aria-pressed", String(recording));
  controls.button.setAttribute(
    "aria-label",
    `${recording ? "Stop" : "Start"} voice input for ${controls.promptName}`,
  );
  controls.label.textContent = recording ? "Stop" : "Speak";
}

/**
 * Appends recognized speech to the selected prompt without replacing its text.
 *
 * IMPL-sidepanel-appendVoiceTranscript
 * implements:REQ-CE-CHT-013
 *
 * Args:
 *   transcript (string): Final recognized speech.
 *   input (HTMLInputElement | HTMLTextAreaElement): Target prompt field.
 * Returns:
 *   None.
 * Raises:
 *   None.
 */
function appendVoiceTranscript(transcript, input) {
  const existingText = input.value;
  const separator = existingText && !/\s$/.test(existingText) ? " " : "";
  input.value = `${existingText}${separator}${transcript}`;
}

/**
 * Maps the browser's speech recognition error code to user-facing text.
 *
 * IMPL-sidepanel-speechRecognitionErrorMessage
 * implements:REQ-CE-CHT-013
 *
 * Args:
 *   errorCode (string): Browser speech recognition error code.
 * Returns:
 *   string.
 * Raises:
 *   None.
 */
function speechRecognitionErrorMessage(errorCode) {
  const messages = {
    "not-allowed":
      "Microphone access was denied. Allow microphone access and try again.",
    "service-not-allowed": "The browser speech service is unavailable.",
    "audio-capture": "No microphone was found.",
    "no-speech": "No speech was detected. Try again.",
    network: "Speech recognition needs a network connection.",
  };
  return messages[errorCode] || `Speech recognition error: ${errorCode}.`;
}

/**
 * Starts speech recognition and appends its final transcript to the selected prompt.
 *
 * IMPL-sidepanel-startVoiceInput
 * implements:REQ-CE-CHT-013
 *
 * Args:
 *   controls (object): Input, button, label, status, and prompt name.
 * Returns:
 *   None.
 * Raises:
 *   None; browser start errors are displayed in the prompt status.
 */
function startVoiceInput(controls) {
  const SpeechRecognition = getSpeechRecognitionConstructor();
  if (!SpeechRecognition) {
    controls.button.disabled = true;
    controls.status.textContent =
      "Voice input is not supported by this browser.";
    return;
  }

  const recognition = new SpeechRecognition();
  let finalTranscript = "";
  let recognitionError = "";
  recognition.lang = navigator.language || "en-US";
  recognition.continuous = false;
  recognition.interimResults = true;
  activeSpeechRecognition = recognition;
  activeVoiceInputControls = controls;
  controls.button.disabled = false;
  setVoiceInputRecording(true, controls);
  controls.status.textContent = "Starting voice input...";

  recognition.onstart = /** implements:REQ-SB-CHT-003 */ () => {
    controls.status.textContent = "Listening...";
  };
  recognition.onresult = /** implements:REQ-SB-CHT-003 */ (event) => {
    let interimTranscript = "";
    for (let index = event.resultIndex; index < event.results.length; index++) {
      const result = event.results[index];
      const transcript = result[0]?.transcript || "";
      if (result.isFinal) {
        finalTranscript += `${transcript} `;
      } else {
        interimTranscript += transcript;
      }
    }
    controls.status.textContent = interimTranscript
      ? `Listening: ${interimTranscript}`
      : "Listening...";
  };
  recognition.onerror = /** implements:REQ-SB-CHT-003 */ (event) => {
    recognitionError = speechRecognitionErrorMessage(event.error);
  };
  recognition.onend = /** implements:REQ-SB-CHT-003 */ () => {
    if (activeSpeechRecognition !== recognition) return;
    activeSpeechRecognition = null;
    activeVoiceInputControls = null;
    controls.button.disabled = false;
    setVoiceInputRecording(false, controls);

    const transcript = finalTranscript.trim();
    if (transcript) {
      appendVoiceTranscript(transcript, controls.input);
      controls.status.textContent = "Dictation added to the prompt.";
    } else {
      controls.status.textContent =
        recognitionError || "No speech was detected. Click Speak to try again.";
    }
  };

  try {
    recognition.start();
  } catch (error) {
    activeSpeechRecognition = null;
    activeVoiceInputControls = null;
    controls.button.disabled = false;
    setVoiceInputRecording(false, controls);
    controls.status.textContent = `Could not start voice input: ${error.message}`;
  }
}

/**
 * Stops the active speech recognition session.
 *
 * IMPL-sidepanel-stopVoiceInput
 * implements:REQ-CE-CHT-013
 *
 * Args:
 *   None.
 * Returns:
 *   boolean: Whether an active session was stopped or is stopping.
 * Raises:
 *   None; browser stop errors are displayed in the prompt status.
 */
function stopVoiceInput() {
  if (!activeSpeechRecognition || !activeVoiceInputControls) return false;
  const controls = activeVoiceInputControls;
  controls.button.disabled = true;
  controls.status.textContent = "Finishing voice input...";
  try {
    activeSpeechRecognition.stop();
    return true;
  } catch (error) {
    controls.button.disabled = false;
    controls.status.textContent = `Could not stop voice input: ${error.message}`;
    return false;
  }
}

/**
 * Starts or stops speech recognition for the button that was pressed.
 *
 * IMPL-sidepanel-handleVoiceInputClick
 * implements:REQ-CE-CHT-013
 *
 * Args:
 *   event (MouseEvent): Click event from either voice input button.
 * Returns:
 *   None.
 * Raises:
 *   None.
 */
function handleVoiceInputClick(event) {
  if (activeSpeechRecognition) {
    stopVoiceInput();
    return;
  }
  const controls =
    event.currentTarget === followupVoiceInputButton
      ? followupVoiceControls
      : questionVoiceControls;
  startVoiceInput(controls);
}

/**
 * implements:REQ-CE-LIB-002
 */
function normalizeRecommendationCatalog(catalog) {
  if (
    catalog &&
    Array.isArray(catalog.videos) &&
    Array.isArray(catalog.playlists)
  ) {
    return catalog;
  }
  if (!catalog || !Array.isArray(catalog.recommendations)) {
    throw new Error("Recommendation catalog has an invalid structure.");
  }

  const playlists = [];
  const videosById = new Map();
  const visit = (node, parentId = null) => {
    if (!node || typeof node !== "object" || Array.isArray(node)) {
      throw new Error("Recommendation nodes must be objects.");
    }

    if ("url" in node) {
      if (
        typeof node.id !== "string" ||
        typeof node.title !== "string" ||
        typeof node.url !== "string" ||
        !node.url
      ) {
        throw new Error("Recommendation videos require an id, title, and URL.");
      }
      const video = {
        ...node,
        playlist_ids: [
          ...new Set([
            ...(Array.isArray(node.playlist_ids) ? node.playlist_ids : []),
            ...(parentId ? [parentId] : []),
          ]),
        ],
      };
      const existing = videosById.get(video.id);
      if (existing) {
        existing.playlist_ids = [
          ...new Set([...existing.playlist_ids, ...video.playlist_ids]),
        ];
      } else {
        videosById.set(video.id, video);
      }
      return;
    }

    if (typeof node.id !== "string" || typeof node.title !== "string") {
      throw new Error("Recommendation folders require an id and title.");
    }
    playlists.push({
      id: node.id,
      title: node.title,
      parent_id: parentId,
      youtube_url: node.youtube_url || null,
    });
    const children = node.children ?? [];
    if (!Array.isArray(children)) {
      throw new Error(`Children for folder "${node.title}" must be an array.`);
    }
    children.forEach((child) => visit(child, node.id));
  };
  catalog.recommendations.forEach((node) => visit(node));
  return { playlists, videos: [...videosById.values()] };
}

/**
 * implements:REQ-CE-LIB-002
 */
function mergeRecommendationCatalogs(...catalogs) {
  const playlistsById = new Map();
  const videosById = new Map();

  catalogs.forEach((catalog) => {
    catalog.playlists.forEach((playlist) => {
      const existing = playlistsById.get(playlist.id);
      if (existing) {
        existing.youtube_url ||= playlist.youtube_url;
      } else {
        playlistsById.set(playlist.id, { ...playlist });
      }
    });
    catalog.videos.forEach((video) => {
      const existing = videosById.get(video.id);
      if (existing) {
        existing.playlist_ids = [
          ...new Set([
            ...(existing.playlist_ids || []),
            ...(video.playlist_ids || []),
          ]),
        ];
        existing.tags = [
          ...new Set([...(existing.tags || []), ...(video.tags || [])]),
        ];
      } else {
        videosById.set(video.id, {
          ...video,
          playlist_ids: [...(video.playlist_ids || [])],
          tags: [...(video.tags || [])],
        });
      }
    });
  });

  return {
    playlists: [...playlistsById.values()],
    videos: [...videosById.values()],
  };
}

/**
 *
 * implements:REQ-CE-LIB-004
 */
function applyRecommendationUpdates(catalog, updates) {
  const playlists = new Map(catalog.playlists.map((item) => [item.id, item]));
  const videos = new Map(catalog.videos.map((item) => [item.id, item]));

  (updates.delete_playlists || []).forEach((id) => playlists.delete(id));
  (updates.delete_videos || []).forEach((id) => videos.delete(id));
  (updates.upsert_playlists || []).forEach((item) =>
    playlists.set(item.id, item),
  );
  (updates.upsert_videos || []).forEach((item) => videos.set(item.id, item));

  return {
    playlists: [...playlists.values()],
    videos: [...videos.values()],
  };
}

/** implements:REQ-CE-CHT-004 */
/**  */
async function getCachedContextIdentity() {
  return chrome.storage.local.get([
    "aiContextVideoId",
    "aiContextTitle",
    "aiContextChapter",
    "aiContextText",
    "aiContextMode",
    "aiContextProvider",
    "aiContextPreferences",
  ]);
}

/** implements:REQ-CE-CHT-004 */
/**  */
async function cacheContextIdentity(identity) {
  await chrome.storage.local.set({
    aiContextVideoId: identity.videoId || "",
    aiContextTitle: identity.title || "",
    aiContextChapter: identity.chapter || "",
    aiContextText: identity.context || "",
    aiContextMode: identity.mode || "",
    aiContextProvider: identity.provider || "",
    aiContextPreferences: identity.preferences || "",
  });
}

/**
 *
 * implements:REQ-CE-LIB-005
 */
function getPlaylistPath(playlistId) {
  const byId = new Map(
    recommendationPlaylists.map((playlist) => [playlist.id, playlist]),
  );
  const path = [];
  let current = byId.get(playlistId);

  while (current && path.length <= recommendationPlaylists.length) {
    path.unshift(current);
    current = current.parent_id ? byId.get(current.parent_id) : null;
  }
  return path;
}

/**
 *
 * implements:REQ-CE-LIB-005
 */
function getDescendantPlaylistIds(playlistId) {
  const descendants = new Set([playlistId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const playlist of recommendationPlaylists) {
      if (
        playlist.parent_id &&
        descendants.has(playlist.parent_id) &&
        !descendants.has(playlist.id)
      ) {
        descendants.add(playlist.id);
        changed = true;
      }
    }
  }
  return descendants;
}

/**
 *
 * renders the folder history
 * implements:REQ-CE-LIB-005
 */
function renderPlaylistBreadcrumb() {
  playlistBreadcrumb.replaceChildren();
  const addCrumb = (label, playlistId) => {
    const crumb = document.createElement("button");
    crumb.type = "button";
    crumb.className = "playlist-crumb";
    crumb.textContent = label;
    crumb.addEventListener("click", () => {
      selectedPlaylistId = playlistId;
      recommendationVideosExpanded = false;
      renderRecommendations();
    });
    playlistBreadcrumb.appendChild(crumb);
  };

  addCrumb("All videos", null);
  const path = selectedPlaylistId ? getPlaylistPath(selectedPlaylistId) : [];
  path.forEach((playlist) => {
    const separator = document.createElement("span");
    separator.textContent = "›";
    separator.setAttribute("aria-hidden", "true");
    playlistBreadcrumb.appendChild(separator);
    addCrumb(playlist.title, playlist.id);
  });

  playlistBackButton.style.display = selectedPlaylistId ? "block" : "none";
}

/**
 *
 * implements:REQ-CE-LIB-005
 */
function renderPlaylistFolder(playlist) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "recommendation-card playlist-folder";

  const title = document.createElement("span");
  title.className = "recommendation-title";
  title.textContent = playlist.title;

  const descendants = getDescendantPlaylistIds(playlist.id);
  const childCount = recommendationPlaylists.filter(
    (item) => item.parent_id === playlist.id,
  ).length;
  const videoCount = recommendations.filter((video) =>
    (video.playlist_ids || []).some((id) => descendants.has(id)),
  ).length;
  const meta = document.createElement("span");
  meta.className = "recommendation-meta";
  meta.textContent = `${playlist.youtube_url ? "YouTube playlist" : "Folder"} · ${childCount} subfolders · ${videoCount} videos`;

  button.append(title, meta);
  button.addEventListener("click", () => {
    selectedPlaylistId = playlist.id;
    recommendationVideosExpanded = false;
    renderRecommendations();
  });
  return button;
}

/**
 *
 * implements:REQ-CE-LIB-001
 */
function renderRecommendationVideo(video, searching) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "recommendation-card";

  const title = document.createElement("span");
  title.className = "recommendation-title";
  title.textContent = video.title;

  const playlistNames = (video.playlist_ids || [])
    .map((id) =>
      getPlaylistPath(id)
        .map((playlist) => playlist.title)
        .join(" › "),
    )
    .filter(Boolean);
  const meta = document.createElement("span");
  meta.className = "recommendation-meta";
  meta.textContent = [
    video.category,
    ...(searching ? playlistNames : []),
    ...(video.tags || []).slice(0, 5),
  ]
    .filter(Boolean)
    .join(" · ");

  button.append(title, meta);
  button.addEventListener("click", () => openRecommendedVideo(video));
  return button;
}

/**
 *
 * implements:REQ-CE-LIB-001
 */
function renderRecommendations() {
  const search = recommendationSearchInput.value.trim().toLowerCase();
  const category = recommendationCategorySelect.value;
  const visiblePlaylistIds = selectedPlaylistId
    ? getDescendantPlaylistIds(selectedPlaylistId)
    : null;

  renderPlaylistBreadcrumb();
  recommendationsList.replaceChildren();

  const folders = search
    ? []
    : recommendationPlaylists.filter(
        (playlist) => (playlist.parent_id || null) === selectedPlaylistId,
      );
  folders.forEach((playlist) =>
    recommendationsList.appendChild(renderPlaylistFolder(playlist)),
  );

  const filteredVideos = recommendations.filter((video) => {
    const playlistNames = (video.playlist_ids || []).flatMap((id) =>
      getPlaylistPath(id).map((playlist) => playlist.title),
    );
    const searchable = [
      video.title,
      video.category,
      video.description,
      ...(video.tags || []),
      ...playlistNames,
    ]
      .join(" ")
      .toLowerCase();
    const inFolder =
      !visiblePlaylistIds ||
      (video.playlist_ids || []).some((id) => visiblePlaylistIds.has(id));
    const ungroupedAtRoot =
      selectedPlaylistId || search || (video.playlist_ids || []).length === 0;
    return (
      inFolder &&
      ungroupedAtRoot &&
      (!category || video.category === category) &&
      searchable.includes(search)
    );
  });

  if (filteredVideos.length) {
    const videoToggle = document.createElement("button");
    videoToggle.type = "button";
    videoToggle.className = "recommendation-video-toggle";
    videoToggle.textContent = `${recommendationVideosExpanded ? "Hide" : "Show"} videos (${filteredVideos.length})`;
    videoToggle.setAttribute(
      "aria-expanded",
      String(recommendationVideosExpanded),
    );
    videoToggle.setAttribute("aria-controls", "recommendation-video-list");

    const videoList = document.createElement("div");
    videoList.id = "recommendation-video-list";
    videoList.className = "recommendation-video-list";
    videoList.hidden = !recommendationVideosExpanded;
    filteredVideos.forEach((video) =>
      videoList.appendChild(renderRecommendationVideo(video, Boolean(search))),
    );
    videoToggle.addEventListener("click", () => {
      recommendationVideosExpanded = !recommendationVideosExpanded;
      videoList.hidden = !recommendationVideosExpanded;
      videoToggle.textContent = `${recommendationVideosExpanded ? "Hide" : "Show"} videos (${filteredVideos.length})`;
      videoToggle.setAttribute(
        "aria-expanded",
        String(recommendationVideosExpanded),
      );
    });

    recommendationsList.append(videoToggle, videoList);
  }

  if (filteredVideos.length || folders.length) {
    recommendationStatus.textContent = `${folders.length} folder${folders.length === 1 ? "" : "s"} · ${filteredVideos.length} video${filteredVideos.length === 1 ? "" : "s"}`;
  } else if (selectedPlaylistId && !search && !category) {
    recommendationStatus.textContent = "This folder is empty.";
  } else if (recommendations.length) {
    recommendationStatus.textContent =
      "No videos or folders match these filters.";
  } else {
    recommendationStatus.textContent =
      "No recommendations yet. Add entries to the extension or server catalog.";
  }
  if (recommendationLoadNote) {
    recommendationStatus.textContent += ` · ${recommendationLoadNote}`;
  }
}

/**
 * Builds an AI prompt without repeating unchanged transcript context.
 *
 * IMPL-sidepanel-buildContextualAiPrompt
 * implements:REQ-CE-CHT-004
 *
 * Args:
 *   prompt (object): Conversation identity, context, preferences, and question.
 * Returns:
 *   string: Formatted initial or follow-up AI prompt.
 * Raises:
 *   None.
 */
function buildContextualAiPrompt(prompt) {
  const {
    identityChanged,
    contextChanged,
    preferences,
    title,
    chapter,
    context,
    question,
  } = prompt;
  if (identityChanged) {
    let response = "";
    if (preferences !== "") {
      response += `My preferences are ${preferences}\n`;
    }

    return (
      response +
      `I am watching YT Video: ${title} at Chapter:${chapter} with context:${context} My Question: ${question}`
    );
  }
  if (contextChanged) return `Context: ${context} Question: ${question}`;
  return `${question}`;
}

/**
 *
 * implements:REQ-CE-LIB-002
 *
 * implements:REQ-CE-LIB-003
 * implements:REQ-SB-SUG-002
 */
async function loadRecommendations() {
  try {
    const bundledResponse = await fetch(
      chrome.runtime.getURL("sidepanel/recommendations.json"),
    );
    if (!bundledResponse.ok) {
      throw new Error(
        `Bundled recommendations returned HTTP ${bundledResponse.status}`,
      );
    }
    const bundledCatalog = normalizeRecommendationCatalog(
      await bundledResponse.json(),
    );

    const stored = await chrome.storage.local.get([
      "serverRecommendationCatalog",
      "recommendationVersion",
    ]);
    let serverCatalog = null;
    if (stored.serverRecommendationCatalog) {
      try {
        serverCatalog = normalizeRecommendationCatalog(
          stored.serverRecommendationCatalog,
        );
      } catch {
        serverCatalog = null;
      }
    }
    recommendationLoadNote = "Bundled catalog loaded";
    try {
      const currentVersion = serverCatalog
        ? stored.recommendationVersion || ""
        : "";
      const serverResponse = await fetch(
        `http://127.0.0.1:8000/api/recommendations?version=${encodeURIComponent(currentVersion)}`,
      );
      if (!serverResponse.ok) {
        throw new Error(
          `Recommendations server returned HTTP ${serverResponse.status}`,
        );
      }
      const syncResponse = await serverResponse.json();
      if (syncResponse.full) {
        serverCatalog = normalizeRecommendationCatalog(syncResponse.catalog);
      } else if (serverCatalog) {
        serverCatalog = applyRecommendationUpdates(
          serverCatalog,
          syncResponse.updates || {},
        );
      } else {
        throw new Error("Server returned a delta without a cached catalog.");
      }
      await chrome.storage.local.set({
        serverRecommendationCatalog: serverCatalog,
        recommendationVersion: syncResponse.version,
      });
      recommendationLoadNote = "Bundled + server catalogs";
    } catch (error) {
      recommendationLoadNote = serverCatalog
        ? `Server unavailable; using cached server catalog (${error.message})`
        : `Server unavailable; using bundled catalog (${error.message})`;
    }

    const catalog = mergeRecommendationCatalogs(
      bundledCatalog,
      ...(serverCatalog ? [serverCatalog] : []),
    );
    recommendations = catalog.videos;
    recommendationPlaylists = catalog.playlists;
    const categories = [
      ...new Set(recommendations.map((video) => video.category)),
    ]
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));
    recommendationCategorySelect.replaceChildren(
      new Option("All categories", ""),
      ...categories.map((category) => new Option(category, category)),
    );
    renderRecommendations();
  } catch (error) {
    recommendationStatus.textContent = `Could not load videos: ${error.message}`;
  }
}

/**
 * Waits for a browser tab to finish loading.
 *
 * IMPL-sidepanel-waitForTabLoad
 * implements:REQ-CE-LIB-008
 * implements:REQ-CE-AIS-007
 *
 * Args:
 *   tabId (number): ID of the tab to wait for.
 * Returns:
 *   Promise<void>.
 * Raises:
 *   Error: If the tab cannot be read or does not load within 30 seconds.
 */
async function waitForTabLoad(tabId) {
  await new Promise((resolve, reject) => {
    let timeout;
    const cleanup = () => {
      chrome.tabs.onUpdated.removeListener(onUpdated);
      clearTimeout(timeout);
    };
    const finish = (error) => {
      cleanup();
      if (error) reject(error);
      else resolve();
    };
    const onUpdated = (updatedTabId, changeInfo) => {
      if (updatedTabId === tabId && changeInfo.status === "complete") {
        finish();
      }
    };

    chrome.tabs.onUpdated.addListener(onUpdated);
    timeout = setTimeout(
      () => finish(new Error("Timed out waiting for the tab to load.")),
      30000,
    );
    chrome.tabs
      .get(tabId)
      .then((tab) => {
        if (tab.status === "complete") finish();
      })
      .catch(finish);
  });
}

/**
 *
 * Opens a recommended video and connects it as the YouTube context source.
 *
 * IMPL-sidepanel-openRecommendedVideo
 * implements:REQ-CE-LIB-008
 * implements:REQ-CE-LIB-010
 *
 * Args:
 *   video (object): Recommended video to open.
 * Returns:
 *   Promise<void>.
 * Raises:
 *   None; failures are reported in the sidepanel status messages.
 */
async function openRecommendedVideo(video) {
  try {
    const tab = await chrome.tabs.create({ url: video.url, active: true });
    if (!tab.id) throw new Error("Chrome did not return a tab ID.");

    boundYtTabId = tab.id;
    cachedVideoTitle = video.title;
    userEditedContext = false;
    await chrome.storage.local.set({
      ytTabId: tab.id,
      ytTabTitle: video.title,
    });
    setYtIndicator("yellow", `Connecting: ${video.title}...`);
    recommendationStatus.textContent = `Opening "${video.title}"...`;

    await waitForTabLoad(tab.id);
    const ping = await sendMessageWithAutoInject(tab.id, { type: "PING" });
    if (!ping) throw new Error("Could not attach the YouTube caption reader.");

    recommendationsSection.open = false;
    recommendationStatus.textContent = `YouTube source: ${video.title}`;
    statusEl.textContent =
      "Recommended video opened and connected as the source.";
    refreshContextBox(true);
  } catch (error) {
    recommendationStatus.textContent = `Could not open video: ${error.message}`;
    statusEl.textContent = `YouTube source error: ${error.message}`;
  }
}

/**
 *
 * implements:REQ-CE-AIS-001
 * implements:REQ-CE-AIS-003
 * implements:REQ-SB-GEN-002
 */
function updateModeUI(mode) {
  tabTargetSection.style.display = mode === "tab" ? "block" : "none";
  ollamaSection.style.display = mode === "ollama" ? "block" : "none";
  apiSection.style.display = mode === "api" ? "block" : "none";

  const tabMode = mode === "tab";
  document.getElementById("chat-thread").style.display = tabMode ? "none" : "";
  document.getElementById("followup-section").style.display = tabMode
    ? "none"
    : "";
  backToYoutubeBtn.textContent = tabMode ? "Back to YouTube" : "Resume YouTube";
  // startQuizBtn.style.display = "block";
  if (tabMode) quizSection.style.display = "none";
  refreshAiIndicator();
}

chrome.storage.local.get(
  [
    "ytTabId",
    "ytTabTitle",
    "aiTabId",
    "aiTabTitle",
    "aiMode",
    "ollamaModel",
    "enableThinking",
    "lookbackSeconds",
    "showContext",
    "apiProvider",
    "apiKeys",
    "apiModels",
    "openaiApiKey",
    "openaiModel",
    "aiConversationSource",
    "aiPreferences",
    "aiUrl",
  ],
  /**
   * implements:REQ-SB-GEN-001
   */ (data) => {
    if (data.ytTabId) {
      boundYtTabId = data.ytTabId;
      cachedVideoTitle = data.ytTabTitle || "YouTube Video";
      if (data.ytTabId) {
        boundYtTabId = data.ytTabId;
        cachedVideoTitle = data.ytTabTitle || "YouTube Video";
        setYtIndicator("yellow", `Connecting: ${cachedVideoTitle}...`);
        refreshContextBox(true);
      }

      refreshContextBox(true);
    }
    if (data.aiTabId) {
      boundAiLabel.dataset.tabId = String(data.aiTabId);
      boundAiLabel.dataset.tabTitle = data.aiTabTitle || `Tab #${data.aiTabId}`;
      aiStatusText.textContent = `Connected: ${boundAiLabel.dataset.tabTitle}`;
    }

    const mode = data.aiMode || "ollama";
    aiModeSelect.value = mode;
    if (data.ollamaModel) ollamaModelInput.value = data.ollamaModel;
    const apiKeys = { ...(data.apiKeys || {}) };
    const apiModels = { ...(data.apiModels || {}) };
    if (data.openaiApiKey && !apiKeys.openai)
      apiKeys.openai = data.openaiApiKey;
    if (data.openaiModel && !apiModels.openai)
      apiModels.openai = data.openaiModel;
    apiProviderSelect.value = API_PROVIDERS[data.apiProvider]
      ? data.apiProvider
      : "openai";
    updateApiProviderUI(apiKeys, apiModels);
    if (data.openaiApiKey || data.openaiModel) {
      chrome.storage.local.set({ apiKeys, apiModels });
    }
    thinkingCheckbox.checked = Boolean(data.enableThinking);
    if (data.lookbackSeconds) {
      slider.value = data.lookbackSeconds;
      sliderVal.textContent = data.lookbackSeconds;
    }
    setShowContext(data.showContext !== false);
    initializeAiPreferences(data.aiPreferences || "");
    initializeAiUrl(data.aiUrl || DEFAULT_AI_URL);
    aiConversationStarted = data.aiConversationSource === getAiSourceIdentity();
    updateModeUI(mode);
  },
);

recommendationSearchInput.addEventListener("input", renderRecommendations);
recommendationCategorySelect.addEventListener("change", renderRecommendations);
playlistBackButton.addEventListener(
  "click",
  /**
   * implements:REQ-CE-LIB-001
   */ () => {
    const current = recommendationPlaylists.find(
      /**
       * implements:REQ-CE-LIB-001
       */ (playlist) => playlist.id === selectedPlaylistId,
    );
    selectedPlaylistId = current?.parent_id || null;
    recommendationVideosExpanded = false;
    renderRecommendations();
  },
);
voiceInputButton.addEventListener("click", handleVoiceInputClick);
followupVoiceInputButton.addEventListener("click", handleVoiceInputClick);
if (!getSpeechRecognitionConstructor()) {
  voiceInputButton.disabled = true;
  followupVoiceInputButton.disabled = true;
  questionVoiceControls.status.textContent =
    "Voice input is not supported by this browser.";
  followupVoiceControls.status.textContent =
    "Voice input is not supported by this browser.";
}
loadRecommendations();

/**
 *
 * Resets the active AI conversation state and saves the newly selected AI mode.
 *
 * Implements: REQ-CE-AIS-001
 */
function handleAiModeChange() {
  aiConversationStarted = false;
  chrome.storage.local.set({
    aiConversationSource: "",
    aiMode: aiModeSelect.value,
  });
  updateModeUI(aiModeSelect.value);
}

aiModeSelect.addEventListener("change", handleAiModeChange);

ollamaModelInput.addEventListener("input", () =>
  chrome.storage.local.set({ ollamaModel: ollamaModelInput.value.trim() }),
);

thinkingCheckbox.addEventListener("change", () =>
  chrome.storage.local.set({ enableThinking: thinkingCheckbox.checked }),
);

apiProviderSelect.addEventListener("change", async () => {
  const { apiKeys = {}, apiModels = {} } = await chrome.storage.local.get([
    "apiKeys",
    "apiModels",
  ]);
  aiConversationStarted = false;
  await chrome.storage.local.set({
    apiProvider: apiProviderSelect.value,
    aiConversationSource: "",
  });
  updateApiProviderUI(apiKeys, apiModels);
  refreshAiIndicator();
});
/**
 *
 * Saves the API key for the active provider and refreshes the AI status indicator.
 *
 * Implements: REQ-CE-AIS-004
 *
 * @returns {Promise<void>}
 */
async function handleApiKeyInput() {
  const { apiKeys = {} } = await chrome.storage.local.get("apiKeys");
  apiKeys[apiProviderSelect.value] = apiKeyInput.value.trim();
  await chrome.storage.local.set({ apiKeys });
  refreshAiIndicator();
}

/**
 *
 * Saves the custom model name for the active provider, resets conversation state, and refreshes the indicator.
 *
 * Implements: REQ-CE-AIS-004
 *
 * @returns {Promise<void>}
 */
async function handleApiModelInput() {
  const { apiModels = {} } = await chrome.storage.local.get("apiModels");
  apiModels[apiProviderSelect.value] = apiModelInput.value.trim();
  aiConversationStarted = false;
  await chrome.storage.local.set({ apiModels, aiConversationSource: "" });
  refreshAiIndicator();
}

/**
 *
 * Toggles the API key input field between plain text and masked password visibility.
 *
 * Implements: REQ-CE-AIS-004
 */
function handleShowApiKeyToggle() {
  apiKeyInput.type = showApiKeyCheckbox.checked ? "text" : "password";
}

/**
 *
 * Resets the active AI conversation state and refreshes the indicator when the Ollama model changes.
 *
 * Implements: REQ-CE-AIS-003
 */
function handleOllamaModelChange() {
  aiConversationStarted = false;
  chrome.storage.local.set({ aiConversationSource: "" });
  refreshAiIndicator();
}

apiKeyInput.addEventListener("input", handleApiKeyInput);
apiModelInput.addEventListener("input", handleApiModelInput);
showApiKeyCheckbox.addEventListener("change", handleShowApiKeyToggle);
ollamaModelInput.addEventListener("change", handleOllamaModelChange);

/**
 *
 * Connects the active YouTube tab as the context source.
 *
 * IMPL-sidepanel-bindYouTubeTab
 * implements:REQ-CE-VIS-001
 * implements:REQ-CE-LIB-010
 *
 * Args:
 *   None.
 * Returns:
 *   Promise<void>.
 * Raises:
 *   Error: If a Chrome tab or storage operation fails.
 */
async function bindYouTubeTab() {
  remoteLog("sidepanel.js", "Binding YT");
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !tab.url?.includes("youtube.com")) {
    statusEl.textContent = "Switch to a YouTube tab first.";
    return;
  }
  boundYtTabId = tab.id;
  cachedVideoTitle = tab.title || "YouTube Video";
  userEditedContext = false;

  await chrome.storage.local.set({
    ytTabId: tab.id,
    ytTabTitle: cachedVideoTitle,
  });
  setYtIndicator("yellow", `Connecting: ${cachedVideoTitle}...`);
  statusEl.textContent = "YouTube tab connected! Checking captions...";
  const pingRes = await sendMessageWithAutoInject(tab.id, { type: "PING" });
  if (!pingRes) {
    setYtIndicator("red", "Failed to attach to YouTube tab — refresh page");
    return;
  }
  recommendationsSection.open = false;
  refreshContextBox(true);
}

document
  .getElementById("bind-yt-btn")
  .addEventListener("click", bindYouTubeTab);

/**
 * Checks whether a URL belongs to a supported browser-based AI destination.
 *
 * IMPL-sidepanel-isAiWebTab
 * implements:REQ-CE-AIS-002
 *
 * Args:
 *   tabUrl (string): URL of the active browser tab.
 * Returns:
 *   boolean: Whether the URL is a supported AI destination.
 * Raises:
 *   None.
 */
function isAiWebTab(tabUrl) {
  let url;
  try {
    url = new URL(tabUrl);
  } catch {
    return false;
  }
  if (url.origin === new URL(aiUrl).origin) return true;
  if (url.protocol !== "https:") return false;

  const host = url.hostname.toLowerCase();
  const supportedHosts = [
    "chatgpt.com",
    "gemini.google.com",
    "claude.ai",
    "grok.com",
  ];
  if (
    supportedHosts.some(
      (supportedHost) =>
        host === supportedHost || host.endsWith(`.${supportedHost}`),
    )
  ) {
    return true;
  }
  if (
    (host === "x.com" || host.endsWith(".x.com")) &&
    /^\/(i\/)?grok(?:\/|$)/.test(url.pathname)
  ) {
    return true;
  }
  return (
    (host === "google.com" || host === "www.google.com") &&
    url.pathname === "/search" &&
    url.searchParams.get("udm") === "50"
  );
}

/**
 * Saves an AI tab as the configured source and updates its connection indicator.
 *
 * IMPL-sidepanel-connectAiTab
 * implements:REQ-CE-AIS-002
 * implements:REQ-CE-AIS-007
 *
 * Args:
 *   tab (object): Connected browser tab.
 * Returns:
 *   Promise<object>: Connected tab ID and title.
 * Raises:
 *   Error: If the tab has no ID or storage cannot save the connection.
 */
async function connectAiTab(tab) {
  if (!tab?.id) throw new Error("Chrome did not return an AI tab ID.");

  const tabTitle = tab.title || "AI Tab";
  await chrome.storage.local.set({
    aiTabId: tab.id,
    aiTabTitle: tabTitle,
    aiConversationSource: "",
  });
  boundAiLabel.dataset.tabId = String(tab.id);
  boundAiLabel.dataset.tabTitle = tabTitle;
  aiConversationStarted = false;
  setAiIndicator("yellow", `Connected: ${tabTitle}`);
  return { id: tab.id, title: tabTitle };
}

/**
 * Opens and connects a tab at the preferred AI URL after it finishes loading.
 *
 * IMPL-sidepanel-createAndBindAiTab
 * implements:REQ-CE-AIS-007
 *
 * Args:
 *   None.
 * Returns:
 *   Promise<object>: Connected tab ID and title.
 * Raises:
 *   Error: If tab creation, loading, or connection fails.
 */
async function createAndBindAiTab() {
  const createdTab = await chrome.tabs.create({
    url: aiUrl,
    active: true,
  });
  if (!createdTab?.id) throw new Error("Chrome did not return an AI tab ID.");

  await waitForTabLoad(createdTab.id);
  const loadedTab = await chrome.tabs.get(createdTab.id);
  return connectAiTab(loadedTab);
}

/**
 * Connects to the active AI tab or opens the preferred AI URL as a fallback.
 *
 * IMPL-sidepanel-bindAiTab
 * implements:REQ-CE-AIS-002
 *
 * Args:
 *   None.
 * Returns:
 *   Promise<void>.
 * Raises:
 *   None; tab and storage failures are reported in the sidepanel status.
 */
async function bindAiTab() {
  try {
    const hasPermission = await requestAiUrlPermission();
    if (!hasPermission) {
      statusEl.textContent =
        "Grant site access to connect the preferred AI website.";
      return;
    }
    const [activeTab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });
    const connectedTab =
      activeTab?.id && isAiWebTab(activeTab.url || "")
        ? await connectAiTab(activeTab)
        : await createAndBindAiTab();
    statusEl.textContent = "AI tab connected.";
    return connectedTab;
  } catch (error) {
    statusEl.textContent = `Could not connect an AI tab: ${error.message}`;
  }
}

document.getElementById("bind-ai-btn").addEventListener("click", bindAiTab);

/**
 * Builds the initial request for a question and routes it to the selected AI provider.
 *
 * IMPL-sidepanel-askQuestion
 * implements:REQ-CE-CHT-001
 * implements:REQ-CE-CHT-002
 * implements:REQ-CE-CHT-003
 * implements:REQ-CE-CHT-004
 * implements:REQ-CE-CHT-008
 * implements:REQ-CE-SET-004
 * implements:REQ-CE-AIS-007
 *
 * Args:
 *   None.
 * Returns:
 *   Promise<void>.
 * Raises:
 *   None; operation errors are reported in the sidepanel status.
 */
async function askQuestion() {
  if (activeSpeechRecognition) {
    stopVoiceInput();
    statusEl.textContent =
      "Finishing voice input. Click Pause Video & Ask AI again after transcription.";
    return;
  }
  const question = questionInput.value.trim();
  if (!question) {
    statusEl.textContent = "Type a question first.";
    questionInput.focus();
    return;
  }
  if (!boundYtTabId)
    return (statusEl.textContent = "Connect a YouTube tab first.");

  const mode = aiModeSelect.value;
  if (mode === "tab" && !boundAiLabel.dataset.tabId) {
    try {
      const hasPermission = await requestAiUrlPermission();
      if (!hasPermission) {
        statusEl.textContent =
          "Grant site access to open the preferred AI website.";
        return;
      }
    } catch (error) {
      statusEl.textContent = `Could not request AI website access: ${error.message}`;
      return;
    }
  }
  const provider = apiProviderSelect.value;
  const providerSettings = getApiProviderSettings(provider);
  const model =
    mode === "api"
      ? apiModelInput.value.trim() || providerSettings.model
      : ollamaModelInput.value.trim() || "qwen3.5:4b";
  let {
    aiTabId,
    aiTabTitle,
    apiKeys = {},
  } = await chrome.storage.local.get(["aiTabId", "aiTabTitle", "apiKeys"]);
  if (mode === "tab" && !aiTabId) {
    statusEl.textContent = "Opening an AI tab...";
    try {
      const connectedTab = await createAndBindAiTab();
      aiTabId = connectedTab.id;
      aiTabTitle = connectedTab.title;
    } catch (error) {
      statusEl.textContent = `Could not open an AI tab: ${error.message}`;
      return;
    }
  }
  if (mode === "api" && !(apiKeys[provider] || apiKeyInput.value.trim()))
    return (statusEl.textContent = `Enter a ${providerSettings.name} API key first.`);

  const res = await sendMessageWithAutoInject(boundYtTabId, {
    type: "PAUSE_AND_GET_CONTEXT",
    lookbackSeconds: Number(slider.value),
  });
  if (!res) return (statusEl.textContent = "Could not connect to YouTube tab.");

  if (!userEditedContext) {
    contextBox.value = res.cleanText || "";
    chunkCountEl.textContent = `(${res.count} chunks)`;
  }

  const title = res.title || cachedVideoTitle;
  const chapter = res.chapter || "No chapter detected";
  const videoId = res.videoId || "";
  const cleanContext =
    contextBox.value
      .replace(/[\r\n]+/g, " ")
      .replace(/\s+/g, " ")
      .trim() || "(No captions captured)";
  const cleanQuestion = question
    .replace(/[\r\n]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const cachedIdentity = await getCachedContextIdentity();
  const contextProvider =
    mode === "tab"
      ? String(aiTabId)
      : mode === "api"
        ? `${provider}:${model}`
        : model;
  const identityChanged =
    !cachedIdentity.aiContextVideoId ||
    (videoId
      ? cachedIdentity.aiContextVideoId !== videoId
      : cachedIdentity.aiContextTitle !== title) ||
    cachedIdentity.aiContextChapter !== chapter ||
    cachedIdentity.aiContextMode !== mode ||
    cachedIdentity.aiContextProvider !== contextProvider ||
    cachedIdentity.aiContextPreferences !== aiPreferences;
  const contextChanged = cleanContext !== cachedIdentity.aiContextText;
  const finalPrompt = buildContextualAiPrompt({
    identityChanged,
    contextChanged,
    preferences: aiPreferences,
    title,
    chapter,
    context: cleanContext,
    question: cleanQuestion,
  });
  await cacheContextIdentity({
    videoId,
    title,
    chapter,
    context: cleanContext,
    mode,
    provider: contextProvider,
    preferences: aiPreferences,
  });

  userEditedContext = false;
  if (mode !== "tab") {
    if (identityChanged) clearChatThread();
    appendUserBubble(question);
  }
  navigator.clipboard.writeText(finalPrompt).catch(() => {});
  setAiIndicator(
    "yellow",
    `Sending to ${mode === "api" ? providerSettings.name : mode === "ollama" ? "Ollama" : aiTabTitle || "AI tab"}...`,
  );
  statusEl.textContent =
    mode === "tab"
      ? "Video paused. Pasting prompt into the AI tab..."
      : "Video paused. Sending directly to AI...";

  chrome.runtime.sendMessage({
    type: identityChanged ? "OPEN_AI_WITH_PROMPT" : "FOLLOW_UP_PROMPT",
    provider: aiTabTitle || "AI Tab",
    mode,
    apiProvider: provider,
    model,
    enableThinking: thinkingCheckbox.checked,
    apiKey: apiKeys[provider] || apiKeyInput.value.trim(),
    prompt: finalPrompt,
  });
}

document.getElementById("ask-btn").addEventListener("click", askQuestion);

/**
 * implements:REQ-SB-GEN-001
 */
// function parseQuizText(text) {
//   const cleaned = text
//     .replace(/```(?:text|tsv|csv)?/gi, "")
//     .replace(/```/g, "")
//     .trim();

//   return cleaned
//     .split(/\r?\n/)
//     .map(
//       /**
//        * implements:REQ-SB-GEN-001
//        */ (line) => line.trim(),
//     )
//     .filter(Boolean)
//     .map(
//       /**
//        * implements:REQ-SB-GEN-001
//        */ (line) => line.split("\t"),
//     )
//     .filter(
//       /**
//        * implements:REQ-SB-GEN-001
//        */ (fields) => fields.length >= 6,
//     )
//     .map(
//       /**
//        * implements:REQ-SB-GEN-001
//        */ (fields) => ({
//         question: fields[0].replace(/^Q\d*[:.)\s-]*/i, "").trim(),
//         options: fields.slice(1, 5).map(
//           /**
//            * implements:REQ-SB-GEN-001
//            */ (option) => option.trim(),
//         ),
//         answer: fields[5]
//           .trim()
//           .toUpperCase()
//           .replace(/[^A-D]/g, "")
//           .slice(0, 1),
//         explanation: fields[6]?.trim() || "",
//       }),
//     )
//     .filter(
//       /**
//        * implements:REQ-SB-GEN-001
//        */ (item) =>
//         item.question &&
//         item.options.length === 4 &&
//         item.options.every(Boolean) &&
//         /^[A-D]$/.test(item.answer),
//     );
// }

/**
 * implements:REQ-SB-GEN-001
 */
// function renderQuizQuestion() {
//   quizAnswered = false;
//   quizFeedback.textContent = "";
//   quizNextBtn.style.display = "none";

//   if (quizIndex >= quizQuestions.length) {
//     quizProgress.textContent = `Quiz complete`;
//     quizQuestion.textContent = `Score: ${quizScore} / ${quizQuestions.length}`;
//     quizOptions.innerHTML =
//       '<button id="quiz-restart-btn" class="secondary-btn">Start Another Quiz</button>';
//     quizFeedback.textContent =
//       quizScore === quizQuestions.length
//         ? "Perfect score!"
//         : "Review the explanations and try again.";
//     document
//       .getElementById("quiz-restart-btn")
//       .addEventListener("click", startQuiz);
//     return;
//   }

//   const item = quizQuestions[quizIndex];
//   quizProgress.textContent = `Question ${quizIndex + 1} of ${quizQuestions.length}`;
//   quizQuestion.textContent = item.question;
//   quizOptions.innerHTML = "";

//   item.options.forEach(
//     /**
//      * implements:REQ-SB-GEN-001
//      */ (option, optionIndex) => {
//       const letter = String.fromCharCode(65 + optionIndex);
//       const label = document.createElement("label");
//       label.className = "quiz-option";
//       label.innerHTML = `<input type="radio" name="quiz-answer" value="${letter}" /><span><strong>${letter})</strong> ${option}</span>`;
//       label.querySelector("input").addEventListener(
//         "change",
//         /**
//          * implements:REQ-SB-GEN-001
//          */ () => {
//           if (quizAnswered) return;
//           quizAnswered = true;
//           const correct = letter === item.answer;
//           if (correct) quizScore++;

//           quizOptions.querySelectorAll(".quiz-option").forEach(
//             /**
//              * implements:REQ-SB-GEN-001
//              */ (optionLabel) => {
//               const radio = optionLabel.querySelector("input");
//               if (radio.value === item.answer)
//                 optionLabel.classList.add("correct");
//               if (radio.checked && !correct)
//                 optionLabel.classList.add("incorrect");
//               radio.disabled = true;
//             },
//           );

//           quizFeedback.textContent = `${correct ? "Correct." : `Incorrect. The answer is ${item.answer}.`}${item.explanation ? ` ${item.explanation}` : ""}`;
//           quizNextBtn.style.display = "block";
//         },
//       );
//       quizOptions.appendChild(label);
//     },
//   );
// }

/**
 * implements:REQ-SB-GEN-001
 */
// async function startQuiz() {
//   if (!boundYtTabId) {
//     statusEl.textContent = "Connect a YouTube tab first.";
//     return;
//   }

//   const res = await sendMessageWithAutoInject(boundYtTabId, {
//     type: "PAUSE_AND_GET_CONTEXT",
//     lookbackSeconds: Number(slider.value),
//   });
//   if (!res) {
//     statusEl.textContent = "Could not connect to YouTube tab.";
//     return;
//   }

//   const title = res.title || cachedVideoTitle;
//   const chapter = res.chapter || "No chapter detected";
//   const cleanContext =
//     ((userEditedContext ? contextBox.value : res.cleanText) || "")
//       .replace(/[\r\n]+/g, " ")
//       .replace(/\s+/g, " ")
//       .trim() || "(No captions captured)";

//   quizQuestions = [];
//   quizIndex = 0;
//   quizScore = 0;
//   quizSection.style.display = "block";
//   document.getElementById("chat-thread").style.display = "none";
//   document.getElementById("followup-section").style.display = "none";
//   quizProgress.textContent = "Generating quiz...";
//   quizQuestion.textContent = "";
//   quizOptions.innerHTML = "";
//   quizFeedback.textContent = "";
//   statusEl.textContent = "Generating quiz...";

//   try {
//     const tab = await chrome.tabs.get(boundYtTabId);
//     const youtubeUrl = tab.url || "";
//     if (
//       !youtubeUrl.includes("youtube.com") &&
//       !youtubeUrl.includes("youtu.be")
//     ) {
//       quizProgress.textContent = "Could not load quiz";
//       quizQuestion.textContent =
//         "The bound tab does not contain a YouTube URL.";
//       return;
//     }

//     const response = await fetch("http://127.0.0.1:8000/api/quiz", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({
//         youtube_url: youtubeUrl,
//         chapter,
//         context: cleanContext,
//       }),
//     });

//     if (!response.ok) {
//       throw new Error(`Quiz server returned HTTP ${response.status}`);
//     }

//     const payload = await response.json();
//     quizQuestions = parseQuizText(payload.quiz_tsv || "");
//     if (!quizQuestions.length) {
//       quizProgress.textContent = "Could not load quiz";
//       quizQuestion.textContent =
//         "The server did not return the required TSV quiz format.";
//       quizOptions.innerHTML = "";
//       quizFeedback.textContent = "";
//       return;
//     }

//     quizRequestPending = false;
//     quizIndex = 0;
//     quizScore = 0;
//     statusEl.textContent = payload.cached ? "Quiz loaded." : "Quiz generated.";
//     renderQuizQuestion();
//   } catch (error) {
//     quizRequestPending = false;
//     quizProgress.textContent = "Could not load quiz";
//     quizQuestion.textContent =
//       "Start the local API server on http://127.0.0.1:8000.";
//     quizOptions.innerHTML = "";
//     quizFeedback.textContent = error.message;
//     statusEl.textContent = `Quiz error: ${error.message}`;
//   }
// }

// startQuizBtn.addEventListener("click", startQuiz);

// quizNextBtn.addEventListener(
//   "click", () => {
//     quizIndex++;
//     renderQuizQuestion();
//   },
// );

/**
 * Builds and routes a follow-up request, starting a new conversation if its context changed.
 *
 * IMPL-sidepanel-sendFollowUp
 * implements:REQ-CE-CHT-010
 * implements:REQ-CE-CHT-004
 * implements:REQ-CE-SET-004
 *
 * Args:
 *   suggestedPrompt (string): Optional prompt supplied by a suggested action.
 * Returns:
 *   Promise<void>.
 * Raises:
 *   None; operation errors are reported in the sidepanel status.
 */
async function sendFollowUp(suggestedPrompt = "") {
  if (aiModeSelect.value === "tab") return;
  const text = suggestedPrompt || followupInput.value.trim();
  if (!text) return;
  if (!suggestedPrompt) followupInput.value = "";
  const mode = aiModeSelect.value;
  const provider = apiProviderSelect.value;
  const providerSettings = getApiProviderSettings(provider);
  const model =
    mode === "api"
      ? apiModelInput.value.trim() || providerSettings.model
      : ollamaModelInput.value.trim() || "qwen3.5:4b";
  const sourceProvider = mode === "api" ? `${provider}:${model}` : model;
  const cached = await getCachedContextIdentity();
  let title = cached.aiContextTitle || cachedVideoTitle;
  let chapter = cached.aiContextChapter || "No chapter detected";
  let videoId = cached.aiContextVideoId || "";
  let context = cached.aiContextText || "(No captions captured)";

  if (boundYtTabId) {
    const res = await sendMessageWithAutoInject(boundYtTabId, {
      type: "GET_CONTEXT",
      lookbackSeconds: Number(slider.value),
    });
    if (res) {
      title = res.title || title;
      chapter = res.chapter || "No chapter detected";
      videoId = res.videoId || "";
      context =
        (res.cleanText || "")
          .replace(/[\r\n]+/g, " ")
          .replace(/\s+/g, " ")
          .trim() || "(No captions captured)";
    }
  }

  const identityChanged =
    !cached.aiContextVideoId ||
    (videoId
      ? cached.aiContextVideoId !== videoId
      : cached.aiContextTitle !== title) ||
    cached.aiContextChapter !== chapter ||
    cached.aiContextMode !== mode ||
    cached.aiContextProvider !== sourceProvider ||
    cached.aiContextPreferences !== aiPreferences;
  const contextChanged = context !== cached.aiContextText;
  if (identityChanged || contextChanged) {
    await cacheContextIdentity({
      videoId,
      title,
      chapter,
      context,
      mode,
      provider: sourceProvider,
      preferences: aiPreferences,
    });
  }
  const prompt = buildContextualAiPrompt({
    identityChanged,
    contextChanged,
    preferences: aiPreferences,
    title,
    chapter,
    context,
    question: text,
  });
  if (identityChanged) clearChatThread();
  appendUserBubble(text);
  const { apiKeys = {} } = await chrome.storage.local.get("apiKeys");
  setAiIndicator(
    "yellow",
    `Sending to ${mode === "api" ? providerSettings.name : "Ollama"}...`,
  );
  chrome.runtime.sendMessage({
    type: identityChanged ? "OPEN_AI_WITH_PROMPT" : "FOLLOW_UP_PROMPT",
    mode,
    apiProvider: provider,
    model,
    enableThinking: thinkingCheckbox.checked,
    apiKey: apiKeys[provider] || apiKeyInput.value.trim(),
    prompt,
  });
}

document.getElementById("followup-btn").addEventListener("click", sendFollowUp);

/**
 *
 * Populates the main question input with a quick-prompt preset and submits it.
 *
 * Implements: REQ-CE-CHT-012
 *
 * @param {MouseEvent} event - Click event from a `.quick-prompt-btn` button.
 */
function handleQuickPromptClick(event) {
  const button = event.currentTarget;
  questionInput.value = button.dataset.prompt || "";
  document.getElementById("ask-btn").click();
}

/**
 *
 * Submits the follow-up message when the user presses Enter inside the follow-up input.
 *
 * IMPL-sidepanel-handleFollowupKeydown
 * implements:REQ-CE-CHT-014
 *
 * Args:
 *   event (KeyboardEvent): Keydown event from `followupInput`.
 * Returns:
 *   None.
 * Raises:
 *   None.
 *
 * @param {KeyboardEvent} event - Keydown event from `followupInput`.
 */
function handleFollowupKeydown(event) {
  if (event.key !== "Enter" || event.repeat || event.isComposing) return;
  event.preventDefault();
  sendFollowUp();
}

/**
 * Submits the main question when Enter is pressed; Shift+Enter inserts a newline.
 *
 * IMPL-sidepanel-handleQuestionKeydown
 * implements:REQ-CE-CHT-014
 *
 * Args:
 *   event (KeyboardEvent): Keydown event from `questionInput`.
 * Returns:
 *   None.
 * Raises:
 *   None.
 */
function handleQuestionKeydown(event) {
  if (
    event.key !== "Enter" ||
    event.shiftKey ||
    event.repeat ||
    event.isComposing
  )
    return;
  event.preventDefault();
  askQuestion();
}

document.querySelectorAll(".quick-prompt-btn").forEach((button) => {
  button.addEventListener("click", handleQuickPromptClick);
});

followupInput.addEventListener("keydown", handleFollowupKeydown);
questionInput.addEventListener("keydown", handleQuestionKeydown);

/**
 *
 * implements:REQ-CE-CHT-007
 */
async function returnToYouTube() {
  const { ytTabId } = await chrome.storage.local.get(["ytTabId"]);
  if (!ytTabId) {
    statusEl.textContent = "No YouTube tab is connected.";
    return;
  }

  questionInput.value = "";
  await chrome.tabs.update(ytTabId, { active: true });
  const resumed = await sendMessageWithAutoInject(ytTabId, {
    type: "RESUME_VIDEO",
  });
  if (!resumed?.ok) {
    statusEl.textContent =
      "Returned to YouTube, but could not resume playback.";
    return;
  }
  statusEl.textContent = "Returned to YouTube and resumed playback.";
}

backToYoutubeBtn.addEventListener("click", returnToYouTube);

/**
 *
 * Updates the UI status label and AI connection badge based on an incoming status message.
 *
 * Implements: REQ-CE-AIS-005
 *
 * @param {string} statusText - Status text received from the AI worker.
 */
function handleAiStatusMessage(statusText) {
  statusEl.textContent = statusText;
  const normalized = (statusText || "").toLowerCase();

  if (
    normalized.includes("error") ||
    normalized.includes("failed") ||
    normalized.includes("could not")
  ) {
    setAiIndicator("red", statusText);
  } else if (normalized.includes("prompt pasted into")) {
    aiConversationStarted = true;
    chrome.storage.local.set({
      aiConversationSource: getAiSourceIdentity(),
    });
    setAiIndicator("green", statusText);
  } else if (!aiConversationStarted) {
    setAiIndicator("yellow", statusText);
  }
}

// /**
//  * Parses a completed quiz response and renders the first question or an error state.
//  *
//  * Implements: REQ-XXX
//  *
//  * @param {string} rawAnswer - Raw TSV quiz output from the AI model.
//  */
// function handleQuizResult(rawAnswer) {
//   quizRequestPending = false;
//   quizQuestions = parseQuizText(rawAnswer || "");

//   if (!quizQuestions.length) {
//     quizProgress.textContent = "Could not load quiz";
//     quizQuestion.textContent =
//       "The AI did not return the required TSV format. Start the quiz again.";
//     quizOptions.innerHTML = "";
//     quizFeedback.textContent = "";
//     return;
//   }

//   quizIndex = 0;
//   quizScore = 0;
//   renderQuizQuestion();
// }

/**
 *
 * Processes an incoming AI response message for either quiz mode or chat bubbles.
 *
 * implements: REQ-XXX
 *
 * @param {Object} msg - The AI_RESULT runtime message payload.
 */
function handleAiResultMessage(msg) {
  statusEl.textContent = msg.header || "Answer:";
  aiConversationStarted = true;
  chrome.storage.local.set({ aiConversationSource: getAiSourceIdentity() });
  refreshAiIndicator();

  // if (msg.quiz) {
  //   if (!msg.isFinal) return;
  //   handleQuizResult(msg.answer || "");
  //   return;
  // }

  updateOrCreateAiBubble(
    msg.answer || "",
    msg.thinking || "",
    Boolean(msg.isFinal),
  );
}

/**
 *
 * Routes incoming runtime messages from the AI worker to the sidepanel UI handlers.
 * implements: REQ-CE-CHT-007
 * implements: REQ-CE-CHT-008
 * @param {Object} msg - Incoming extension runtime message.
 */
function handleSidepanelRuntimeMessage(msg) {
  if (msg.type === "AI_STATUS") {
    handleAiStatusMessage(msg.text);
  } else if (msg.type === "AI_RESULT") {
    handleAiResultMessage(msg);
  }
}

chrome.runtime.onMessage.addListener(handleSidepanelRuntimeMessage);
