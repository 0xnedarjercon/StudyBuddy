const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const extensionRoot = path.resolve(__dirname, "..");

class FakeElement {
  constructor() {
    this.hidden = false;
    this.open = false;
    this.value = "";
    this.textContent = "";
    this._innerHTML = "";
    this.style = {};
    this.dataset = {};
    this.attributes = {};
    this.children = [];
    this.listeners = {};
    this.classList = {
      add: (...names) => names.forEach((name) => this.classes.add(name)),
      remove: (...names) => names.forEach((name) => this.classes.delete(name)),
      contains: (name) => this.classes.has(name),
    };
    this.classes = new Set();
  }

  addEventListener(name, callback) {
    this.listeners[name] = callback;
  }

  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }

  removeAttribute(name) {
    delete this.attributes[name];
  }

  focus() {
    this.focused = true;
  }

  click() {
    this.clicked = true;
    this.listeners.click?.({ currentTarget: this, preventDefault() {} });
  }

  appendChild(child) {
    this.children.push(child);
    return child;
  }

  append(...children) {
    this.children.push(...children);
  }

  dispatchEvent(event) {
    this.dispatchedEvent = event;
  }

  replaceChildren(...children) {
    this.children = children;
  }

  querySelector(selector) {
    return this.selectors?.[selector] || null;
  }

  get innerHTML() {
    return this._innerHTML;
  }

  set innerHTML(value) {
    this._innerHTML = value;
    if (value === "") this.children = [];
  }

  get renderedText() {
    return [this.textContent, ...this.children.map((child) => child.renderedText || child.textContent || "")]
      .filter(Boolean)
      .join(" ");
  }
}

function runSource(relativePath, sandbox = {}) {
  const absolutePath = path.join(extensionRoot, relativePath);
  const source = fs.readFileSync(absolutePath, "utf8");
  vm.runInNewContext(source, sandbox, { filename: absolutePath });
  return sandbox;
}

function runFunction(relativePath, functionName, sandbox = {}) {
  const absolutePath = path.join(extensionRoot, relativePath);
  const source = fs.readFileSync(absolutePath, "utf8");
  const escapedName = functionName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const functionSource = source.match(
    new RegExp(`^(?:async )?function ${escapedName}\\b[\\s\\S]*?^}`, "m"),
  );
  assert.ok(functionSource, `${functionName} must be declared in ${relativePath}`);
  vm.runInNewContext(functionSource[0], sandbox, {
    filename: `${absolutePath}?function-under-test=${functionName}`,
  });
  return sandbox[functionName];
}

function runSourceSection(relativePath, startMarker, endMarker, sandbox) {
  const absolutePath = path.join(extensionRoot, relativePath);
  const source = fs.readFileSync(absolutePath, "utf8");
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, `${startMarker} must be present`);
  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1, `${endMarker} must be present`);
  vm.runInNewContext(source.slice(start, end + endMarker.length), sandbox, {
    filename: `${absolutePath}?partial-test-section`,
  });
}

function elementMap(ids) {
  return Object.fromEntries(ids.map((id) => [id, new FakeElement()]));
}

function createChatSubmitSandbox({
  question = "",
  followup = "",
  quickPromptButtons = [],
  storedValues = {},
  contextResponse = {},
} = {}) {
  const storage = {
    apiKeys: { openai: "test-api-key" },
    ytTabId: 11,
    ...storedValues,
  };
  const storageWrites = [];
  const sentMessages = [];
  const tabMessages = [];
  const tabUpdates = [];
  const userBubbles = [];
  const questionInput = new FakeElement();
  questionInput.value = question;
  const followupInput = new FakeElement();
  followupInput.value = followup;
  const askButton = new FakeElement();
  const followupButton = new FakeElement();
  const backToYoutubeBtn = new FakeElement();
  const response = {
    cleanText: "Transcript text",
    count: 2,
    title: "Study Lesson",
    chapter: "1:30",
    videoId: "video-1",
    ...contextResponse,
  };
  const sandbox = {
    activeSpeechRecognition: null,
    questionInput,
    followupInput,
    backToYoutubeBtn,
    statusEl: new FakeElement(),
    boundYtTabId: 7,
    aiModeSelect: { value: "api" },
    apiProviderSelect: { value: "openai" },
    apiModelInput: { value: "gpt-test" },
    ollamaModelInput: { value: "" },
    apiKeyInput: { value: "" },
    slider: { value: "60" },
    contextBox: new FakeElement(),
    chunkCountEl: new FakeElement(),
    cachedVideoTitle: "Study Lesson",
    userEditedContext: false,
    aiPreferences: "Be concise.",
    thinkingCheckbox: { checked: false },
    boundAiLabel: { dataset: {} },
    chrome: {
      storage: {
        local: {
          get: async (keys) => {
            if (Array.isArray(keys)) {
              return Object.fromEntries(
                keys.map((key) => [key, storage[key]]),
              );
            }
            return { [keys]: storage[keys] };
          },
          set: async (values) => {
            storageWrites.push(values);
            Object.assign(storage, values);
          },
          remove: async (keys) => {
            for (const key of keys) delete storage[key];
          },
        },
      },
      tabs: {
        get: async (tabId) => ({ id: tabId }),
        sendMessage: (tabId, message, callback) => {
          tabMessages.push({ tabId, message });
          callback(
            message.type === "RESUME_VIDEO" ? { ok: true } : response,
          );
        },
        update: async (tabId, options) => {
          tabUpdates.push({ tabId, options });
        },
      },
      runtime: {
        lastError: null,
        sendMessage: (message) => sentMessages.push(message),
      },
    },
    navigator: { clipboard: { writeText: async () => {} } },
    document: {
      getElementById: (id) =>
        id === "ask-btn"
          ? askButton
          : id === "followup-btn"
            ? followupButton
            : backToYoutubeBtn,
      querySelectorAll: () => quickPromptButtons,
    },
    getApiProviderSettings: () => ({ model: "gpt-test", name: "OpenAI" }),
    remoteLog() {},
    appendUserBubble: (text) => userBubbles.push(text),
    clearChatThread() {},
    setAiIndicator() {},
  };
  sandbox.sendMessageWithAutoInject = runFunction(
    "sidepanel/sidepanel-youtube.js",
    "sendMessageWithAutoInject",
    sandbox,
  );
  sandbox.buildContextualAiPrompt = runFunction(
    "sidepanel/sidepanel-prompt.js",
    "buildContextualAiPrompt",
    sandbox,
  );
  sandbox.getCachedContextIdentity = runFunction(
    "sidepanel/sidepanel-recommendations.js",
    "getCachedContextIdentity",
    sandbox,
  );
  sandbox.cacheContextIdentity = runFunction(
    "sidepanel/sidepanel-recommendations.js",
    "cacheContextIdentity",
    sandbox,
  );
  runSource("sidepanel/sidepanel-chat-submit.js", sandbox);
  return {
    sandbox,
    storage,
    storageWrites,
    sentMessages,
    tabMessages,
    tabUpdates,
    userBubbles,
    questionInput,
    followupInput,
    askButton,
    followupButton,
    backToYoutubeBtn,
  };
}

