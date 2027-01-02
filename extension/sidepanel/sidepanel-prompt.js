/**
 * Builds an AI prompt without repeating unchanged transcript context.
 *
 * IMPL-extension/sidepanel/sidepanel-prompt.js/buildContextualAiPrompt
 * implements:REQ-L2-SP-CONTEXT-PROMPT-001
 * implements:REQ-L2-SP-CONTEXT-PROMPT-002
 *
 * Args:
 *   prompt (object): Conversation identity, context, preferences, and question.
 * Returns:
 *   string: Formatted initial or follow-up AI prompt.
 * Raises:
 *   None.
 */
function buildContextualAiPrompt(prompt) {
  const {
    identityChanged,
    contextChanged,
    preferences,
    title,
    chapter,
    context,
    question,
  } = prompt;
  if (identityChanged) {
    let response = "";
    if (preferences !== "") {
      response += `My preferences are ${preferences}\n`;
    }

    return (
      response +
      `I am watching YT Video: ${title} at Chapter:${chapter} with context:${context} My Question: ${question}`
    );
  }
  if (contextChanged) return `Context: ${context} Question: ${question}`;
  return `${question}`;
}

/**
 *
 * implements:REQ-L2-SP-CATALOG-INITIALIZATION-001
 * implements:REQ-L2-SP-CATALOG-INITIALIZATION-002
 * implements:REQ-L2-SP-CATALOG-DELTA-MERGE-001
 * implements:REQ-L2-SP-CATALOG-DELTA-MERGE-002
 */
async function loadRecommendations() {
  try {
    const bundledResponse = await fetch(
      chrome.runtime.getURL("sidepanel/recommendations.json"),
    );
    if (!bundledResponse.ok) {
      throw new Error(
        `Bundled recommendations returned HTTP ${bundledResponse.status}`,
      );
    }
    const bundledCatalog = normalizeRecommendationCatalog(
      await bundledResponse.json(),
    );

    const stored = await chrome.storage.local.get([
      "serverRecommendationCatalog",
      "recommendationVersion",
    ]);
    let serverCatalog = null;
    if (stored.serverRecommendationCatalog) {
      try {
        serverCatalog = normalizeRecommendationCatalog(
          stored.serverRecommendationCatalog,
        );
      } catch {
        serverCatalog = null;
      }
    }
    recommendationLoadNote = "Bundled catalog loaded";
    try {
      const currentVersion = serverCatalog
        ? stored.recommendationVersion || ""
        : "";
      const serverResponse = await fetch(
        `http://127.0.0.1:8000/api/recommendations?version=${encodeURIComponent(currentVersion)}`,
      );
      if (!serverResponse.ok) {
        throw new Error(
          `Recommendations server returned HTTP ${serverResponse.status}`,
        );
      }
      const syncResponse = await serverResponse.json();
      if (syncResponse.full) {
        serverCatalog = normalizeRecommendationCatalog(syncResponse.catalog);
      } else if (serverCatalog) {
        serverCatalog = applyRecommendationUpdates(
          serverCatalog,
          syncResponse.updates || {},
        );
      } else {
        throw new Error("Server returned a delta without a cached catalog.");
      }
      await chrome.storage.local.set({
        serverRecommendationCatalog: serverCatalog,
        recommendationVersion: syncResponse.version,
      });
      recommendationLoadNote = "Bundled + server catalogs";
    } catch (error) {
      recommendationLoadNote = serverCatalog
        ? `Server unavailable; using cached server catalog (${error.message})`
        : `Server unavailable; using bundled catalog (${error.message})`;
    }

    const catalog = mergeRecommendationCatalogs(
      bundledCatalog,
      ...(serverCatalog ? [serverCatalog] : []),
    );
    recommendations = catalog.videos;
    recommendationPlaylists = catalog.playlists;
    const categories = [
      ...new Set(recommendations.map((video) => video.category)),
    ]
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));
    recommendationCategorySelect.replaceChildren(
      new Option("All categories", ""),
      ...categories.map((category) => new Option(category, category)),
    );
    renderRecommendations();
  } catch (error) {
    recommendationStatus.textContent = `Could not load videos: ${error.message}`;
  }
}

/**
 * Waits for a browser tab to finish loading.
 *
 * IMPL-extension/sidepanel/sidepanel-prompt.js/waitForTabLoad
 * implements:REQ-L2-AI-SOURCE-CONFIG-004
 * implements:REQ-L2-SP-RECOMMENDED-VIDEO-OPEN-001
 *
 * Args:
 *   tabId (number): ID of the tab to wait for.
 * Returns:
 *   Promise<void>.
 * Raises:
 *   Error: If the tab cannot be read or does not load within 30 seconds.
 */
async function waitForTabLoad(tabId) {
  await new Promise((resolve, reject) => {
    let timeout;
    const cleanup = () => {
      chrome.tabs.onUpdated.removeListener(onUpdated);
      clearTimeout(timeout);
    };
    const finish = (error) => {
      cleanup();
      if (error) reject(error);
      else resolve();
    };
    const onUpdated = (updatedTabId, changeInfo) => {
      if (updatedTabId === tabId && changeInfo.status === "complete") {
        finish();
      }
    };

    chrome.tabs.onUpdated.addListener(onUpdated);
    timeout = setTimeout(
      () => finish(new Error("Timed out waiting for the tab to load.")),
      30000,
    );
    chrome.tabs
      .get(tabId)
      .then((tab) => {
        if (tab.status === "complete") finish();
      })
      .catch(finish);
  });
}

/**
 *
 * Opens a recommended video and connects it as the YouTube context source.
 *
 * IMPL-extension/sidepanel/sidepanel-prompt.js/openRecommendedVideo
 * implements:REQ-L2-SP-RECOMMENDED-VIDEO-OPEN-001
 *
 * Args:
 *   video (object): Recommended video to open.
 * Returns:
 *   Promise<void>.
 * Raises:
 *   None; failures are reported in the sidepanel status messages.
 */
async function openRecommendedVideo(video) {
  try {
    const tab = await chrome.tabs.create({ url: video.url, active: true });
    if (!tab.id) throw new Error("Chrome did not return a tab ID.");

    boundYtTabId = tab.id;
    cachedVideoTitle = video.title;
    userEditedContext = false;
    await chrome.storage.local.set({
      ytTabId: tab.id,
      ytTabTitle: video.title,
    });
    setYtIndicator("yellow", `Connecting: ${video.title}...`);
    recommendationStatus.textContent = `Opening "${video.title}"...`;

    await waitForTabLoad(tab.id);
    const ping = await sendMessageWithAutoInject(tab.id, { type: "PING" });
    if (!ping) throw new Error("Could not attach the YouTube caption reader.");

    recommendationsSection.open = false;
    recommendationStatus.textContent = `YouTube source: ${video.title}`;
    statusEl.textContent =
      "Recommended video opened and connected as the source.";
    refreshContextBox(true);
  } catch (error) {
    recommendationStatus.textContent = `Could not open video: ${error.message}`;
    statusEl.textContent = `YouTube source error: ${error.message}`;
  }
}

