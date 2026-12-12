importScripts(
  "../shared/ollama-service.js",
  "../shared/openai-service.js",
  "../shared/tab-injector.js",
);

function remoteLog(source, message, data = null) {
  const logUrl = ["http://127.0.0.1", "8765/log"].join(":");
  fetch(logUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ source, message, data }),
  }).catch(() => {});
}

remoteLog("background.js", "Service worker initialized");

chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((err) => remoteLog("background.js", "Side panel error", err.message));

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

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === "RELAY_LOG") {
    remoteLog(msg.source || "ai-tab-injector", msg.message, msg.data);
    return;
  }

  if (msg.type === "AI_RESULT" && msg.switchBackToYouTube) {
    chrome.storage.local.get(["ytTabId"], ({ ytTabId }) => {
      if (ytTabId)
        chrome.tabs.update(ytTabId, { active: true }).catch(() => {});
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
      runOpenAiChat(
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
    chrome.storage.local.get(["ytTabId"], ({ ytTabId }) => {
      if (ytTabId)
        chrome.tabs.update(ytTabId, { active: true }).catch(() => {});
    });
    return;
  }
});