function createSidepanelStartupSandbox({
  storedValues = {},
  speechRecognitionSupported = true,
} = {}) {
  const storage = { ...storedValues };
  const storageWrites = [];
  const createdTabs = [];
  const elements = elementMap([
    "bind-yt-btn",
    "bind-ai-btn",
    "chat-thread",
    "followup-section",
  ]);
  const globals = {
    tabTargetSection: new FakeElement(),
    ollamaSection: new FakeElement(),
    apiSection: new FakeElement(),
    backToYoutubeBtn: new FakeElement(),
    statusEl: new FakeElement(),
    boundYtTabId: null,
    cachedVideoTitle: "YouTube Video",
    boundAiLabel: new FakeElement(),
    aiStatusText: new FakeElement(),
    aiModeSelect: new FakeElement(),
    ollamaModelInput: new FakeElement(),
    apiProviderSelect: new FakeElement(),
    thinkingCheckbox: new FakeElement(),
    slider: new FakeElement(),
    sliderVal: new FakeElement(),
    showContextCheckbox: new FakeElement(),
    contextSection: new FakeElement(),
    aiPreferencesInput: new FakeElement(),
    aiPreferencesStatus: new FakeElement(),
    aiUrlInput: new FakeElement(),
    aiUrlStatus: new FakeElement(),
    apiKeyInput: new FakeElement(),
    apiModelInput: new FakeElement(),
    showApiKeyCheckbox: new FakeElement(),
    recommendationSearchInput: new FakeElement(),
    recommendationCategorySelect: new FakeElement(),
    playlistBackButton: new FakeElement(),
    voiceInputButton: new FakeElement(),
    followupVoiceInputButton: new FakeElement(),
    questionVoiceControls: { status: new FakeElement() },
    followupVoiceControls: { status: new FakeElement() },
  };
  let activeTab = {
    id: 12,
    url: "https://chatgpt.com/",
    title: "ChatGPT",
  };
  let recommendationLoads = 0;
  let recommendationRenders = 0;
  let refreshes = 0;
  const sandbox = {
    ...globals,
    API_PROVIDERS: { openai: {}, google: {} },
    DEFAULT_AI_URL: "https://chatgpt.com/",
    aiUrl: "https://chatgpt.com/",
    aiConversationStarted: false,
    aiPreferences: "",
    userEditedContext: false,
    recommendationsSection: new FakeElement(),
    recommendationPlaylists: [
      { id: "course", parent_id: null },
      { id: "chapter", parent_id: "course" },
    ],
    selectedPlaylistId: "chapter",
    recommendationVideosExpanded: true,
    URL,
    document: {
      getElementById(id) {
        return (elements[id] ||= new FakeElement());
      },
    },
    chrome: {
      storage: {
        local: {
          get(keys, callback) {
            const values = Array.isArray(keys)
              ? Object.fromEntries(keys.map((key) => [key, storage[key]]))
              : { [keys]: storage[keys] };
            if (callback) {
              callback(values);
              return;
            }
            return Promise.resolve(values);
          },
          async set(values) {
            storageWrites.push(values);
            Object.assign(storage, values);
          },
        },
      },
      tabs: {
        query: async () => [activeTab],
        create: async (options) => {
          createdTabs.push(options);
          return { id: 77 };
        },
        get: async () => ({
          id: 77,
          title: "Configured AI",
          status: "complete",
        }),
        onUpdated: {
          addListener() {},
          removeListener() {},
        },
      },
    },
    setShowContext(show) {
      globals.showContextCheckbox.checked = show;
      globals.contextSection.hidden = !show;
    },
    initializeAiPreferences(value) {
      sandbox.aiPreferences = value;
      globals.aiPreferencesInput.value = value;
    },
    initializeAiUrl(value) {
      sandbox.aiUrl = value;
      globals.aiUrlInput.value = value;
    },
    updateApiProviderUI() {},
    getAiSourceIdentity: () => "api:openai:model",
    refreshAiIndicator() {
      refreshes++;
      globals.aiStatusText.textContent = globals.boundAiLabel.dataset.tabId
        ? `Connected: ${globals.boundAiLabel.dataset.tabTitle}`
        : "No AI tab selected";
    },
    setYtIndicator() {},
    refreshContextBox() {},
    sendMessageWithAutoInject: async () => ({ ok: true }),
    requestAiUrlPermission: async () => true,
    waitForTabLoad: async () => {},
    setAiIndicator(state, message) {
      globals.aiStatusText.textContent = message;
      globals.boundAiLabel.classList.add(`badge-${state}`);
    },
    handleVoiceInputClick() {},
    getSpeechRecognitionConstructor: speechRecognitionSupported
      ? () => function SpeechRecognition() {}
      : () => undefined,
    loadRecommendations() {
      recommendationLoads++;
    },
    renderRecommendations() {
      recommendationRenders++;
    },
    remoteLog() {},
  };
  runSource("sidepanel/sidepanel.js", sandbox);
  return {
    sandbox,
    elements,
    storage,
    storageWrites,
    createdTabs,
    recommendationLoads: () => recommendationLoads,
    recommendationRenders: () => recommendationRenders,
    refreshes: () => refreshes,
    setActiveTab(tab) {
      activeTab = tab;
    },
  };
}

/**
 * verifies:REQ-L2-AI-SOURCE-CONFIG-001
 * verifies:REQ-L2-SP-CONTEXT-VISIBILITY-001
 * verifies:REQ-L2-SP-VOICE-INPUT-001
 * verifies:REQ-L2-SP-VOICE-INPUT-002
 * verifies:REQ-L2-SP-VOICE-INPUT-003
 */
test("L2_sidepanel_startup_applies_context_and_voice_states", () => {
  const supported = createSidepanelStartupSandbox({
    storedValues: { showContext: false },
  });

  assert.equal(supported.sandbox.contextSection.hidden, true);
  assert.equal(supported.sandbox.showContextCheckbox.checked, false);
  assert.equal(supported.sandbox.ollamaSection.style.display, "block");
  assert.equal(
    supported.sandbox.voiceInputButton.listeners.click,
    supported.sandbox.handleVoiceInputClick,
  );
  assert.equal(
    supported.sandbox.followupVoiceInputButton.listeners.click,
    supported.sandbox.handleVoiceInputClick,
  );

  const unsupported = createSidepanelStartupSandbox({
    speechRecognitionSupported: false,
  });
  assert.equal(unsupported.sandbox.voiceInputButton.disabled, true);
  assert.equal(unsupported.sandbox.followupVoiceInputButton.disabled, true);
  assert.equal(
    unsupported.sandbox.questionVoiceControls.status.textContent,
    "Voice input is not supported by this browser.",
  );
  assert.equal(
    unsupported.sandbox.followupVoiceControls.status.textContent,
    "Voice input is not supported by this browser.",
  );
});

/**
 * verifies:REQ-L2-AI-SOURCE-CONFIG-001
 * verifies:REQ-L2-SP-CATALOG-INITIALIZATION-001
 * verifies:REQ-L2-SP-CATALOG-HIERARCHY-001
 * verifies:REQ-L2-SP-CATALOG-SEARCH-001
 */
test("L2_sidepanel_startup_loads_catalog_and_binds_catalog_controls", () => {
  const startup = createSidepanelStartupSandbox();
  const { sandbox } = startup;

  assert.equal(startup.recommendationLoads(), 1);
  assert.equal(sandbox.ollamaSection.style.display, "block");
  sandbox.recommendationSearchInput.listeners.input();
  sandbox.recommendationCategorySelect.listeners.change();
  assert.equal(startup.recommendationRenders(), 2);

  sandbox.playlistBackButton.listeners.click();
  assert.equal(sandbox.selectedPlaylistId, "course");
  assert.equal(sandbox.recommendationVideosExpanded, false);
  sandbox.playlistBackButton.listeners.click();
  assert.equal(sandbox.selectedPlaylistId, null);
});

/**
 * verifies:REQ-L2-AI-SOURCE-CONFIG-001
 * verifies:REQ-L2-AI-SOURCE-CONFIG-002
 * verifies:REQ-L2-AI-SOURCE-CONFIG-003
 * verifies:REQ-L2-AI-SOURCE-CONFIG-004
 * verifies:REQ-L2-AI-SOURCE-STATUS-001
 */
test("L2_sidepanel_startup_binds_ai_source_controls_and_status", async () => {
  const startup = createSidepanelStartupSandbox();
  const { sandbox, elements, storage, createdTabs } = startup;

  assert.equal(startup.refreshes() > 0, true);
  assert.equal(sandbox.aiStatusText.textContent, "No AI tab selected");
  sandbox.ollamaModelInput.listeners.change();
  sandbox.showApiKeyCheckbox.checked = true;
  sandbox.showApiKeyCheckbox.listeners.change();
  assert.equal(sandbox.aiConversationStarted, false);
  assert.equal(sandbox.apiKeyInput.type, "text");

  await elements["bind-ai-btn"].listeners.click();
  assert.equal(storage.aiTabId, 12);
  startup.setActiveTab({
    id: 33,
    url: "https://youtube.com/watch?v=lesson",
  });
  await elements["bind-ai-btn"].listeners.click();
  assert.equal(storage.aiTabId, 77);
  assert.equal(createdTabs[0].url, "https://chatgpt.com/");
  assert.equal(createdTabs[0].active, true);
});

/**
 * verifies:REQ-L2-SP-CONTEXT-PROMPT-001
 * verifies:REQ-L2-SP-CONTEXT-PROMPT-002
 */
test("L2_context_prompt_initial_and_followup_format", () => {
  const sandbox = runSource("sidepanel/sidepanel-prompt.js");
  const first = sandbox.buildContextualAiPrompt({
    identityChanged: true,
    contextChanged: true,
    preferences: "Be concise.",
    title: "Study Video",
    chapter: "2:15",
    context: "Transcript text.",
    question: "Explain this.",
  });
  const followup = sandbox.buildContextualAiPrompt({
    identityChanged: false,
    contextChanged: false,
    preferences: "Be concise.",
    title: "Study Video",
    chapter: "2:15",
    context: "Transcript text.",
    question: "Give an example.",
  });

  assert.equal(
    first,
    "My preferences are Be concise.\nI am watching YT Video: Study Video at Chapter:2:15 with context:Transcript text. My Question: Explain this.",
  );
  assert.equal(followup, "Give an example.");
});

/**
 * verifies:REQ-L2-SP-LAYOUT-001
 * verifies:REQ-L2-SP-LAYOUT-002
 * verifies:REQ-L2-SP-SETTINGS-VIEW-001
 */
