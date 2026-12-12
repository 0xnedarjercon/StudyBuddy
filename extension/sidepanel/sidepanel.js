const boundAiLabel = document.getElementById("bound-ai-label");
const aiModeSelect = document.getElementById("ai-mode");
const tabTargetSection = document.getElementById("tab-target-section");
const ollamaSection = document.getElementById("ollama-section");
const ollamaModelInput = document.getElementById("ollama-model");
const thinkingCheckbox = document.getElementById("enable-thinking");
const apiSection = document.getElementById("api-section");
const openAiApiKeyInput = document.getElementById("openai-api-key");
const openAiModelInput = document.getElementById("openai-model");
const questionInput = document.getElementById("question");
const followupInput = document.getElementById("followup-input");
const statusEl = document.getElementById("status");
const backToYoutubeBtn = document.getElementById("back-to-youtube-btn");
const startQuizBtn = document.getElementById("start-quiz-btn");
const quizSection = document.getElementById("quiz-section");
const quizProgress = document.getElementById("quiz-progress");
const quizQuestion = document.getElementById("quiz-question");
const quizOptions = document.getElementById("quiz-options");
const quizFeedback = document.getElementById("quiz-feedback");
const quizNextBtn = document.getElementById("quiz-next-btn");

let quizQuestions = [];
let quizIndex = 0;
let quizScore = 0;
let quizAnswered = false;
let quizRequestPending = false;

async function getCachedContextIdentity() {
  return chrome.storage.local.get([
    "aiContextVideoId",
    "aiContextTitle",
    "aiContextChapter",
    "aiContextText",
  ]);
}

async function cacheContextIdentity(identity) {
  await chrome.storage.local.set({
    aiContextVideoId: identity.videoId || "",
    aiContextTitle: identity.title || "",
    aiContextChapter: identity.chapter || "",
    aiContextText: identity.context || "",
  });
}

function updateModeUI(mode) {
  tabTargetSection.style.display = mode === "tab" ? "block" : "none";
  ollamaSection.style.display = mode === "ollama" ? "block" : "none";
  apiSection.style.display = mode === "api" ? "block" : "none";

  const tabMode = mode === "tab";
  document.getElementById("chat-thread").style.display = tabMode ? "none" : "";
  document.getElementById("followup-section").style.display = tabMode
    ? "none"
    : "";
  backToYoutubeBtn.style.display = tabMode ? "block" : "none";
  startQuizBtn.style.display = "block";
  if (tabMode) quizSection.style.display = "none";
}

chrome.storage.local.get(
  [
    "ytTabId",
    "ytTabTitle",
    "aiTabId",
    "aiTabTitle",
    "aiMode",
    "ollamaModel",
    "enableThinking",
    "lookbackSeconds",
    "openaiApiKey",
    "openaiModel",
  ],
  (data) => {
    if (data.ytTabId) {
      boundYtTabId = data.ytTabId;
      cachedVideoTitle = data.ytTabTitle || "YouTube Video";
      if (data.ytTabId) {
        boundYtTabId = data.ytTabId;
        cachedVideoTitle = data.ytTabTitle || "YouTube Video";
        setYtIndicator("yellow", `Connecting: ${cachedVideoTitle}...`);
        refreshContextBox(true);
      }

      refreshContextBox(true);
    }
    if (data.aiTabId)
      boundAiLabel.textContent = `Target AI Tab: ${data.aiTabTitle || "Tab #" + data.aiTabId}`;

    const mode = data.aiMode || "ollama";
    aiModeSelect.value = mode;
    updateModeUI(mode);

    if (data.ollamaModel) ollamaModelInput.value = data.ollamaModel;
    if (data.openaiApiKey) openAiApiKeyInput.value = data.openaiApiKey;
    if (data.openaiModel) openAiModelInput.value = data.openaiModel;
    thinkingCheckbox.checked = Boolean(data.enableThinking);
    if (data.lookbackSeconds) {
      slider.value = data.lookbackSeconds;
      sliderVal.textContent = data.lookbackSeconds;
    }
  },
);

aiModeSelect.addEventListener("change", () => {
  chrome.storage.local.set({ aiMode: aiModeSelect.value });
  updateModeUI(aiModeSelect.value);
});
ollamaModelInput.addEventListener("input", () =>
  chrome.storage.local.set({ ollamaModel: ollamaModelInput.value.trim() }),
);
thinkingCheckbox.addEventListener("change", () =>
  chrome.storage.local.set({ enableThinking: thinkingCheckbox.checked }),
);
openAiApiKeyInput.addEventListener("input", () =>
  chrome.storage.local.set({ openaiApiKey: openAiApiKeyInput.value.trim() }),
);
openAiModelInput.addEventListener("input", () =>
  chrome.storage.local.set({ openaiModel: openAiModelInput.value.trim() }),
);

