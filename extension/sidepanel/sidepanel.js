// implements:REQ-L3-AI-SOURCE-CONFIG-001
// implements:REQ-L3-AI-SOURCE-CONFIG-003
// implements:REQ-L3-AI-SOURCE-CONFIG-002
// implements:REQ-L3-SP-CATALOG-INITIALIZATION-001
// implements:REQ-L3-SP-CATALOG-HIERARCHY-001
// implements:REQ-L3-SP-CATALOG-SEARCH-001
// implements:REQ-L3-SP-CONTEXT-VISIBILITY-001
// implements:REQ-L3-SP-VOICE-INPUT-001
// implements:REQ-L3-SP-VOICE-INPUT-002
// implements:REQ-L3-SP-VOICE-INPUT-003
// implements:REQ-L3-AI-SOURCE-STATUS-001
/**
 *
 * implements:REQ-L3-AI-SOURCE-CONFIG-001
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
  (data) => {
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
   * implements:REQ-L3-SP-CATALOG-HIERARCHY-001
   */ () => {
    const current = recommendationPlaylists.find(
      /**
       * implements:REQ-L3-SP-CATALOG-HIERARCHY-001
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
 * implements:REQ-L3-AI-SOURCE-CONFIG-001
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
 * implements:REQ-L3-AI-SOURCE-CONFIG-002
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
 * implements:REQ-L3-AI-SOURCE-CONFIG-002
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
 * implements:REQ-L3-AI-SOURCE-CONFIG-002
 */
function handleShowApiKeyToggle() {
  apiKeyInput.type = showApiKeyCheckbox.checked ? "text" : "password";
}

/**
 *
 * Resets the active AI conversation state and refreshes the indicator when the Ollama model changes.
 *
 * implements:REQ-L3-AI-SOURCE-CONFIG-001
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
 * IMPL-extension/sidepanel/sidepanel.js/bindYouTubeTab
 * implements:REQ-L3-SP-YOUTUBE-TAB-BINDING-001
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
 * IMPL-extension/sidepanel/sidepanel.js/isAiWebTab
 * implements:REQ-L3-AI-SOURCE-CONFIG-003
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
 * IMPL-extension/sidepanel/sidepanel.js/connectAiTab
 * implements:REQ-L3-AI-SOURCE-CONFIG-003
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
 * IMPL-extension/sidepanel/sidepanel.js/createAndBindAiTab
 * implements:REQ-L3-AI-SOURCE-CONFIG-004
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
 * IMPL-extension/sidepanel/sidepanel.js/bindAiTab
 * implements:REQ-L3-AI-SOURCE-CONFIG-003
 * implements:REQ-L3-AI-SOURCE-CONFIG-004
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