test("L2_sidepanel_layout_and_settings_view", () => {
  const elements = elementMap([
    "mainView",
    "settingsView",
    "settingsButton",
    "settingsCloseButton",
    "showContextCheckbox",
    "contextSection",
    "aiPreferencesInput",
    "aiPreferencesStatus",
    "aiUrlInput",
    "aiUrlStatus",
    "recommendationsSection",
    "aiSourcePanel",
  ]);
  const sandbox = runSource("sidepanel/sidepanel-settings.js", {
    ...elements,
    chrome: { storage: { local: { set: async () => {} } } },
    DEFAULT_AI_URL: "https://chatgpt.com/",
    URL,
  });

  assert.equal(elements.recommendationsSection.open, true);
  assert.equal(elements.aiSourcePanel.open, true);
  sandbox.handleSettingsButtonClick();
  assert.equal(elements.mainView.hidden, true);
  assert.equal(elements.settingsView.hidden, false);
  assert.equal(elements.settingsButton.attributes["aria-expanded"], "true");
  assert.equal(elements.settingsCloseButton.focused, true);
  sandbox.handleSettingsCloseButtonClick();
  assert.equal(elements.mainView.hidden, false);
  assert.equal(elements.settingsView.hidden, true);
  assert.equal(elements.settingsButton.attributes["aria-expanded"], "false");
});

/**
 * verifies:REQ-L2-SP-LAYOUT-001
 * verifies:REQ-L2-SP-CONTEXT-VISIBILITY-001
 * verifies:REQ-L2-SP-AI-PREFERENCE-PERSISTENCE-001
 */
test("L2_context_visibility_and_ai_preferences_persist", async () => {
  const stored = {};
  const elements = elementMap([
    "mainView",
    "settingsView",
    "settingsButton",
    "settingsCloseButton",
    "showContextCheckbox",
    "contextSection",
    "aiPreferencesInput",
    "aiPreferencesStatus",
    "aiUrlInput",
    "aiUrlStatus",
    "recommendationsSection",
    "aiSourcePanel",
  ]);
  const sandbox = runSource("sidepanel/sidepanel-settings.js", {
    ...elements,
    chrome: {
      storage: {
        local: {
          set: async (values) => Object.assign(stored, values),
        },
      },
    },
    DEFAULT_AI_URL: "https://chatgpt.com/",
    URL,
  });

  sandbox.initializeAiPreferences("saved preferences");
  assert.equal(elements.aiPreferencesInput.value, "saved preferences");
  assert.equal(sandbox.aiPreferences, "saved preferences");
  assert.equal(elements.recommendationsSection.open, true);
  assert.equal(elements.aiSourcePanel.open, true);
  elements.showContextCheckbox.checked = false;
  sandbox.handleShowContextChange();
  elements.aiPreferencesInput.value = "  concise  ";
  await sandbox.handleAiPreferencesChange();

  assert.equal(elements.contextSection.hidden, true);
  assert.equal(
    JSON.stringify(stored),
    JSON.stringify({ showContext: false, aiPreferences: "concise" }),
  );
  assert.equal(elements.aiPreferencesStatus.textContent, "AI preferences saved.");
});

/**
 * verifies:REQ-L2-SP-LAYOUT-001
 * verifies:REQ-L2-SP-AI-URL-PERSISTENCE-001
 */
test("L2_preferred_ai_url_is_validated_and_persisted", async () => {
  const stored = {};
  const elements = elementMap([
    "mainView",
    "settingsView",
    "settingsButton",
    "settingsCloseButton",
    "showContextCheckbox",
    "contextSection",
    "aiPreferencesInput",
    "aiPreferencesStatus",
    "aiUrlInput",
    "aiUrlStatus",
    "recommendationsSection",
    "aiSourcePanel",
  ]);
  const sandbox = runSource("sidepanel/sidepanel-settings.js", {
    ...elements,
    chrome: {
      storage: {
        local: {
          set: async (values) => Object.assign(stored, values),
        },
      },
    },
    DEFAULT_AI_URL: "https://chatgpt.com/",
    URL,
  });

  sandbox.initializeAiUrl("https://saved.example/chat");
  assert.equal(elements.aiUrlInput.value, "https://saved.example/chat");
  assert.equal(sandbox.aiUrl, "https://saved.example/chat");
  const coreElementIds = [];
  runSource("sidepanel/sidepanel-core.js", {
    document: {
      getElementById(id) {
        coreElementIds.push(id);
        return null;
      },
    },
  });
  assert.ok(coreElementIds.includes("recommendations-section"));
  assert.ok(coreElementIds.includes("ai-source-panel"));
  assert.equal(elements.recommendationsSection.open, true);
  assert.equal(elements.aiSourcePanel.open, true);
  elements.aiUrlInput.value = " https://example.com/chat ";
  await sandbox.handleAiUrlChange();
  assert.equal(stored.aiUrl, "https://example.com/chat");
  assert.equal(sandbox.normalizeAiUrl("http://localhost:11434"), "http://localhost:11434/");
  assert.throws(() => sandbox.normalizeAiUrl("http://example.com"), /HTTPS URL/);
  assert.throws(() => sandbox.normalizeAiUrl("https://user:pass@example.com"), /credentials/);
});

/**
 * verifies:REQ-L2-SP-LOOKBACK-PERSISTENCE-001
 */
test("L2_lookback_setting_is_saved_and_refreshes_context", () => {
  const elements = elementMap([
    "bind-yt-btn",
    "yt-status-text",
    "lookback-slider",
    "slider-val",
    "chunk-count",
    "context-box",
  ]);
  const stored = {};
  const sandbox = runSource("sidepanel/sidepanel-youtube.js", {
    document: {
      getElementById: (id) => elements[id],
      activeElement: null,
    },
    chrome: {
      runtime: { lastError: null },
      storage: { local: { set: (values) => Object.assign(stored, values) } },
      tabs: { sendMessage() {} },
    },
    setInterval() {},
  });

  elements["lookback-slider"].value = "90";
  sandbox.updateLookbackSetting();

  assert.equal(stored.lookbackSeconds, 90);
  assert.equal(elements["slider-val"].textContent, 90);
  assert.equal(elements["yt-status-text"].textContent, "Disconnected — No YouTube tab selected");
});

/**
 * verifies:REQ-L2-SP-VOICE-INPUT-001
 * verifies:REQ-L2-SP-VOICE-INPUT-002
 */
test("L2_voice_input_appends_to_both_prompt_targets", () => {
  const sandbox = runSource("sidepanel/sidepanel-voice.js", {
    window: { SpeechRecognition: function SpeechRecognition() {} },
  });
  const question = { value: "What is" };
  const followup = { value: "" };

  sandbox.appendVoiceTranscript("gravity", question);
  sandbox.appendVoiceTranscript("Explain more", followup);

  assert.equal(sandbox.getSpeechRecognitionConstructor().name, "SpeechRecognition");
  assert.equal(question.value, "What is gravity");
  assert.equal(followup.value, "Explain more");
});

/**
 * verifies:REQ-L2-SP-VOICE-INPUT-001
 * verifies:REQ-L2-SP-VOICE-INPUT-002
 */
test("L2_voice_input_starts_stops_and_appends_final_transcripts", () => {
  const recognitions = [];
  class FakeSpeechRecognition {
    start() {
      this.onstart();
    }

    stop() {
      this.onend();
    }
  }
  const questionVoiceControls = {
    input: new FakeElement(),
    button: new FakeElement(),
    label: new FakeElement(),
    status: new FakeElement(),
    promptName: "question",
  };
  questionVoiceControls.input.value = "What is";
  const followupVoiceControls = {
    input: new FakeElement(),
    button: new FakeElement(),
    label: new FakeElement(),
    status: new FakeElement(),
    promptName: "follow-up",
  };
  const sandbox = runSource("sidepanel/sidepanel-voice.js", {
    window: {
      SpeechRecognition: class extends FakeSpeechRecognition {
        constructor() {
          super();
          recognitions.push(this);
        }
      },
    },
    navigator: { language: "en-GB" },
    activeSpeechRecognition: null,
    activeVoiceInputControls: null,
    questionVoiceControls,
    followupVoiceControls,
    questionVoiceInput: questionVoiceControls.input,
    followupVoiceInput: followupVoiceControls.input,
    questionVoiceInputButton: questionVoiceControls.button,
    followupVoiceInputButton: followupVoiceControls.button,
  });

  sandbox.handleVoiceInputClick({
    currentTarget: questionVoiceControls.button,
  });
  assert.equal(recognitions[0].lang, "en-GB");
  assert.equal(questionVoiceControls.status.textContent, "Listening...");
  recognitions[0].onresult({
    resultIndex: 0,
    results: [
      Object.assign([{ transcript: "gravity" }], { isFinal: true }),
    ],
  });
  sandbox.handleVoiceInputClick({
    currentTarget: questionVoiceControls.button,
  });

  sandbox.handleVoiceInputClick({
    currentTarget: followupVoiceControls.button,
  });
  recognitions[1].onresult({
    resultIndex: 0,
    results: [
      Object.assign([{ transcript: "an example" }], { isFinal: true }),
    ],
  });
  sandbox.handleVoiceInputClick({
    currentTarget: followupVoiceControls.button,
  });

  assert.equal(questionVoiceControls.input.value, "What is gravity");
  assert.equal(followupVoiceControls.input.value, "an example");
  assert.equal(questionVoiceControls.status.textContent, "Dictation added to the prompt.");
  assert.equal(followupVoiceControls.status.textContent, "Dictation added to the prompt.");
});

/**
 * verifies:REQ-L2-SP-VOICE-INPUT-003
 */
