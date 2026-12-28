// implements:REQ-L3-AI-BROWSER-INJECTION-001
// implements:REQ-L3-BG-RUNTIME-DISPATCH-001
// implements:REQ-L3-BG-RUNTIME-DISPATCH-002
// implements:REQ-L3-BG-TAB-CONTROL-001
// implements:REQ-L3-BG-TAB-CONTROL-002
importScripts(
  "../shared/ollama-service.js",
  "../shared/api-service.js",
  "../shared/tab-injector.js",
  "../shared/utils.js",
);

remoteLog("background.js", "Panel initialized");

chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((err) => remoteLog("background.js", "Side panel error", err.message));

/**
 *
 * implements:REQ-L3-AI-BROWSER-INJECTION-001
 * implements:REQ-L3-BG-RUNTIME-DISPATCH-002
 * implements:REQ-L3-BG-TAB-CONTROL-001
 */
function sendToBoundBrowserTab(promptText) {
  chrome.storage.local.get(["aiTabId"], ({ aiTabId }) => {
    if (!aiTabId) return;

    chrome.tabs.get(aiTabId, (tab) => {
      if (chrome.runtime.lastError || !tab) return;

      chrome.runtime.sendMessage({
        type: "AI_STATUS",
        text: `Sending to ${tab.title}...`,
      });
      chrome.tabs.update(tab.id, { active: true });
      chrome.windows.update(tab.windowId, { focused: true });

      setTimeout(() => {
        chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: injectPromptOnly,
          args: [promptText, tab.title || "AI Tab"],
        });
      }, 300);
    });
  });
}
/**
 *
 * Switches focus back to the stored YouTube tab if available.
 *
 * implements:REQ-L3-BG-TAB-CONTROL-002
 *
 * @returns {Promise<void>}
 */
async function switchBackToYouTubeTab() {
  const { ytTabId } = await chrome.storage.local.get(["ytTabId"]);
  if (ytTabId) {
    await chrome.tabs.update(ytTabId, { active: true }).catch(() => {});
  }
}

/**
 *
 * Routes an incoming prompt to the configured AI backend (Ollama, external API, or bound browser tab).
 *
 * implements:REQ-L3-BG-RUNTIME-DISPATCH-001
 * implements:REQ-L3-BG-RUNTIME-DISPATCH-002
 *
 * @param {Object} msg - Incoming extension runtime message payload.
 */
function dispatchAiPrompt(msg) {
  const isNewTopic = msg.type === "OPEN_AI_WITH_PROMPT";
  if (msg.mode === "ollama") {
    runOllamaChat(
      msg.model,
      msg.prompt,
      isNewTopic,
      Boolean(msg.enableThinking),
    );
  } else if (msg.mode === "api") {
    runApiChat(
      msg.apiProvider || "openai",
      msg.apiKey,
      msg.model,
      msg.prompt,
      isNewTopic,
    );
  } else if (msg.mode === "tab") {
    sendToBoundBrowserTab(msg.prompt);
  }
}

/**
 *
 * Handles incoming runtime messages for logging, AI prompt routing, and tab switching.
 * implements: REQ-L3-BG-RUNTIME-DISPATCH-001
 * implements: REQ-L3-BG-RUNTIME-DISPATCH-002
 * implements: REQ-L3-BG-TAB-CONTROL-002
 * @param {Object} msg - Incoming extension runtime message.
 */
function handleRuntimeMessage(msg) {
  if (msg.type === "RELAY_LOG") {
    remoteLog(msg.source || "ai-tab-injector", msg.message, msg.data);
    return;
  }

  if (
    msg.type === "SWITCH_BACK_TO_YOUTUBE" ||
    (msg.type === "AI_RESULT" && msg.switchBackToYouTube)
  ) {
    switchBackToYouTubeTab();
    return;
  }

  if (msg.type === "OPEN_AI_WITH_PROMPT" || msg.type === "FOLLOW_UP_PROMPT") {
    dispatchAiPrompt(msg);
  }
}

chrome.runtime.onMessage.addListener(handleRuntimeMessage);
