importScripts(
  "../shared/ollama-service.js",
  "../shared/api-service.js",
  "../shared/tab-injector.js",
);

/** implements:REQ-BS-Deb-001 */
function remoteLog(source, message, data = null) {
  fetch("http://127.0.0.1:8000/log", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ source, message, data }),
  }).catch(/** implements:REQ-BS-Deb-001 */ () => {});
}

remoteLog("background.js", "Service worker initialized");

chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch(/** implements:REQ-CE-Cht-008 */ (err) => remoteLog("background.js", "Side panel error", err.message));

/** implements:REQ-CE-Cht-006 */
function sendToBoundBrowserTab(promptText) {
  chrome.storage.local.get(["aiTabId"], /** implements:REQ-CE-Cht-006 */ ({ aiTabId }) => {
    if (!aiTabId) return;

    chrome.tabs.get(aiTabId, /** implements:REQ-CE-Cht-006 */ (tab) => {
      if (chrome.runtime.lastError || !tab) return;

      chrome.runtime.sendMessage({
        type: "AI_STATUS",
        text: `Sending to ${tab.title}...`,
      });
      chrome.tabs.update(tab.id, { active: true });
      chrome.windows.update(tab.windowId, { focused: true });

      setTimeout(/** implements:REQ-CE-Cht-006 */ () => {
        chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: injectPromptOnly,
          args: [promptText, tab.title || "AI Tab"],
        });
      }, 300);
    });
  });
}

chrome.runtime.onMessage.addListener(/** implements:REQ-CE-Cht-008 */ (msg) => {
  if (msg.type === "RELAY_LOG") {
    remoteLog(msg.source || "ai-tab-injector", msg.message, msg.data);
    return;
  }

  if (msg.type === "AI_RESULT" && msg.switchBackToYouTube) {
    chrome.storage.local.get(["ytTabId"], /** implements:REQ-CE-Cht-008 */ ({ ytTabId }) => {
      if (ytTabId)
        chrome.tabs.update(ytTabId, { active: true }).catch(/** implements:REQ-CE-Cht-008 */ () => {});
    });
    return;
  }

  if (msg.type === "OPEN_AI_WITH_PROMPT" || msg.type === "FOLLOW_UP_PROMPT") {
    const isNewTopic = msg.type === "OPEN_AI_WITH_PROMPT";
    if (msg.mode === "ollama") {
      runOllamaChat(
        msg.model,
        msg.prompt,
        isNewTopic,
        Boolean(msg.enableThinking),
        Boolean(msg.quiz),
      );
    } else if (msg.mode === "api") {
      runApiChat(
        msg.apiProvider || "openai",
        msg.apiKey,
        msg.model,
        msg.prompt,
        isNewTopic,
        Boolean(msg.quiz),
      );
    } else if (msg.mode === "tab") {
      sendToBoundBrowserTab(msg.prompt);
    }
  }
  if (msg.type === "SWITCH_BACK_TO_YOUTUBE") {
    chrome.storage.local.get(["ytTabId"], /** implements:REQ-CE-Cht-008 */ ({ ytTabId }) => {
      if (ytTabId)
        chrome.tabs.update(ytTabId, { active: true }).catch(/** implements:REQ-CE-Cht-008 */ () => {});
    });
    return;
  }
});