test("L2_voice_input_reports_unsupported_and_recognition_errors", () => {
  const sandbox = runSource("sidepanel/sidepanel-voice.js", {
    window: {},
    navigator: { language: "en-US" },
    activeSpeechRecognition: null,
    activeVoiceInputControls: null,
  });
  const controls = {
    input: new FakeElement(),
    button: new FakeElement(),
    label: new FakeElement(),
    status: new FakeElement(),
    promptName: "question",
  };

  sandbox.startVoiceInput(controls);
  assert.equal(controls.button.disabled, true);
  assert.match(controls.status.textContent, /not supported/);
  assert.match(sandbox.speechRecognitionErrorMessage("not-allowed"), /Microphone access was denied/);
  assert.match(sandbox.speechRecognitionErrorMessage("network"), /network connection/);
});

/**
 * verifies:REQ-L2-SP-QUESTION-VALIDATION-001
 */
test("L2_empty_question_is_rejected_and_focused", async () => {
  const coreElementIds = [];
  const submission = createChatSubmitSandbox({ question: "   " });
  runSource("sidepanel/sidepanel-core.js", {
    document: {
      getElementById(id) {
        coreElementIds.push(id);
        return id === "question"
          ? submission.questionInput
          : id === "status"
            ? submission.sandbox.statusEl
            : null;
      },
    },
  });
  assert.ok(coreElementIds.includes("question"));
  assert.ok(coreElementIds.includes("status"));

  await submission.sandbox.askQuestion();

  assert.equal(submission.questionInput.focused, true);
  assert.equal(submission.sandbox.statusEl.textContent, "Type a question first.");
});

/**
 * verifies:REQ-L2-SP-YOUTUBE-TAB-BINDING-001
 */
test("L2_sidepanel_binds_active_youtube_tab", async () => {
  const stored = [];
  const sentMessages = [];
  const indicatorUpdates = [];
  let refreshed = false;
  const recommendationsSection = new FakeElement();
  recommendationsSection.open = true;
  const sandbox = {
    statusEl: new FakeElement(),
    recommendationsSection,
    chrome: {
      tabs: {
        query: async () => [
          {
            id: 42,
            url: "https://www.youtube.com/watch?v=lesson",
            title: "Study Lesson",
          },
        ],
        sendMessage: (tabId, message, callback) => {
          sentMessages.push({ tabId, message });
          callback({ ok: true });
        },
      },
      runtime: { lastError: null },
      storage: {
        local: {
          set: async (value) => stored.push(value),
        },
      },
    },
    remoteLog() {},
    setYtIndicator: (state, message) =>
      indicatorUpdates.push({ state, message }),
    refreshContextBox: (force) => {
      refreshed = force;
    },
  };
  sandbox.sendMessageWithAutoInject = runFunction(
    "sidepanel/sidepanel-youtube.js",
    "sendMessageWithAutoInject",
    sandbox,
  );
  const bindYouTubeTab = runFunction(
    "sidepanel/sidepanel.js",
    "bindYouTubeTab",
    sandbox,
  );

  await bindYouTubeTab();

  assert.equal(
    JSON.stringify(stored),
    JSON.stringify([{ ytTabId: 42, ytTabTitle: "Study Lesson" }]),
  );
  assert.equal(
    JSON.stringify(sentMessages),
    JSON.stringify([{ tabId: 42, message: { type: "PING" } }]),
  );
  assert.equal(sandbox.boundYtTabId, 42);
  assert.equal(sandbox.cachedVideoTitle, "Study Lesson");
  assert.equal(sandbox.recommendationsSection.open, false);
  assert.equal(refreshed, true);
  assert.equal(indicatorUpdates[0].state, "yellow");
});

/**
 * verifies:REQ-L2-SP-PAUSE-SUBMISSION-001
 * verifies:REQ-L2-SP-CONTEXT-PROMPT-001
 */
test("L2_question_submission_pauses_video_and_dispatches_ai_prompt", async () => {
  const submission = createChatSubmitSandbox({
    question: "  Explain gravity  ",
  });
  submission.sandbox.aiPreferences = "Be brief.";

  await submission.sandbox.askQuestion();

  assert.equal(
    JSON.stringify(submission.tabMessages[0]),
    JSON.stringify({
      tabId: 7,
      message: { type: "PAUSE_AND_GET_CONTEXT", lookbackSeconds: 60 },
    }),
  );
  assert.equal(submission.sentMessages[0].type, "OPEN_AI_WITH_PROMPT");
  assert.match(submission.sentMessages[0].prompt, /Explain gravity/);
  assert.match(submission.sentMessages[0].prompt, /Transcript text/);
  assert.match(submission.sentMessages[0].prompt, /Be brief\./);
  assert.equal(submission.storage.aiContextVideoId, "video-1");
});

/**
 * verifies:REQ-L2-SP-YOUTUBE-TAB-BINDING-001
 */
test("L2_question_submission_treats_closed_youtube_tab_as_unbound", async () => {
  const submission = createChatSubmitSandbox({
    question: "Explain gravity",
  });
  submission.sandbox.chrome.tabs.get = async () => {
    throw new Error("No tab with id");
  };

  await submission.sandbox.askQuestion();

  assert.equal(submission.sandbox.boundYtTabId, null);
  assert.equal(submission.storage.ytTabId, undefined);
  assert.equal(
    submission.sandbox.statusEl.textContent,
    "Connect a YouTube tab first.",
  );
  assert.equal(submission.tabMessages.length, 0);
});

/**
 * verifies:REQ-L2-AI-SOURCE-CONFIG-004
 * verifies:REQ-L2-SP-CONTEXT-PROMPT-001
 * verifies:REQ-L2-SP-PAUSE-SUBMISSION-001
 */
test("L2_tab_question_opens_configured_ai_url_when_no_ai_tab_is_bound", async () => {
  const submission = createChatSubmitSandbox({
    question: "Explain gravity",
  });
  submission.sandbox.aiModeSelect.value = "tab";
  let permissionRequests = 0;
  let tabCreations = 0;
  submission.sandbox.requestAiUrlPermission = async () => {
    permissionRequests++;
    return true;
  };
  submission.sandbox.createAndBindAiTab = async () => {
    tabCreations++;
    return { id: 42, title: "ChatGPT" };
  };

  await submission.sandbox.askQuestion();

  assert.equal(permissionRequests, 1);
  assert.equal(tabCreations, 1);
  assert.equal(submission.tabMessages[0].message.type, "PAUSE_AND_GET_CONTEXT");
  assert.equal(submission.sentMessages[0].mode, "tab");
  assert.equal(submission.sentMessages[0].provider, "ChatGPT");
  assert.equal(submission.sentMessages[0].type, "OPEN_AI_WITH_PROMPT");
  assert.match(submission.sentMessages[0].prompt, /I am watching YT Video/);
});

/**
 * verifies:REQ-L2-AI-SOURCE-CONFIG-004
 * verifies:REQ-L2-SP-CONTEXT-PROMPT-001
 * verifies:REQ-L2-SP-PAUSE-SUBMISSION-001
 */
test("L2_tab_question_rebinds_when_the_previously_bound_ai_tab_is_closed", async () => {
  const submission = createChatSubmitSandbox({
    question: "Explain gravity",
  });
  submission.sandbox.aiModeSelect.value = "tab";
  submission.sandbox.boundAiLabel.dataset.tabId = "42";
  submission.sandbox.boundAiLabel.dataset.tabTitle = "Old AI tab";
  submission.storage.aiTabId = 42;
  submission.storage.aiTabTitle = "Old AI tab";
  let permissionRequests = 0;
  let tabCreations = 0;
  submission.sandbox.chrome.tabs.get = async (tabId) => {
    if (tabId === 42) throw new Error("No tab with id");
    return { id: tabId };
  };
  submission.sandbox.requestAiUrlPermission = async () => {
    permissionRequests++;
    return true;
  };
  submission.sandbox.createAndBindAiTab = async () => {
    tabCreations++;
    return { id: 43, title: "Replacement AI tab" };
  };

  await submission.sandbox.askQuestion();

  assert.equal(permissionRequests, 1);
  assert.equal(tabCreations, 1);
  assert.equal(submission.storage.aiTabId, undefined);
  assert.equal(submission.sandbox.boundAiLabel.dataset.tabId, undefined);
  assert.equal(submission.sentMessages[0].provider, "Replacement AI tab");
});

/**
 * verifies:REQ-L2-SP-FOLLOW-UP-SUBMISSION-001
 * verifies:REQ-L2-SP-CONTEXT-PROMPT-002
 */
test("L2_followup_submission_routes_the_followup_prompt", async () => {
  const submission = createChatSubmitSandbox({
    followup: "  Give an example  ",
    storedValues: {
      aiContextVideoId: "video-1",
      aiContextTitle: "Study Lesson",
      aiContextChapter: "1:30",
      aiContextText: "Previous transcript",
      aiContextMode: "ollama",
      aiContextProvider: "qwen",
      aiContextPreferences: "",
    },
  });
  submission.sandbox.aiModeSelect.value = "ollama";
  submission.sandbox.ollamaModelInput.value = "qwen";
  submission.sandbox.aiPreferences = "";
  submission.sandbox.thinkingCheckbox.checked = true;

  await submission.sandbox.sendFollowUp();

  assert.equal(submission.followupInput.value, "");
  assert.equal(submission.sentMessages[0].type, "FOLLOW_UP_PROMPT");
  assert.match(submission.sentMessages[0].prompt, /Give an example/);
  assert.match(submission.sentMessages[0].prompt, /Transcript text/);
  assert.equal(submission.tabMessages[0].message.type, "GET_CONTEXT");
  assert.equal(submission.storage.aiContextText, "Transcript text");
});