document.getElementById("bind-yt-btn").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !tab.url?.includes("youtube.com")) {
    statusEl.textContent = "Switch to a YouTube tab first.";
    return;
  }
  boundYtTabId = tab.id;
  cachedVideoTitle = tab.title || "YouTube Video";
  userEditedContext = false;

  await chrome.storage.local.set({
    ytTabId: tab.id,
    ytTabTitle: cachedVideoTitle,
  });
  setYtIndicator("yellow", `Connecting: ${cachedVideoTitle}...`);
  statusEl.textContent = "YouTube tab connected! Checking captions...";
  const pingRes = await sendMessageWithAutoInject(tab.id, { type: "PING" });
  if (!pingRes) {
    setYtIndicator("red", "Failed to attach to YouTube tab — refresh page");
    return;
  }
  refreshContextBox(true);
});

document.getElementById("bind-ai-btn").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  await chrome.storage.local.set({
    aiTabId: tab.id,
    aiTabTitle: tab.title || "Selected Tab",
  });
  boundAiLabel.textContent = `Target AI Tab: ${tab.title}`;
  statusEl.textContent = "AI target tab saved!";
});

document.getElementById("ask-btn").addEventListener("click", async () => {
  const question = questionInput.value.trim();
  if (!question) return (statusEl.textContent = "Type a question first.");
  if (!boundYtTabId)
    return (statusEl.textContent = "Connect a YouTube tab first.");

  const mode = aiModeSelect.value;
  const model =
    mode === "api"
      ? openAiModelInput.value.trim() || "gpt-4o-mini"
      : ollamaModelInput.value.trim() || "qwen3.5:4b";
  const { aiTabId, aiTabTitle } = await chrome.storage.local.get([
    "aiTabId",
    "aiTabTitle",
  ]);
  if (mode === "tab" && !aiTabId)
    return (statusEl.textContent = "Select an AI target tab first.");
  if (mode === "api" && !openAiApiKeyInput.value.trim())
    return (statusEl.textContent = "Enter an OpenAI API key first.");

  const res = await sendMessageWithAutoInject(boundYtTabId, {
    type: "PAUSE_AND_GET_CONTEXT",
    lookbackSeconds: Number(slider.value),
  });
  if (!res) return (statusEl.textContent = "Could not connect to YouTube tab.");

  if (!userEditedContext) {
    contextBox.value = res.cleanText || "";
    chunkCountEl.textContent = `(${res.count} chunks)`;
  }

  const title = res.title || cachedVideoTitle;
  const chapter = res.chapter || "No chapter detected";
  const videoId = res.videoId || "";
  const cleanContext =
    contextBox.value
      .replace(/[\r\n]+/g, " ")
      .replace(/\s+/g, " ")
      .trim() || "(No captions captured)";
  const cleanQuestion = question
    .replace(/[\r\n]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const finalPrompt = `Video: "${title}" Chapter: "${chapter}" Context: ${cleanContext} Question: ${cleanQuestion}`;
  await cacheContextIdentity({
    videoId,
    title,
    chapter,
    context: cleanContext,
  });

  userEditedContext = false;
  if (mode !== "tab") {
    clearChatThread();
    appendUserBubble(question);
  }
  navigator.clipboard.writeText(finalPrompt).catch(() => {});
  statusEl.textContent =
    mode === "tab"
      ? "Video paused. Pasting prompt into the AI tab..."
      : "Video paused. Sending directly to AI...";

  chrome.runtime.sendMessage({
    type: "OPEN_AI_WITH_PROMPT",
    provider: aiTabTitle || "AI Tab",
    mode,
    model,
    enableThinking: thinkingCheckbox.checked,
    apiKey: openAiApiKeyInput.value.trim(),
    prompt: finalPrompt,
  });
});

function parseQuizText(text) {
  const cleaned = text
    .replace(/```(?:text|tsv|csv)?/gi, "")
    .replace(/```/g, "")
    .trim();

  return cleaned
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.split("\t"))
    .filter((fields) => fields.length >= 6)
    .map((fields) => ({
      question: fields[0].replace(/^Q\d*[:.)\s-]*/i, "").trim(),
      options: fields.slice(1, 5).map((option) => option.trim()),
      answer: fields[5].trim().toUpperCase().replace(/[^A-D]/g, "").slice(0, 1),
      explanation: fields[6]?.trim() || "",
    }))
    .filter(
      (item) =>
        item.question &&
        item.options.length === 4 &&
        item.options.every(Boolean) &&
        /^[A-D]$/.test(item.answer),
    );
}

