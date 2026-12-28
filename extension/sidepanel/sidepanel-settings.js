// implements:REQ-L3-SP-LAYOUT-001
// implements:REQ-L3-SP-LAYOUT-002
// implements:REQ-L3-SP-SETTINGS-VIEW-001
// implements:REQ-L3-SP-CONTEXT-VISIBILITY-001
// implements:REQ-L3-SP-AI-PREFERENCE-PERSISTENCE-001
// implements:REQ-L3-SP-AI-URL-PERSISTENCE-001
/**
 * Opens the dedicated settings view in place of the main sidepanel.
 *
 * IMPL-extension/sidepanel/sidepanel-settings.js/handleSettingsButtonClick
 * implements:REQ-L3-SP-SETTINGS-VIEW-001
 *
 * Args:
 *   None.
 * Returns:
 *   None.
 * Raises:
 *   None.
 */
function handleSettingsButtonClick() {
  mainView.hidden = true;
  settingsView.hidden = false;
  settingsButton.setAttribute("aria-expanded", "true");
  settingsCloseButton.focus();
}

/**
 * Closes Settings and restores the existing main sidepanel view.
 *
 * IMPL-extension/sidepanel/sidepanel-settings.js/handleSettingsCloseButtonClick
 * implements:REQ-L3-SP-SETTINGS-VIEW-001
 * implements:REQ-L3-SP-LAYOUT-002
 *
 * Args:
 *   None.
 * Returns:
 *   None.
 * Raises:
 *   None.
 */
function handleSettingsCloseButtonClick() {
  settingsView.hidden = true;
  mainView.hidden = false;
  settingsButton.setAttribute("aria-expanded", "false");
  settingsButton.focus();
}
settingsCloseButton.addEventListener("click", handleSettingsCloseButtonClick);

/**
 * Applies the context visibility setting to its UI section.
 *
 * IMPL-extension/sidepanel/sidepanel-settings.js/setShowContext
 * implements:REQ-L3-SP-CONTEXT-VISIBILITY-001
 *
 * Args:
 *   isVisible (boolean): Whether transcript context should be shown.
 * Returns:
 *   None.
 * Raises:
 *   None.
 */
function setShowContext(isVisible) {
  showContextCheckbox.checked = isVisible;
  contextSection.hidden = !isVisible;
}

/**
 * Persists the user's transcript context visibility preference.
 *
 * IMPL-extension/sidepanel/sidepanel-settings.js/handleShowContextChange
 * implements:REQ-L3-SP-CONTEXT-VISIBILITY-001
 *
 * Args:
 *   None.
 * Returns:
 *   None.
 * Raises:
 *   None.
 */
function handleShowContextChange() {
  const isVisible = showContextCheckbox.checked;
  setShowContext(isVisible);
  chrome.storage.local.set({ showContext: isVisible });
}

settingsButton.addEventListener("click", handleSettingsButtonClick);
showContextCheckbox.addEventListener("change", handleShowContextChange);

/**
 * Loads the saved AI preferences into the settings field and runtime state.
 *
 * IMPL-extension/sidepanel/sidepanel-settings.js/initializeAiPreferences
 * implements:REQ-L3-SP-AI-PREFERENCE-PERSISTENCE-001
 *
 * Args:
 *   preferences (string): Previously saved AI preferences.
 * Returns:
 *   None.
 * Raises:
 *   None.
 */
function initializeAiPreferences(preferences) {
  aiPreferences = preferences;
  aiPreferencesInput.value = preferences;
}

/**
 * Saves AI preferences for use when a new conversation starts.
 *
 * IMPL-extension/sidepanel/sidepanel-settings.js/handleAiPreferencesChange
 * implements:REQ-L3-SP-AI-PREFERENCE-PERSISTENCE-001
 *
 * Args:
 *   None.
 * Returns:
 *   Promise<void>.
 * Raises:
 *   None; storage failures are reported in the settings status.
 */
async function handleAiPreferencesChange() {
  const preferences = aiPreferencesInput.value.trim();
  try {
    await chrome.storage.local.set({ aiPreferences: preferences });
    aiPreferences = preferences;
    aiPreferencesStatus.textContent = "AI preferences saved.";
  } catch (error) {
    aiPreferencesStatus.textContent = `Could not save AI preferences: ${error.message}`;
  }
}

aiPreferencesInput.addEventListener("change", handleAiPreferencesChange);