/**
 * verifies:REQ-L2-SP-ENTER-SUBMISSION-001
 * verifies:REQ-L2-SP-ENTER-SUBMISSION-002
 * verifies:REQ-L2-SP-CONTEXT-PROMPT-001
 * verifies:REQ-L2-SP-CONTEXT-PROMPT-002
 * verifies:REQ-L2-SP-PAUSE-SUBMISSION-001
 * verifies:REQ-L2-SP-FOLLOW-UP-SUBMISSION-001
 */
test("L2_enter_and_shift_enter_have_distinct_submission_behavior", async () => {
  const submission = createChatSubmitSandbox({
    question: "Explain gravity",
    followup: "Give an example",
  });
  let prevented = 0;
  const enter = {
    key: "Enter",
    shiftKey: false,
    repeat: false,
    isComposing: false,
    preventDefault: () => prevented++,
  };

  submission.sandbox.handleQuestionKeydown(enter);
  await new Promise(setImmediate);
  submission.sandbox.handleFollowupKeydown({ ...enter });
  await new Promise(setImmediate);
  submission.sandbox.handleQuestionKeydown({ ...enter, shiftKey: true });
  submission.sandbox.handleQuestionKeydown({ ...enter, repeat: true });
  submission.sandbox.handleQuestionKeydown({ ...enter, isComposing: true });

  assert.equal(submission.sentMessages.length, 2);
  assert.equal(submission.sentMessages[0].type, "OPEN_AI_WITH_PROMPT");
  assert.equal(submission.sentMessages[1].type, "FOLLOW_UP_PROMPT");
  assert.equal(submission.followupInput.value, "");
  assert.equal(prevented, 2);
});

/**
 * verifies:REQ-L2-SP-QUICK-PROMPT-001
 * verifies:REQ-L2-SP-CONTEXT-PROMPT-001
 */
test("L2_quick_prompt_populates_question_and_submits", async () => {
  const quickPrompt = new FakeElement();
  quickPrompt.dataset.prompt = "Summarize this";
  const submission = createChatSubmitSandbox({
    quickPromptButtons: [quickPrompt],
  });
  submission.askButton.click = function () {
    this.clicked = true;
    this.pendingClick = this.listeners.click?.({
      currentTarget: this,
      preventDefault() {},
    });
  };

  quickPrompt.click();
  await submission.askButton.pendingClick;

  assert.equal(submission.questionInput.value, "Summarize this");
  assert.equal(submission.askButton.clicked, true);
  assert.equal(submission.sentMessages[0].type, "OPEN_AI_WITH_PROMPT");
  assert.match(submission.sentMessages[0].prompt, /Summarize this/);
});

/**
 * verifies:REQ-L2-SP-QUESTION-CLEAR-001
 */
test("L2_return_to_youtube_clears_question_and_resumes_video", async () => {
  const sent = [];
  const submission = createChatSubmitSandbox({ question: "old question" });
  submission.sandbox.sendMessageWithAutoInject = async (tabId, message) => {
    sent.push({ tabId, message });
    return { ok: true };
  };

  await submission.sandbox.returnToYouTube();

  assert.equal(submission.questionInput.value, "");
  assert.equal(
    JSON.stringify(submission.tabUpdates[0]),
    JSON.stringify({ tabId: 11, options: { active: true } }),
  );
  assert.equal(sent[0].message.type, "RESUME_VIDEO");
});

/**
 * verifies:REQ-L2-SP-CHAT-RENDERING-001
 * verifies:REQ-L2-SP-CHAT-RENDERING-002
 * verifies:REQ-L2-SP-CHAT-RENDERING-003
 * verifies:REQ-L2-AI-SOURCE-STATUS-001
 */
test("L2_chat_rendering_and_context_clear", () => {
  const chatThread = new FakeElement();
  const followupSection = new FakeElement();
  const aiBubble = new FakeElement();
  const selectors = {
    ".thinking-box": new FakeElement(),
    ".thinking-summary": new FakeElement(),
    ".thinking-content": new FakeElement(),
    ".answer-content": new FakeElement(),
  };
  aiBubble.selectors = selectors;
  const sandbox = {
    document: {
      getElementById: (id) =>
        id === "chat-thread" ? chatThread : followupSection,
      createElement: () => {
        const node = new FakeElement();
        node.selectors = selectors;
        return node;
      },
    },
    renderMarkdown: (text) => `rendered:${text}`,
  };
  runSource("sidepanel/sidepanel-chat.js", sandbox);
  sandbox.appendUserBubble("Question");
  sandbox.updateOrCreateAiBubble("Answer", "Reasoning", false);

  assert.equal(chatThread.children.length, 2);
  assert.equal(chatThread.children[0].textContent, "Question");
  assert.equal(selectors[".answer-content"].innerHTML, "rendered:Answer");
  sandbox.updateOrCreateAiBubble("Final", "Done", true);
  sandbox.clearChatThread();
  assert.equal(chatThread.innerHTML, "");
  assert.equal(chatThread.children.length, 0);

  const runtimeIndicators = [];
  const runtimeStorage = [];
  let runtimeListener;
  const runtimeSandbox = {
    statusEl: new FakeElement(),
    aiConversationStarted: false,
    chrome: {
      runtime: {
        onMessage: {
          addListener: (listener) => {
            runtimeListener = listener;
          },
        },
      },
      storage: {
        local: { set: (values) => runtimeStorage.push(values) },
      },
    },
    getAiSourceIdentity: () => "api:openai:gpt-test",
    setAiIndicator: (state, message) =>
      runtimeIndicators.push({ state, message }),
    refreshAiIndicator() {},
    updateOrCreateAiBubble: (...args) =>
      sandbox.updateOrCreateAiBubble(...args),
  };
  runSource("sidepanel/sidepanel-runtime.js", runtimeSandbox);
  assert.equal(
    runtimeListener,
    runtimeSandbox.handleSidepanelRuntimeMessage,
  );

  runtimeListener({ type: "AI_STATUS", text: "Sending to OpenAI..." });
  assert.equal(runtimeSandbox.statusEl.textContent, "Sending to OpenAI...");
  assert.equal(runtimeIndicators[0].state, "yellow");

  runtimeListener({
    type: "AI_RESULT",
    header: "Answer:",
    answer: "Final response",
    thinking: "Reasoning",
    isFinal: true,
  });
  assert.equal(runtimeSandbox.statusEl.textContent, "Answer:");
  assert.equal(runtimeSandbox.aiConversationStarted, true);
  assert.equal(runtimeStorage[0].aiConversationSource, "api:openai:gpt-test");
  assert.equal(selectors[".answer-content"].innerHTML, "rendered:Final response");
});

/**
 * verifies:REQ-L2-SP-CATALOG-INITIALIZATION-001
 * verifies:REQ-L2-SP-CATALOG-DELTA-MERGE-002
 */
test("L2_catalog_normalization_merge_and_delta_updates", () => {
  const sandbox = runSource("sidepanel/sidepanel-recommendations.js");
  const bundled = sandbox.normalizeRecommendationCatalog({
    recommendations: [
      {
        id: "course",
        title: "Course",
        children: [
          {
            id: "video-1",
            title: "Lesson",
            url: "https://youtu.be/video-1",
            category: "Science",
          },
        ],
      },
    ],
  });
  const merged = sandbox.mergeRecommendationCatalogs(bundled, {
    playlists: [],
    videos: [
      {
        id: "video-1",
        title: "Lesson",
        url: "https://youtu.be/video-1",
        category: "Science",
        tags: ["physics"],
      },
    ],
  });
  const updated = sandbox.applyRecommendationUpdates(merged, {
    delete_videos: ["video-1"],
    upsert_videos: [
      {
        id: "video-2",
        title: "New lesson",
        url: "https://youtu.be/video-2",
        category: "Science",
      },
    ],
  });

  assert.deepEqual([...bundled.videos[0].playlist_ids], ["course"]);
  assert.deepEqual([...merged.videos[0].tags], ["physics"]);
  assert.deepEqual(Array.from(updated.videos, (video) => video.id), ["video-2"]);
  assert.throws(
    () =>
      sandbox.normalizeRecommendationCatalog({
        recommendations: [{ id: "bad", title: "Bad", children: {} }],
      }),
    /must be an array/,
  );
});

/**
 * verifies:REQ-L2-SP-CATALOG-INITIALIZATION-001
 * verifies:REQ-L2-SP-CATALOG-INITIALIZATION-002
 * verifies:REQ-L2-SP-CATALOG-DELTA-MERGE-001
 */