function renderQuizQuestion() {
  quizAnswered = false;
  quizFeedback.textContent = "";
  quizNextBtn.style.display = "none";

  if (quizIndex >= quizQuestions.length) {
    quizProgress.textContent = `Quiz complete`;
    quizQuestion.textContent = `Score: ${quizScore} / ${quizQuestions.length}`;
    quizOptions.innerHTML =
      '<button id="quiz-restart-btn" class="secondary-btn">Start Another Quiz</button>';
    quizFeedback.textContent =
      quizScore === quizQuestions.length
        ? "Perfect score!"
        : "Review the explanations and try again.";
    document
      .getElementById("quiz-restart-btn")
      .addEventListener("click", startQuiz);
    return;
  }

  const item = quizQuestions[quizIndex];
  quizProgress.textContent = `Question ${quizIndex + 1} of ${quizQuestions.length}`;
  quizQuestion.textContent = item.question;
  quizOptions.innerHTML = "";

  item.options.forEach((option, optionIndex) => {
    const letter = String.fromCharCode(65 + optionIndex);
    const label = document.createElement("label");
    label.className = "quiz-option";
    label.innerHTML = `<input type="radio" name="quiz-answer" value="${letter}" /><span><strong>${letter})</strong> ${option}</span>`;
    label.querySelector("input").addEventListener("change", () => {
      if (quizAnswered) return;
      quizAnswered = true;
      const correct = letter === item.answer;
      if (correct) quizScore++;

      quizOptions.querySelectorAll(".quiz-option").forEach((optionLabel) => {
        const radio = optionLabel.querySelector("input");
        if (radio.value === item.answer) optionLabel.classList.add("correct");
        if (radio.checked && !correct) optionLabel.classList.add("incorrect");
        radio.disabled = true;
      });

      quizFeedback.textContent = `${correct ? "Correct." : `Incorrect. The answer is ${item.answer}.`}${item.explanation ? ` ${item.explanation}` : ""}`;
      quizNextBtn.style.display = "block";
    });
    quizOptions.appendChild(label);
  });
}

async function startQuiz() {
  if (!boundYtTabId) {
    statusEl.textContent = "Connect a YouTube tab first.";
    return;
  }

  const res = await sendMessageWithAutoInject(boundYtTabId, {
    type: "PAUSE_AND_GET_CONTEXT",
    lookbackSeconds: Number(slider.value),
  });
  if (!res) {
    statusEl.textContent = "Could not connect to YouTube tab.";
    return;
  }

  const title = res.title || cachedVideoTitle;
  const chapter = res.chapter || "No chapter detected";
  const cleanContext =
    ((userEditedContext ? contextBox.value : res.cleanText) || "")
      .replace(/[\r\n]+/g, " ")
      .replace(/\s+/g, " ")
      .trim() || "(No captions captured)";

  quizQuestions = [];
  quizIndex = 0;
  quizScore = 0;
  quizSection.style.display = "block";
  document.getElementById("chat-thread").style.display = "none";
  document.getElementById("followup-section").style.display = "none";
  quizProgress.textContent = "Generating quiz...";
  quizQuestion.textContent = "";
  quizOptions.innerHTML = "";
  quizFeedback.textContent = "";
  statusEl.textContent = "Generating quiz...";

  try {
    const tab = await chrome.tabs.get(boundYtTabId);
    const youtubeUrl = tab.url || "";
    if (!youtubeUrl.includes("youtube.com") && !youtubeUrl.includes("youtu.be")) {
      quizProgress.textContent = "Could not load quiz";
      quizQuestion.textContent = "The bound tab does not contain a YouTube URL.";
      return;
    }

    const response = await fetch("http://127.0.0.1:8000/api/quiz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        youtube_url: youtubeUrl,
        chapter,
        context: cleanContext,
      }),
    });

    if (!response.ok) {
      throw new Error(`Quiz server returned HTTP ${response.status}`);
    }

    const payload = await response.json();
    quizQuestions = parseQuizText(payload.quiz_tsv || "");
    if (!quizQuestions.length) {
      quizProgress.textContent = "Could not load quiz";
      quizQuestion.textContent =
        "The server did not return the required TSV quiz format.";
      quizOptions.innerHTML = "";
      quizFeedback.textContent = "";
      return;
    }

    quizRequestPending = false;
    quizIndex = 0;
    quizScore = 0;
    statusEl.textContent = payload.cached ? "Quiz loaded." : "Quiz generated.";
    renderQuizQuestion();
  } catch (error) {
    quizRequestPending = false;
    quizProgress.textContent = "Could not load quiz";
    quizQuestion.textContent =
      "Start the local API server on http://127.0.0.1:8000.";
    quizOptions.innerHTML = "";
    quizFeedback.textContent = error.message;
    statusEl.textContent = `Quiz error: ${error.message}`;
  }
}

