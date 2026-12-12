const boundYtLabel = document.getElementById("bound-yt-label");
const ytStatusText = document.getElementById("yt-status-text");
const slider = document.getElementById("lookback-slider");
const sliderVal = document.getElementById("slider-val");
const chunkCountEl = document.getElementById("chunk-count");
const contextBox = document.getElementById("context-box");

let boundYtTabId = null;
let cachedVideoTitle = "YouTube Video";
let userEditedContext = false;

function setYtIndicator(state, message) {
  boundYtLabel.classList.remove("badge-red", "badge-yellow", "badge-green");
  boundYtLabel.classList.add(`badge-${state}`);
  ytStatusText.textContent = message;
}

contextBox.addEventListener("input", () => {
  userEditedContext = true;
});

slider.addEventListener("input", () => {
  const secs = Number(slider.value);
  sliderVal.textContent = secs;
  userEditedContext = false;
  chrome.storage.local.set({ lookbackSeconds: secs });
  refreshContextBox(true);
});

async function sendMessageWithAutoInject(tabId, payload) {
  return new Promise((resolve) => {
    chrome.tabs.sendMessage(tabId, payload, async (res) => {
      if (!chrome.runtime.lastError && res) {
        resolve(res);
        return;
      }
      try {
        await chrome.scripting.executeScript({
          target: { tabId },
          files: ["content/content.js"],
        });
        setTimeout(() => {
          chrome.tabs.sendMessage(tabId, payload, (retryRes) =>
            resolve(retryRes || null),
          );
        }, 200);
      } catch {
        resolve(null);
      }
    });
  });
}

async function refreshContextBox(force = false) {
  if (!boundYtTabId) {
    setYtIndicator("red", "Disconnected — No YouTube tab selected");
    return;
  }

  chrome.tabs.sendMessage(
    boundYtTabId,
    { type: "GET_CONTEXT", lookbackSeconds: Number(slider.value) },
    (res) => {
      if (chrome.runtime.lastError || !res) {
        setYtIndicator("red", "Disconnected — Refresh or rebind YouTube tab");
        return;
      }

      cachedVideoTitle = res.title || cachedVideoTitle;
      chunkCountEl.textContent = `(${res.count} chunks)`;

      const hasText = Boolean(res.cleanText && res.cleanText.trim().length > 0);
      if (hasText) {
        setYtIndicator(
          "green",
          `Ready (${res.count} chunks): ${cachedVideoTitle}`,
        );
      } else {
        setYtIndicator(
          "yellow",
          `Connected (No captions yet): ${cachedVideoTitle}`,
        );
      }

      if (
        force ||
        (!userEditedContext && document.activeElement !== contextBox)
      ) {
        contextBox.value = res.cleanText || "";
      }
    },
  );
}

setInterval(() => refreshContextBox(false), 2000);