/**
 * Validates and normalizes a secure AI website URL.
 *
 * IMPL-extension/sidepanel/sidepanel-settings.js/normalizeAiUrl
 * implements:REQ-L3-SP-AI-URL-PERSISTENCE-001
 *
 * Args:
 *   value (string): AI website URL entered by the user.
 * Returns:
 *   string: Normalized HTTPS URL or local loopback HTTP URL.
 * Raises:
 *   Error: If the value is not a valid secure URL or contains credentials.
 */
function normalizeAiUrl(value) {
  const parsedUrl = new URL(value.trim());
  const isLoopback =
    parsedUrl.hostname === "localhost" || parsedUrl.hostname === "127.0.0.1";
  if (
    !parsedUrl.hostname ||
    parsedUrl.username ||
    parsedUrl.password ||
    (parsedUrl.protocol !== "https:" &&
      !(parsedUrl.protocol === "http:" && isLoopback))
  ) {
    throw new Error(
      "Use an HTTPS URL, or HTTP on localhost, without embedded credentials.",
    );
  }
  return parsedUrl.href;
}

/**
 * Loads the saved AI website URL into the settings field and runtime state.
 *
 * IMPL-extension/sidepanel/sidepanel-settings.js/initializeAiUrl
 * implements:REQ-L3-SP-AI-URL-PERSISTENCE-001
 *
 * Args:
 *   savedUrl (string): Previously saved AI URL.
 * Returns:
 *   None.
 * Raises:
 *   None; invalid saved URLs are reported in Settings and replaced with default.
 */
function initializeAiUrl(savedUrl) {
  try {
    aiUrl = normalizeAiUrl(savedUrl || DEFAULT_AI_URL);
  } catch (error) {
    aiUrl = DEFAULT_AI_URL;
    aiUrlStatus.textContent = `Saved AI URL is invalid; using the default: ${error.message}`;
  }
  aiUrlInput.value = aiUrl;
}

/**
 * Persists the user's preferred AI website URL.
 *
 * IMPL-extension/sidepanel/sidepanel-settings.js/handleAiUrlChange
 * implements:REQ-L3-SP-AI-URL-PERSISTENCE-001
 *
 * Args:
 *   None.
 * Returns:
 *   Promise<void>.
 * Raises:
 *   None; validation and storage failures are reported in Settings.
 */
async function handleAiUrlChange() {
  try {
    const normalizedUrl = normalizeAiUrl(aiUrlInput.value);
    await chrome.storage.local.set({ aiUrl: normalizedUrl });
    aiUrl = normalizedUrl;
    aiUrlInput.value = normalizedUrl;
    aiUrlStatus.textContent = "Preferred AI URL saved.";
  } catch (error) {
    aiUrlStatus.textContent = `Could not save AI URL: ${error.message}`;
  }
}

/**
 * Requests Chrome permission to access the configured AI website.
 *
 * IMPL-extension/sidepanel/sidepanel-settings.js/requestAiUrlPermission
 * implements:REQ-L3-AI-SOURCE-CONFIG-003
 * implements:REQ-L3-AI-SOURCE-CONFIG-004
 *
 * Args:
 *   None.
 * Returns:
 *   Promise<boolean>: Whether the user granted access to the AI website.
 * Raises:
 *   Error: If the permission request cannot be completed.
 */
function requestAiUrlPermission() {
  const parsedUrl = new URL(aiUrl);
  const requiredHosts = new Set([
    "google.com",
    "www.google.com",
    "chatgpt.com",
    "gemini.google.com",
    "claude.ai",
    "grok.com",
    "x.com",
  ]);
  if (requiredHosts.has(parsedUrl.hostname)) return Promise.resolve(true);

  const origin = parsedUrl.origin;
  return chrome.permissions.request({ origins: [`${origin}/*`] });
}

aiUrlInput.addEventListener("change", handleAiUrlChange);

/**
 * Opens the collapsible feature panels on sidepanel startup.
 *
 * IMPL-extension/sidepanel/sidepanel-settings.js/initializeCollapsiblePanels
 * implements:REQ-L3-SP-LAYOUT-001
 *
 * Args:
 *   None.
 * Returns:
 *   None.
 * Raises:
 *   None.
 */
function initializeCollapsiblePanels() {
  recommendationsSection.open = true;
  aiSourcePanel.open = true;
}
initializeCollapsiblePanels();

