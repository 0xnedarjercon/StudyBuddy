// implements:REQ-L3-SP-CHAT-RENDERING-001
// implements:REQ-L3-SP-CHAT-RENDERING-002
// implements:REQ-L3-SP-CHAT-RENDERING-003
const chatThread = document.getElementById("chat-thread");
const followupSection = document.getElementById("followup-section");
let currentAiBubble = null;

/**
 *
 * implements:REQ-L3-SP-CHAT-RENDERING-002
 */
function clearChatThread() {
  chatThread.innerHTML = "";
  currentAiBubble = null;
}

/**
 *
 * implements:REQ-L3-SP-CHAT-RENDERING-001
 */
function appendUserBubble(text) {
  chatThread.style.display = "flex";
  followupSection.style.display = "flex";
  const div = document.createElement("div");
  div.className = "chat-msg chat-user";
  div.textContent = text;
  chatThread.appendChild(div);
  chatThread.scrollTop = chatThread.scrollHeight;
  currentAiBubble = null;
}

/**
 *
 * implements:REQ-L3-SP-CHAT-RENDERING-001
 * implements:REQ-L3-SP-CHAT-RENDERING-003
 */
function updateOrCreateAiBubble(answerText, thinkingText, isFinal) {
  chatThread.style.display = "flex";
  followupSection.style.display = "flex";

  if (!currentAiBubble) {
    currentAiBubble = document.createElement("div");
    currentAiBubble.className = "chat-msg chat-ai";
    currentAiBubble.innerHTML = `
      <details class="thinking-box" open style="display: none;">
        <summary class="thinking-summary">Thinking...</summary>
        <div class="thinking-content"></div>
      </details>
      <div class="answer-content"></div>
    `;
    chatThread.appendChild(currentAiBubble);
  }

  const thinkingBox = currentAiBubble.querySelector(".thinking-box");
  const thinkingSummary = currentAiBubble.querySelector(".thinking-summary");
  const thinkingContent = currentAiBubble.querySelector(".thinking-content");
  const answerContent = currentAiBubble.querySelector(".answer-content");

  if (thinkingText) {
    thinkingBox.style.display = "block";
    thinkingContent.textContent = thinkingText;
    thinkingContent.scrollTop = thinkingContent.scrollHeight;
    thinkingSummary.textContent = isFinal
      ? `Thought Process (${thinkingText.length} chars)`
      : `Thinking... (${thinkingText.length} chars)`;

    if (isFinal) thinkingBox.removeAttribute("open");
  }

  if (answerText) {
    answerContent.innerHTML = renderMarkdown(answerText);
    if (typeof renderMathInElement === "function") {
      renderMathInElement(answerContent, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false },
          { left: "\\(", right: "\\)", display: false },
          { left: "\\[", right: "\\]", display: true },
        ],
        throwOnError: false,
      });
    }
  }

  chatThread.scrollTop = chatThread.scrollHeight;
  if (isFinal) currentAiBubble = null;
}