test("L2_catalog_initialization_requests_and_merges_server_catalog", async () => {
  const stored = {
    serverRecommendationCatalog: {
      playlists: [],
      videos: [
        {
          id: "stale",
          title: "Stale",
          url: "https://youtu.be/stale",
          category: "Old",
        },
      ],
    },
    recommendationVersion: "1.0.0",
  };
  const status = new FakeElement();
  const options = [];
  const requests = [];
  class Option {
    constructor(text, value) {
      this.text = text;
      this.value = value;
    }
  }
  const sandbox = {
    Option,
    recommendationCategorySelect: {
      replaceChildren: (...items) => options.push(...items),
    },
    recommendationStatus: status,
    chrome: {
      runtime: { getURL: (url) => `extension://${url}` },
      storage: {
        local: {
          get: async () => stored,
          set: async (values) => Object.assign(stored, values),
        },
      },
    },
    fetch: async (url) => {
      requests.push(url);
      return url.startsWith("extension://")
        ? {
            ok: true,
            json: async () => ({
              recommendations: [
                {
                  id: "bundled",
                  title: "Bundled",
                  url: "https://youtu.be/bundled",
                  category: "History",
                },
              ],
            }),
          }
        : {
            ok: true,
            json: async () => ({
              version: "2.0.0",
              full: true,
              catalog: {
                playlists: [],
                videos: [
                  {
                    id: "server",
                    title: "Server",
                    url: "https://youtu.be/server",
                    category: "Science",
                  },
                ],
              },
            }),
          };
    },
  };
  runSource("sidepanel/sidepanel-recommendations.js", sandbox);
  runSource("sidepanel/sidepanel-prompt.js", sandbox);
  sandbox.renderRecommendations = () => {};

  await sandbox.loadRecommendations();

  assert.equal(sandbox.recommendations.length, 2);
  assert.equal(sandbox.recommendations.some((video) => video.id === "server"), true);
  assert.equal(sandbox.recommendations.some((video) => video.id === "stale"), false);
  assert.equal(requests[1], "http://127.0.0.1:8000/api/recommendations?version=1.0.0");
  assert.equal(stored.recommendationVersion, "2.0.0");
  assert.deepEqual(options.map((option) => option.value), ["", "History", "Science"]);
});

/**
 * verifies:REQ-L2-SP-CATALOG-INITIALIZATION-001
 * verifies:REQ-L2-SP-CATALOG-DELTA-MERGE-002
 */
test("L2_catalog_loading_merges_bundled_catalog_and_applies_server_delta", async () => {
  const stored = {
    serverRecommendationCatalog: {
      playlists: [],
      videos: [
        {
          id: "stale",
          title: "Stale lesson",
          url: "https://youtu.be/stale",
          category: "Old",
        },
      ],
    },
    recommendationVersion: "2.0.0",
  };
  const sandbox = {
    Option: class {
      constructor(text, value) {
        this.text = text;
        this.value = value;
      }
    },
    recommendationCategorySelect: { replaceChildren() {} },
    recommendationStatus: new FakeElement(),
    chrome: {
      runtime: { getURL: (url) => `extension://${url}` },
      storage: {
        local: {
          get: async () => stored,
          set: async (values) => Object.assign(stored, values),
        },
      },
    },
    fetch: async (url) =>
      url.startsWith("extension://")
        ? {
            ok: true,
            json: async () => ({
              recommendations: [
                {
                  id: "bundled",
                  title: "Built-in lesson",
                  url: "https://youtu.be/bundled",
                  category: "History",
                },
              ],
            }),
          }
        : {
            ok: true,
            json: async () => ({
              version: "2.1.0",
              full: false,
              updates: {
                delete_videos: ["stale"],
                upsert_videos: [
                  {
                    id: "new",
                    title: "New lesson",
                    url: "https://youtu.be/new",
                    category: "Science",
                  },
                ],
              },
            }),
          },
  };
  runSource("sidepanel/sidepanel-recommendations.js", sandbox);
  runSource("sidepanel/sidepanel-prompt.js", sandbox);
  sandbox.renderRecommendations = () => {};

  await sandbox.loadRecommendations();

  assert.deepEqual(
    Array.from(sandbox.recommendations, (video) => video.id),
    ["bundled", "new"],
  );
  assert.equal(stored.recommendationVersion, "2.1.0");
  assert.deepEqual(
    Array.from(stored.serverRecommendationCatalog.videos, (video) => video.id),
    ["new"],
  );
});

/**
 * verifies:REQ-L2-SP-CATALOG-INITIALIZATION-001
 */
test("L2_catalog_initialization_uses_cached_server_catalog_when_offline", async () => {
  const stored = {
    serverRecommendationCatalog: {
      playlists: [],
      videos: [
        {
          id: "cached",
          title: "Cached lesson",
          url: "https://youtu.be/cached",
          category: "Science",
        },
      ],
    },
    recommendationVersion: "2.0.0",
  };
  const sandbox = {
    Option: class {
      constructor(text, value) {
        this.text = text;
        this.value = value;
      }
    },
    recommendationCategorySelect: { replaceChildren() {} },
    recommendationStatus: new FakeElement(),
    chrome: {
      runtime: { getURL: (url) => `extension://${url}` },
      storage: {
        local: {
          get: async () => stored,
          set: async (values) => Object.assign(stored, values),
        },
      },
    },
    fetch: async (url) => {
      if (url.startsWith("extension://")) {
        return {
          ok: true,
          json: async () => ({ recommendations: [] }),
        };
      }
      throw new Error("offline");
    },
  };
  runSource("sidepanel/sidepanel-recommendations.js", sandbox);
  runSource("sidepanel/sidepanel-prompt.js", sandbox);
  sandbox.renderRecommendations = () => {};

  await sandbox.loadRecommendations();

  assert.equal(sandbox.recommendations[0].id, "cached");
  assert.match(sandbox.recommendationLoadNote, /using cached server catalog/);
});

/**
 * verifies:REQ-L2-SP-CATALOG-HIERARCHY-001
 * verifies:REQ-L2-SP-CATALOG-SEARCH-001
 */
test("L2_catalog_hierarchy_and_search_filter_rendered_videos", () => {
  const elements = {
    playlistBreadcrumb: new FakeElement(),
    playlistBackButton: new FakeElement(),
    recommendationsList: new FakeElement(),
    recommendationStatus: new FakeElement(),
    recommendationSearchInput: { value: "gravity" },
    recommendationCategorySelect: { value: "" },
  };
  const sandbox = {
    ...elements,
    recommendationLoadNote: "",
    recommendationVideosExpanded: true,
    selectedPlaylistId: null,
    recommendations: [
      {
        id: "video-1",
        title: "Gravity lesson",
        url: "https://youtu.be/1",
        category: "Science",
        description: "",
        playlist_ids: ["course"],
        tags: [],
      },
      {
        id: "video-2",
        title: "History lesson",
        url: "https://youtu.be/2",
        category: "History",
        playlist_ids: [],
        tags: [],
      },
    ],
    recommendationPlaylists: [
      { id: "course", title: "Physics", parent_id: null },
      { id: "chapter", title: "Mechanics", parent_id: "course" },
    ],
    document: { createElement: () => new FakeElement() },
  };
  runSource("sidepanel/sidepanel-recommendations.js", sandbox);

  elements.recommendationSearchInput.value = "";
  sandbox.renderRecommendations();
  assert.equal(elements.recommendationsList.renderedText.includes("Physics"), true);
  sandbox.selectedPlaylistId = "chapter";
  sandbox.renderRecommendations();
  assert.equal(elements.playlistBreadcrumb.renderedText.includes("Physics"), true);
  assert.equal(elements.playlistBreadcrumb.renderedText.includes("Mechanics"), true);
  sandbox.selectedPlaylistId = null;
  sandbox.recommendationVideosExpanded = true;
  elements.recommendationSearchInput.value = "gravity";
  sandbox.renderRecommendations();

  assert.deepEqual(
    Array.from(sandbox.getDescendantPlaylistIds("course")),
    ["course", "chapter"],
  );
  assert.equal(elements.recommendationsList.renderedText.includes("Gravity lesson"), true);
  assert.equal(elements.recommendationsList.renderedText.includes("History lesson"), false);
});

/**
 * verifies:REQ-L2-SP-RECOMMENDED-VIDEO-OPEN-001
 */