startQuizBtn.addEventListener("click", startQuiz);

quizNextBtn.addEventListener("click", () => {
  quizIndex++;
  renderQuizQuestion();
});

async function sendFollowUp(suggestedPrompt = "") {
  if (aiModeSelect.value === "tab") return;
  const text = suggestedPrompt || followupInput.value.trim();
  if (!text) return;
  if (!suggestedPrompt) followupInput.value = "";
  appendUserBubble(text);

  let prompt = `Question: ${text}`;

  if (boundYtTabId) {
    const res = await sendMessageWithAutoInject(boundYtTabId, {
      type: "GET_CONTEXT",
      lookbackSeconds: Number(slider.value),
    });

    if (res) {
      const cached = await getCachedContextIdentity();
      const title = res.title || cachedVideoTitle;
      const chapter = res.chapter || "No chapter detected";
      const videoId = res.videoId || "";
      const liveContext =
        (res.cleanText || "")
          .replace(/[\r\n]+/g, " ")
          .replace(/\s+/g, " ")
          .trim() || "(No captions captured)";

      const identityChanged =
        !cached.aiContextVideoId ||
        Boolean(videoId && cached.aiContextVideoId !== videoId) ||
        cached.aiContextChapter !== chapter ||
        (!videoId && cached.aiContextTitle !== title);

      if (identityChanged) {
        prompt = `Video: "${title}" Chapter: "${chapter}" Context: ${liveContext} Question: ${text}`;
        await cacheContextIdentity({
          videoId,
          title,
          chapter,
          context: liveContext,
        });
      } else {
        prompt = `Context: ${cached.aiContextText || liveContext} Question: ${text}`;
      }
    } else if ((await getCachedContextIdentity()).aiContextText) {
      const cached = await getCachedContextIdentity();
      prompt = `Context: ${cached.aiContextText} Question: ${text}`;
    }
  } else {
    const cached = await getCachedContextIdentity();
    if (cached.aiContextText)
      prompt = `Context: ${cached.aiContextText} Question: ${text}`;
  }

  chrome.runtime.sendMessage({
    type: "FOLLOW_UP_PROMPT",
    mode: aiModeSelect.value,
    model:
      aiModeSelect.value === "api"
        ? openAiModelInput.value.trim() || "gpt-4o-mini"
        : ollamaModelInput.value.trim() || "qwen3.5:4b",
    enableThinking: thinkingCheckbox.checked,
    apiKey: openAiApiKeyInput.value.trim(),
    prompt,
  });
}

document.getElementById("followup-btn").addEventListener("click", sendFollowUp);
document.querySelectorAll(".quick-prompt-btn").forEach((button) => {
  button.addEventListener("click", () => {
    questionInput.value = button.dataset.prompt || "";
    document.getElementById("ask-btn").click();
  });
});
followupInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    sendFollowUp();
  }
});

backToYoutubeBtn.addEventListener("click", async () => {
  const { ytTabId } = await chrome.storage.local.get(["ytTabId"]);
  if (!ytTabId) {
    statusEl.textContent = "No YouTube tab is connected.";
    return;
  }

  await chrome.tabs.update(ytTabId, { active: true });
  statusEl.textContent = "Returned to YouTube.";
});

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === "AI_STATUS") statusEl.textContent = msg.text;
  else if (msg.type === "AI_RESULT") {
    statusEl.textContent = msg.header || "Answer:";
    if (msg.quiz) {
      if (!msg.isFinal) return;
      quizRequestPending = false;
      quizQuestions = parseQuizText(msg.answer || "");
      if (!quizQuestions.length) {
        quizProgress.textContent = "Could not load quiz";
        quizQuestion.textContent =
          "The AI did not return the required TSV format. Start the quiz again.";
        quizOptions.innerHTML = "";
        quizFeedback.textContent = "";
        return;
      }
      quizIndex = 0;
      quizScore = 0;
      renderQuizQuestion();
      return;
    }
    updateOrCreateAiBubble(
      msg.answer || "",
      msg.thinking || "",
      Boolean(msg.isFinal),
    );
  }
});
