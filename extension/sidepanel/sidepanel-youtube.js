const boundYtLabel = document.getElementById("bound-yt-label");
const ytStatusText = document.getElementById("yt-status-text");
const slider = document.getElementById("lookback-slider");
const sliderVal = document.getElementById("slider-val");
const chunkCountEl = document.getElementById("chunk-count");
const contextBox = document.getElementById("context-box");

let boundYtTabId = null;
let cachedVideoTitle = "YouTube Video";
let userEditedContext = false;

/** implements:REQ-CE-Vis-002 */
function setYtIndicator(state, message) {
  boundYtLabel.classList.remove("badge-red", "badge-yellow", "badge-green");
  boundYtLabel.classList.add(`badge-${state}`);
  ytStatusText.textContent = message;
}

/** implements:REQ-CE-Set-001 */
function updateLookbackSetting() {
  const secs = Number(slider.value);
  sliderVal.textContent = secs;
  userEditedContext = false;
  chrome.storage.local.set({ lookbackSeconds: secs });
  refreshContextBox(true);
}

/** implements:REQ-CE-Set-001 */
function initializeLookbackSetting() {
  slider.addEventListener("input", updateLookbackSetting);
}

contextBox.addEventListener("input", /** implements:REQ-CE-Vis-003 */ () => {
  userEditedContext = true;
});

initializeLookbackSetting();

/** implements:REQ-CE-Vis-003 */
async function sendMessageWithAutoInject(tabId, payload) {
  return new Promise(/** implements:REQ-CE-Vis-003 */ (resolve) => {
    chrome.tabs.sendMessage(tabId, payload, /** implements:REQ-CE-Vis-003 */ async (res) => {
      if (!chrome.runtime.lastError && res) {
        resolve(res);
        return;
      }
      try {
        await chrome.scripting.executeScript({
          target: { tabId },
          files: ["content/content.js"],
        });
        setTimeout(/** implements:REQ-CE-Vis-003 */ () => {
          chrome.tabs.sendMessage(tabId, payload, /** implements:REQ-CE-Vis-003 */ (retryRes) => 
            resolve(retryRes || null),
          );
        }, 200);
      } catch {
        resolve(null);
      }
    });
  });
}

/** implements:REQ-CE-Vis-003 */
async function refreshContextBox(force = false) {
  if (!boundYtTabId) {
    setYtIndicator("red", "Disconnected — No YouTube tab selected");
    return;
  }

  chrome.tabs.sendMessage(
    boundYtTabId,
    { type: "GET_CONTEXT", lookbackSeconds: Number(slider.value) },
    /** implements:REQ-CE-Vis-003 */ (res) => {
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

setInterval(/** implements:REQ-CE-Vis-003 */ () => refreshContextBox(false), 2000);