test("L2_recommended_video_opens_and_binds_as_source", async () => {
  const createdTabs = [];
  const sentMessages = [];
  const stored = [];
  const response = {
    cleanText: "Recommended transcript",
    count: 3,
    title: "Recommended lesson",
  };
  const sandbox = {
    boundYtTabId: null,
    cachedVideoTitle: "YouTube Video",
    userEditedContext: false,
    contextRefreshFailureLogged: false,
    boundYtLabel: new FakeElement(),
    ytStatusText: new FakeElement(),
    slider: { value: "60" },
    chunkCountEl: new FakeElement(),
    contextBox: new FakeElement(),
    recommendationStatus: new FakeElement(),
    recommendationsSection: new FakeElement(),
    statusEl: new FakeElement(),
    document: { activeElement: null },
    remoteLog() {},
    setTimeout: () => 1,
    clearTimeout() {},
    chrome: {
      runtime: { lastError: null },
      storage: {
        local: { set: async (value) => stored.push(value) },
      },
      tabs: {
        create: async (options) => {
          createdTabs.push(options);
          return { id: 24 };
        },
        onUpdated: {
          addListener() {},
          removeListener() {},
        },
        get: async () => ({ status: "complete" }),
        sendMessage: (tabId, message, callback) => {
          sentMessages.push({ tabId, message });
          callback(message.type === "PING" ? { ok: true } : response);
        },
      },
    },
  };
  sandbox.setYtIndicator = runFunction(
    "sidepanel/sidepanel-youtube.js",
    "setYtIndicator",
    sandbox,
  );
  sandbox.sendMessageWithAutoInject = runFunction(
    "sidepanel/sidepanel-youtube.js",
    "sendMessageWithAutoInject",
    sandbox,
  );
  sandbox.refreshContextBox = runFunction(
    "sidepanel/sidepanel-youtube.js",
    "refreshContextBox",
    sandbox,
  );
  sandbox.waitForTabLoad = runFunction(
    "sidepanel/sidepanel-prompt.js",
    "waitForTabLoad",
    sandbox,
  );
  const openRecommendedVideo = runFunction(
    "sidepanel/sidepanel-prompt.js",
    "openRecommendedVideo",
    sandbox,
  );

  await openRecommendedVideo({
    url: "https://www.youtube.com/watch?v=lesson",
    title: "Recommended lesson",
  });

  assert.equal(
    JSON.stringify(createdTabs),
    JSON.stringify([
      { url: "https://www.youtube.com/watch?v=lesson", active: true },
    ]),
  );
  assert.equal(
    JSON.stringify(stored),
    JSON.stringify([{ ytTabId: 24, ytTabTitle: "Recommended lesson" }]),
  );
  assert.deepEqual(
    sentMessages.map(({ message }) => message.type),
    ["PING", "GET_CONTEXT"],
  );
  assert.equal(sandbox.boundYtTabId, 24);
  assert.equal(sandbox.recommendationsSection.open, false);
  assert.equal(sandbox.contextBox.value, "Recommended transcript");
  assert.equal(sandbox.statusEl.textContent, "Recommended video opened and connected as the source.");
});

/**
 * verifies:REQ-L2-AI-SOURCE-CONFIG-001
 * verifies:REQ-L2-AI-SOURCE-STATUS-001
 * verifies:REQ-L2-AI-SOURCE-STATUS-002
 * verifies:REQ-L2-AI-SOURCE-STATUS-003
 */
test("L2_ai_provider_settings_and_source_status", async () => {
  const elements = {
    apiProviderSelect: { value: "google" },
    apiKeyLabel: new FakeElement(),
    apiKeyInput: new FakeElement(),
    apiModelLabel: new FakeElement(),
    apiModelInput: new FakeElement(),
    aiModeSelect: { value: "api" },
    boundAiLabel: new FakeElement(),
    aiStatusText: new FakeElement(),
    aiConversationStarted: false,
  };
  const coreElementIds = [];
  runSource("sidepanel/sidepanel-core.js", {
    document: {
      getElementById(id) {
        coreElementIds.push(id);
        return id === "ai-mode"
          ? elements.aiModeSelect
          : id === "bound-ai-label"
            ? elements.boundAiLabel
            : id === "ai-status-text"
              ? elements.aiStatusText
              : null;
      },
    },
  });
  assert.ok(coreElementIds.includes("ai-mode"));
  assert.ok(coreElementIds.includes("bound-ai-label"));
  assert.ok(coreElementIds.includes("ai-status-text"));
  const sandbox = runSource("sidepanel/sidepanel-ai-source.js", {
    ...elements,
    chrome: { tabs: { get: async () => ({ title: "Chat" }) } },
    fetch: async () => ({ ok: true }),
    AbortController,
    setTimeout,
    clearTimeout,
  });

  sandbox.updateApiProviderUI({ google: "key" }, {});
  await sandbox.refreshAiIndicator();
  assert.equal(elements.apiKeyInput.value, "key");
  assert.equal(elements.aiStatusText.textContent, "API key configured: Google Gemini");
  sandbox.aiConversationStarted = true;
  await sandbox.refreshAiIndicator();
  assert.equal(elements.aiStatusText.textContent, "Conversation started: Google Gemini");
  elements.apiKeyInput.value = "";
  await sandbox.refreshAiIndicator();
  assert.equal(elements.aiStatusText.textContent, "Google Gemini API key required");
});

/**
 * verifies:REQ-L2-AI-SOURCE-STATUS-001
 * verifies:REQ-L2-AI-SOURCE-STATUS-002
 * verifies:REQ-L2-AI-SOURCE-STATUS-003
 */
test("L2_ai_source_status_exposes_disconnected_and_connected_tab_states", async () => {
  const boundAiLabel = new FakeElement();
  const aiStatusText = new FakeElement();
  const sandbox = runSource("sidepanel/sidepanel-ai-source.js", {
    aiModeSelect: { value: "tab" },
    boundAiLabel,
    aiStatusText,
    aiConversationStarted: false,
    URL,
    apiProviderSelect: { value: "openai" },
    apiModelInput: { value: "model" },
    ollamaModelInput: { value: "" },
    chrome: { tabs: { get: async () => ({ title: "AI tab" }) } },
  });

  await sandbox.refreshAiIndicator();
  assert.equal(aiStatusText.textContent, "No AI tab selected");
  boundAiLabel.dataset.tabId = "3";
  await sandbox.refreshAiIndicator();
  assert.equal(aiStatusText.textContent, "Connected: AI tab");
  sandbox.aiConversationStarted = true;
  await sandbox.refreshAiIndicator();
  assert.equal(aiStatusText.textContent, "Conversation started: AI tab");
});

/**
 * verifies:REQ-L2-AI-SOURCE-CONFIG-002
 */
test("L2_api_key_and_model_settings_are_saved", async () => {
  const stored = {};
  const sandbox = {
    apiProviderSelect: { value: "openai" },
    apiKeyInput: { value: " secret " },
    apiModelInput: { value: " custom-model " },
    aiConversationStarted: true,
    chrome: {
      storage: {
        local: {
          get: async () => stored,
          set: async (values) => Object.assign(stored, values),
        },
      },
    },
    refreshAiIndicator() {},
  };
  const handleKey = runFunction("sidepanel/sidepanel.js", "handleApiKeyInput", sandbox);
  const handleModel = runFunction("sidepanel/sidepanel.js", "handleApiModelInput", sandbox);

  await handleKey();
  await handleModel();

  assert.equal(
    JSON.stringify(stored),
    JSON.stringify({
      apiKeys: { openai: "secret" },
      apiModels: { openai: "custom-model" },
      aiConversationSource: "",
    }),
  );
  assert.equal(sandbox.aiConversationStarted, false);
});

/**
 * verifies:REQ-L2-AI-SOURCE-CONFIG-001
 * verifies:REQ-L2-AI-SOURCE-CONFIG-002
 */
test("L2_ai_provider_selection_and_mode_are_persisted", async () => {
  const stored = { apiKeys: { google: "key" }, apiModels: { google: "model" } };
  const apiProviderSelect = new FakeElement();
  apiProviderSelect.value = "google";
  const ollamaModelInput = new FakeElement();
  const apiKeyInput = { type: "password" };
  const showApiKeyCheckbox = { checked: true };
  let updatedProvider;
  let refreshed = 0;
  const chatThread = new FakeElement();
  const followupSection = new FakeElement();
  const sandbox = {
    apiProviderSelect,
    ollamaModelInput,
    apiKeyInput,
    showApiKeyCheckbox,
    aiModeSelect: { value: "tab" },
    aiConversationStarted: true,
    tabTargetSection: new FakeElement(),
    ollamaSection: new FakeElement(),
    apiSection: new FakeElement(),
    backToYoutubeBtn: new FakeElement(),
    chrome: {
      storage: {
        local: {
          get: async () => stored,
          set: async (values) => Object.assign(stored, values),
        },
      },
    },
    updateApiProviderUI: (keys, models) => {
      updatedProvider = { keys, models };
    },
    refreshAiIndicator: () => refreshed++,
    document: {
      getElementById: (id) =>
        id === "chat-thread" ? chatThread : followupSection,
    },
  };
  runSourceSection(
    "sidepanel/sidepanel.js",
    'apiProviderSelect.addEventListener("change", async () => {',
    "\n});",
    sandbox,
  );
  await apiProviderSelect.listeners.change();

  assert.equal(stored.apiProvider, "google");
  assert.equal(stored.aiConversationSource, "");
  assert.equal(updatedProvider.keys, stored.apiKeys);
  assert.equal(updatedProvider.models, stored.apiModels);
  assert.equal(refreshed, 1);

  runFunction("sidepanel/sidepanel.js", "updateModeUI", sandbox)("tab");
  assert.equal(sandbox.tabTargetSection.style.display, "block");
  assert.equal(sandbox.ollamaSection.style.display, "none");
  assert.equal(chatThread.style.display, "none");
  assert.equal(sandbox.backToYoutubeBtn.textContent, "Back to YouTube");

  const handleModeChange = runFunction(
    "sidepanel/sidepanel.js",
    "handleAiModeChange",
    sandbox,
  );
  handleModeChange();
  assert.equal(stored.aiMode, "tab");
  assert.equal(sandbox.aiConversationStarted, false);
  assert.equal(sandbox.tabTargetSection.style.display, "block");

  runFunction("sidepanel/sidepanel.js", "handleOllamaModelChange", sandbox)();
  assert.equal(stored.aiConversationSource, "");
  assert.equal(sandbox.aiConversationStarted, false);
  runFunction("sidepanel/sidepanel.js", "handleShowApiKeyToggle", sandbox)();
  assert.equal(apiKeyInput.type, "text");
});

