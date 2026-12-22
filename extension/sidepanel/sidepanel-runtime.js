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

/**
 *
 * Processes an incoming AI response message and updates the chat bubble.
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
