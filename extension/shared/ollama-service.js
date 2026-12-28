/**
 *
 * implements:REQ-L3-AI-OLLAMA-001
 * implements:REQ-L3-AI-OLLAMA-002
 * implements:REQ-L3-AI-OLLAMA-003
 * implements:REQ-L3-BG-RUNTIME-DISPATCH-003
 * implements:REQ-L3-SP-CHAT-RENDERING-001
 * implements:REQ-L3-SP-CHAT-RENDERING-003
 */
async function runOllamaChat(
  modelName,
  userPrompt,
  isNewTopic,
  enableThinking,
) {
  const ollamaUrl = ["http://localhost", "11434/api/chat"].join(":");
  const model = modelName || "qwen3.5:4b";

  const stored = await chrome.storage.local.get(["ollamaMessages"]);
  let messages =
    isNewTopic || !Array.isArray(stored.ollamaMessages)
      ? []
      : stored.ollamaMessages;

  if (messages.length === 0) {
    messages.push({
      role: "system",
      content: enableThinking
        ? "You are a helpful study assistant. Think step-by-step before giving a clear answer."
        : "You are a fast, direct study assistant. Do NOT output long internal reasoning. Close your <think> block immediately with zero or one sentence and give a direct answer.",
    });
  }

  const formattedPrompt = enableThinking
    ? userPrompt
    : `${userPrompt} /no_think`;
  messages.push({ role: "user", content: formattedPrompt });
  await chrome.storage.local.set({ ollamaMessages: messages });

  chrome.runtime.sendMessage({
    type: "AI_STATUS",
    text: enableThinking
      ? `Thinking with ${model}...`
      : `Answering with ${model}...`,
  });

  try {
    const res = await fetch(ollamaUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages,
        stream: true,
        think: true,
        keep_alive: "30m",
        options: {
          num_ctx: 16384,
          num_predict: enableThinking ? 4096 : 2048,
          temperature: enableThinking ? 0.6 : 0.2,
          presence_penalty: 0.0,
        },
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `HTTP ${res.status}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let fullAnswer = "";
    let fullThinking = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const lines = decoder.decode(value, { stream: true }).split("\n");
      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const json = JSON.parse(line);
          let updated = false;

          if (json.message?.thinking) {
            fullThinking += json.message.thinking;
            updated = true;
          }
          if (json.message?.content) {
            fullAnswer += json.message.content;
            updated = true;
          }

          if (updated) {
            chrome.runtime.sendMessage({
              type: "AI_RESULT",
              header: fullAnswer
                ? `Streaming from ${model}...`
                : `Thinking with ${model}...`,
              thinking: enableThinking ? fullThinking : "",
              answer: fullAnswer,
              isFinal: false,
            });
          }
        } catch {}
      }
    }

    const finalOutput =
      fullAnswer.trim() ||
      fullThinking.trim() ||
      "No response returned from Ollama.";
    messages.push({ role: "assistant", content: finalOutput });
    await chrome.storage.local.set({ ollamaMessages: messages });

    chrome.runtime.sendMessage({
      type: "AI_RESULT",
      header: `Answer from ${model}:`,
      thinking: enableThinking ? fullThinking : "",
      answer: finalOutput,
      isFinal: true,
    });
  } catch (err) {
    chrome.runtime.sendMessage({
      type: "AI_STATUS",
      text: `Ollama error: ${err.message}`,
    });
  }
}