/**
 * verifies:REQ-L2-AI-SOURCE-CONFIG-003
 * verifies:REQ-L2-AI-SOURCE-CONFIG-004
 */
test("L2_supported_ai_tab_is_connected_and_configured_url_opens_as_fallback", async () => {
  const stored = {};
  const statusEl = new FakeElement();
  const boundAiLabel = new FakeElement();
  const aiStatusText = new FakeElement();
  let activeTab = {
    id: 4,
    url: "https://claude.ai/",
    title: "Claude",
  };
  const sandbox = {
    aiUrl: "https://chatgpt.com/",
    statusEl,
    boundAiLabel,
    aiStatusText,
    aiConversationStarted: false,
    URL,
    chrome: {
      storage: {
        local: { set: async (values) => Object.assign(stored, values) },
      },
      tabs: {
        create: async (options) => {
          stored.createdUrl = options.url;
          return { id: 9 };
        },
        get: async () => ({ id: 9, title: "ChatGPT", status: "complete" }),
        query: async () => [activeTab],
        onUpdated: {
          addListener() {},
          removeListener() {},
        },
      },
    },
    setTimeout,
    clearTimeout,
    setAiIndicator(state, message) {
      boundAiLabel.classList.add(`badge-${state}`);
      aiStatusText.textContent = message;
    },
  };
  const isAiWebTab = runFunction("sidepanel/sidepanel.js", "isAiWebTab", sandbox);
  const connectAiTab = runFunction("sidepanel/sidepanel.js", "connectAiTab", sandbox);
  const waitForTabLoad = runFunction(
    "sidepanel/sidepanel-prompt.js",
    "waitForTabLoad",
    sandbox,
  );
  const requestAiUrlPermission = runFunction(
    "sidepanel/sidepanel-settings.js",
    "requestAiUrlPermission",
    sandbox,
  );
  const createAndBindAiTab = runFunction(
    "sidepanel/sidepanel.js",
    "createAndBindAiTab",
    sandbox,
  );
  const bindAiTab = runFunction("sidepanel/sidepanel.js", "bindAiTab", sandbox);
  sandbox.isAiWebTab = isAiWebTab;
  sandbox.connectAiTab = connectAiTab;
  sandbox.waitForTabLoad = waitForTabLoad;
  sandbox.requestAiUrlPermission = requestAiUrlPermission;
  sandbox.createAndBindAiTab = createAndBindAiTab;

  assert.equal(isAiWebTab("https://chatgpt.com/"), true);
  assert.equal(isAiWebTab("https://example.com/"), false);
  await bindAiTab();
  assert.equal(stored.aiTabId, 4);
  assert.equal(statusEl.textContent, "AI tab connected.");
  activeTab = { id: 11, url: "https://youtube.com/watch?v=lesson" };
  await bindAiTab();

  assert.equal(stored.aiTabId, 9);
  assert.equal(stored.createdUrl, "https://chatgpt.com/");
  assert.equal(statusEl.textContent, "AI tab connected.");
});

/**
 * verifies:REQ-L2-AI-BROWSER-INJECTION-001
 * verifies:REQ-L2-AI-BROWSER-INJECTION-002
 */
test("L2_browser_prompt_injection_pastes_without_submitting", () => {
  const editor = new FakeElement();
  editor.tagName = "TEXTAREA";
  const messages = [];
  class DataTransfer {
    setData() {}
  }
  class Event {
    constructor(type, options) {
      this.type = type;
      this.options = options;
    }
  }
  const sandbox = runSource("shared/tab-injector.js", {
    document: {
      querySelector: () => editor,
      execCommand: () => {},
    },
    chrome: { runtime: { sendMessage: (message) => messages.push(message) } },
    Event,
    DataTransfer,
    ClipboardEvent: Event,
    setTimeout(callback) {
      callback();
    },
  });

  sandbox.injectPromptOnly("Study question", "ChatGPT");

  assert.equal(editor.value, "Study question");
  assert.equal(editor.focused, true);
  assert.equal(editor.dispatchedEvent.type, "input");
  assert.equal(messages.some((message) => message.text?.includes("Press Send manually")), true);
  assert.equal(messages.some((message) => message.type === "SUBMIT"), false);
});

/**
 * verifies:REQ-L2-BG-RUNTIME-DISPATCH-001
 * verifies:REQ-L2-BG-RUNTIME-DISPATCH-002
 */
test("L2_background_dispatches_api_ollama_and_tab_requests", () => {
  const calls = [];
  const tabLookups = [];
  const sandbox = {
    importScripts() {},
    remoteLog() {},
    chrome: {
      sidePanel: { setPanelBehavior: async () => {} },
      runtime: { onMessage: { addListener() {} } },
      storage: {
        local: { get: (keys, callback) => callback({ aiTabId: 13 }) },
      },
      tabs: {
        get: (tabId, callback) => {
          tabLookups.push(tabId);
          callback(null);
        },
      },
    },
    runOllamaChat: (...args) => calls.push(["ollama", ...args]),
    runApiChat: (...args) => calls.push(["api", ...args]),
    sendToBoundBrowserTab: (...args) => calls.push(["tab", ...args]),
  };
  runSource("background/background.js", sandbox);

  sandbox.handleRuntimeMessage({
    type: "OPEN_AI_WITH_PROMPT",
    mode: "ollama",
    model: "qwen",
    prompt: "First",
    enableThinking: true,
  });
  sandbox.handleRuntimeMessage({
    type: "FOLLOW_UP_PROMPT",
    mode: "api",
    apiProvider: "google",
    apiKey: "key",
    model: "gemini",
    prompt: "Next",
  });
  sandbox.handleRuntimeMessage({
    type: "OPEN_AI_WITH_PROMPT",
    mode: "tab",
    prompt: "Paste",
  });

  assert.deepEqual(calls[0], ["ollama", "qwen", "First", true, true]);
  assert.deepEqual(calls[1], ["api", "google", "key", "gemini", "Next", false]);
  assert.deepEqual(tabLookups, [13]);
});

/**
 * verifies:REQ-L2-BG-TAB-CONTROL-001
 * verifies:REQ-L2-BG-TAB-CONTROL-002
 * verifies:REQ-L2-AI-BROWSER-INJECTION-001
 */
test("L2_background_activates_bound_tab_and_returns_to_youtube", async () => {
  const calls = [];
  const scheduled = [];
  const sandbox = {
    importScripts() {},
    remoteLog() {},
    injectPromptOnly() {},
    chrome: {
      sidePanel: { setPanelBehavior: async () => {} },
      runtime: {
        onMessage: { addListener() {} },
        sendMessage: (message) => calls.push(["message", message]),
      },
      storage: {
        local: {
          get: (keys, callback) => {
            const data = { aiTabId: 3, ytTabId: 8 };
            callback?.(data);
            return Promise.resolve(data);
          },
        },
      },
      tabs: {
        get: (id, callback) => callback({ id, title: "AI", windowId: 2 }),
        update: async (...args) => calls.push(["tab", ...args]),
      },
      windows: { update: (...args) => calls.push(["window", ...args]) },
      scripting: { executeScript: (options) => calls.push(["script", options]) },
    },
    setTimeout: (callback) => scheduled.push(callback),
  };
  runSource("background/background.js", sandbox);

  sandbox.sendToBoundBrowserTab("prompt");
  scheduled.shift()();
  sandbox.handleRuntimeMessage({ type: "SWITCH_BACK_TO_YOUTUBE" });
  await new Promise(setImmediate);

  assert.equal(calls.some(([type, message]) => type === "message" && message.type === "AI_STATUS"), true);
  assert.equal(calls.some(([type, id, options]) => type === "tab" && id === 3 && options.active), true);
  assert.equal(calls.some(([type, options]) => type === "script" && options.target.tabId === 3), true);
  assert.equal(calls.some(([type, id, options]) => type === "tab" && id === 8 && options.active), true);
});

/**
 * verifies:REQ-L2-SP-DIAGNOSTICS-001
 */
test("L2_diagnostics_send_non_sensitive_event_to_backend", async () => {
  const requests = [];
  const sandbox = runSource("shared/utils.js", {
    fetch: async (...args) => {
      requests.push(args);
      return { ok: true };
    },
  });

  sandbox.remoteLog("sidepanel", "Context refresh failed", { tabId: 4 });
  await Promise.resolve();

  assert.equal(requests[0][0], "http://127.0.0.1:8000/log");
  assert.deepEqual(JSON.parse(requests[0][1].body), {
    source: "sidepanel",
    message: "Context refresh failed",
    data: { tabId: 4 },
  });
});

