const boundYtLabel = document.getElementById("bind-yt-btn");
const ytStatusText = document.getElementById("yt-status-text");
const slider = document.getElementById("lookback-slider");
const sliderVal = document.getElementById("slider-val");
const chunkCountEl = document.getElementById("chunk-count");
const contextBox = document.getElementById("context-box");

let boundYtTabId = null;
let cachedVideoTitle = "YouTube Video";
let userEditedContext = false;
let contextRefreshFailureLogged = false;

/**
 *
 * Updates the YouTube connection badge color and status label in the UI.
 *
 * IMPL-sidepanel-setYtIndicator
 * implements:REQ-CE-VIS-002
 *
 * Args:
 *   state (string): Indicator state, either red, yellow, or green.
 *   message (string): Accessible connection status shown in the button.
 * Returns:
 *   None.
 * Raises:
 *   None.
 *
 * @param {"red"|"yellow"|"green"} state - Indicator color state.
 * @param {string} message - Connection status shown in the button.
 */
function setYtIndicator(state, message) {
  boundYtLabel.classList.remove("badge-red", "badge-yellow", "badge-green");
  boundYtLabel.classList.add(`badge-${state}`);
  ytStatusText.textContent = message;
}

/**
 *
 * Saves the updated lookback slider value and triggers a forced context refresh.
 *
 * IMPL-sidepanel-updateLookbackSetting
 * implements:REQ-CE-SET-002
 *
 * Args:
 *   None.
 * Returns:
 *   None.
 * Raises:
 *   None.
 */
function updateLookbackSetting() {
  const secs = Number(slider.value);
  sliderVal.textContent = secs;
  userEditedContext = false;
  chrome.storage.local.set({ lookbackSeconds: secs });
  refreshContextBox(true);
}

/**
 *
 * Registers the lookback slider change handler.
 *
 * IMPL-sidepanel-initializeLookbackSetting
 * implements:REQ-CE-SET-002
 *
 * Args:
 *   None.
 * Returns:
 *   None.
 * Raises:
 *   None.
 */
function initializeLookbackSetting() {
  slider.addEventListener("input", updateLookbackSetting);
}
initializeLookbackSetting();

contextBox.addEventListener("input", () => {
  userEditedContext = true;
});
/**
 *
 * implements:REQ-CE-VIS-003: Collect Context
 * implements:REQ-CE-LIB-008
 * implements:REQ-CE-CHT-001
 * implements:REQ-CE-CHT-002
 * implements:REQ-CE-CHT-003
 * implements:REQ-CE-CHT-004
 * implements:REQ-CE-CHT-008
 * implements:REQ-CE-CHT-010
 * implements:REQ-CE-CHT-007
 * implements:REQ-CE-LIB-008
 */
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

/**
 *
 * Refreshes the visible transcript context and connection indicator.
 *
 * IMPL-sidepanel-refreshContextBox
 * implements:REQ-CE-VIS-003: Collect Context
 * implements:REQ-CE-DEB-001
 *
 * Args:
 *   force (boolean): Whether to overwrite user-edited context.
 * Returns:
 *   Promise<void>.
 * Raises:
 *   None.
 */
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
        if (!contextRefreshFailureLogged) {
          remoteLog("sidepanel-youtube", "Context refresh failed");
          contextRefreshFailureLogged = true;
        }
        setYtIndicator("red", "Disconnected — Refresh or rebind YouTube tab");
        return;
      }

      contextRefreshFailureLogged = false;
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
