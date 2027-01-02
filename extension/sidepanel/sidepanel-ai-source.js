// implements:REQ-L2-AI-SOURCE-CONFIG-001
// implements:REQ-L2-AI-SOURCE-STATUS-001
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
 * implements:REQ-L2-AI-SOURCE-CONFIG-001
 */
function getApiProviderSettings(provider = apiProviderSelect.value) {
  return API_PROVIDERS[provider] || API_PROVIDERS.openai;
}

/**
 *
 * implements:REQ-L2-AI-SOURCE-CONFIG-001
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

/**
 * implements:REQ-L2-AI-SOURCE-STATUS-001
 * implements:REQ-L2-AI-SOURCE-STATUS-002
 * implements:REQ-L2-AI-SOURCE-STATUS-003
 */
function getAiSourceIdentity() {
  if (aiModeSelect.value === "tab") {
    return `tab:${boundAiLabel.dataset.tabId || ""}`;
  }
  if (aiModeSelect.value === "api") {
    return `api:${apiProviderSelect.value}:${apiModelInput.value.trim()}`;
  }
  return `ollama:${ollamaModelInput.value.trim() || "qwen3.5:4b"}`;
}

/**
 * implements:REQ-L2-AI-SOURCE-STATUS-001
 * implements:REQ-L2-AI-SOURCE-STATUS-002
 * implements:REQ-L2-AI-SOURCE-STATUS-003
 */
function setAiIndicator(state, message) {
  boundAiLabel.classList.remove("badge-red", "badge-yellow", "badge-green");
  boundAiLabel.classList.add(`badge-${state}`);
  aiStatusText.textContent = message;
}

/**
 * implements:REQ-L2-AI-SOURCE-STATUS-001
 * implements:REQ-L2-AI-SOURCE-STATUS-002
 * implements:REQ-L2-AI-SOURCE-STATUS-003
 */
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

