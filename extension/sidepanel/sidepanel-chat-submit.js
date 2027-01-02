// implements:REQ-L2-AI-SOURCE-CONFIG-004
// implements:REQ-L2-SP-CONTEXT-PROMPT-001
// implements:REQ-L2-SP-CONTEXT-PROMPT-002
// implements:REQ-L2-SP-ENTER-SUBMISSION-001
// implements:REQ-L2-SP-ENTER-SUBMISSION-002
// implements:REQ-L2-SP-FOLLOW-UP-SUBMISSION-001
// implements:REQ-L2-SP-PAUSE-SUBMISSION-001
// implements:REQ-L2-SP-QUESTION-CLEAR-001
// implements:REQ-L2-SP-QUESTION-VALIDATION-001
// implements:REQ-L2-SP-YOUTUBE-TAB-BINDING-001
// implements:REQ-L2-SP-QUICK-PROMPT-001
/**
 * Builds the initial request for a question and routes it to the selected AI provider.
 *
 * IMPL-extension/sidepanel/sidepanel-chat-submit.js/askQuestion
 * implements:REQ-L2-SP-QUESTION-VALIDATION-001
 * implements:REQ-L2-SP-PAUSE-SUBMISSION-001
 * implements:REQ-L2-SP-ENTER-SUBMISSION-001
 * implements:REQ-L2-SP-QUICK-PROMPT-001
 * implements:REQ-L2-SP-CONTEXT-PROMPT-001
 * implements:REQ-L2-AI-SOURCE-CONFIG-004
 * implements:REQ-L2-SP-YOUTUBE-TAB-BINDING-001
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
  remoteLog("sidepanel-chat", "question start");
  const question = questionInput.value.trim();
  if (!question) {
    statusEl.textContent = "Type a question first.";
    questionInput.focus();
    return;
  }
  if (boundYtTabId) {
    try {
      await chrome.tabs.get(boundYtTabId);
    } catch {
      boundYtTabId = null;
      await chrome.storage.local.remove(["ytTabId", "ytTabTitle"]);
    }
  }
  if (!boundYtTabId) {
    remoteLog("sidepanel-chat", "no bound");
    return (statusEl.textContent = "Connect a YouTube tab first.");
  }

  const mode = aiModeSelect.value;
  const boundAiTabId = boundAiLabel.dataset.tabId;
  if (mode === "tab" && boundAiTabId) {
    try {
      await chrome.tabs.get(Number(boundAiTabId));
    } catch {
      delete boundAiLabel.dataset.tabId;
      delete boundAiLabel.dataset.tabTitle;
      await chrome.storage.local.remove(["aiTabId", "aiTabTitle"]);
      setAiIndicator("red", "No AI tab selected");
    }
  }
  if (mode === "tab" && !boundAiLabel.dataset.tabId) {
    try {
      const hasPermission = await requestAiUrlPermission();
      remoteLog("sidepanel-chat", `permission ${hasPermission}`);
      if (!hasPermission) {
        statusEl.textContent =
          "Grant site access to open the preferred AI website.";
        return;
      }
    } catch (error) {
      remoteLog("sidepanel-chat", `error ${error.message}`);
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
 * Builds and routes a follow-up request, starting a new conversation if its context changed.
 *
 * IMPL-extension/sidepanel/sidepanel-chat-submit.js/sendFollowUp
 * implements:REQ-L2-SP-CONTEXT-PROMPT-002
 * implements:REQ-L2-SP-FOLLOW-UP-SUBMISSION-001
 * implements:REQ-L2-SP-ENTER-SUBMISSION-001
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
 * implements:REQ-L2-SP-QUICK-PROMPT-001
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
 * IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleFollowupKeydown
 * implements:REQ-L2-SP-ENTER-SUBMISSION-001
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
 * IMPL-extension/sidepanel/sidepanel-chat-submit.js/handleQuestionKeydown
 * implements:REQ-L2-SP-ENTER-SUBMISSION-001
 * implements:REQ-L2-SP-ENTER-SUBMISSION-002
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
 * implements:REQ-L2-SP-QUESTION-CLEAR-001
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
