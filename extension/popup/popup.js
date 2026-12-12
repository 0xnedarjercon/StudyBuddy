const slider = document.getElementById("lookback-slider");
const sliderVal = document.getElementById("lookback-value");
const previewBox = document.getElementById("context-preview");

// Load saved lookback duration when popup opens
chrome.storage.local.get(["lookbackSeconds"], (data) => {
  if (data.lookbackSeconds) {
    slider.value = data.lookbackSeconds;
    sliderVal.textContent = data.lookbackSeconds;
  }
  refreshContextPreview();
});

// Save slider changes and immediately update preview
slider.addEventListener("input", () => {
  const val = Number(slider.value);
  sliderVal.textContent = val;
  chrome.storage.local.set({ lookbackSeconds: val });
  refreshContextPreview();
});

async function refreshContextPreview() {
  const [ytTab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });
  if (!ytTab?.url?.includes("youtube.com")) {
    previewBox.textContent =
      "Switch to a YouTube video tab to preview captured captions.";
    return;
  }

  chrome.tabs.sendMessage(
    ytTab.id,
    { type: "GET_PREVIEW", lookbackSeconds: Number(slider.value) },
    (res) => {
      if (chrome.runtime.lastError || !res) {
        previewBox.textContent =
          "Refresh the YouTube tab once so caption capture attaches.";
        return;
      }
      previewBox.textContent =
        res.text || `No captions captured in the last ${slider.value}s yet...`;
    },
  );
}

// Convenience button to open the docked Side Panel right from the popup
document
  .getElementById("open-sidepanel-btn")
  .addEventListener("click", async () => {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });
    if (tab?.windowId) {
      await chrome.sidePanel.open({ windowId: tab.windowId });
      window.close();
    }
  });
