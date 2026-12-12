async function runOpenAiChat(
  apiKey,
  modelName,
  userPrompt,
  isNewTopic,
  isQuizRequest = false,
) {
  const model = modelName || "gpt-4o-mini";

  if (!apiKey) {
    chrome.runtime.sendMessage({
      type: "AI_STATUS",
      text: "Enter an OpenAI API key first.",
    });
    return;
  }

  const stored = await chrome.storage.local.get(["openaiMessages"]);
  let messages =
    isNewTopic || !Array.isArray(stored.openaiMessages)
      ? []
      : stored.openaiMessages;

  if (messages.length === 0) {
    messages.push({
      role: "system",
      content: "You are a helpful study assistant. Give clear, concise answers.",
    });
  }

  messages.push({ role: "user", content: userPrompt });
  await chrome.storage.local.set({ openaiMessages: messages });

  chrome.runtime.sendMessage({
    type: "AI_STATUS",
    text: `Sending to ${model}...`,
  });

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        stream: true,
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(
        errData.error?.message || `OpenAI API request failed (HTTP ${res.status})`,
      );
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let fullAnswer = "";

    while (true) {
      const { done, value } = await reader.read();
      buffer += decoder.decode(value || new Uint8Array(), { stream: !done });

      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data: ")) continue;

        const payload = trimmed.slice(6);
        if (payload === "[DONE]") continue;

        try {
          const json = JSON.parse(payload);
          const delta = json.choices?.[0]?.delta?.content || "";
          if (delta) {
            fullAnswer += delta;
            chrome.runtime.sendMessage({
              type: "AI_RESULT",
              header: `Streaming from ${model}...`,
              answer: fullAnswer,
              isFinal: false,
              quiz: isQuizRequest,
            });
          }
        } catch {}
      }

      if (done) break;
    }

    const finalOutput = fullAnswer.trim() || "No response returned by OpenAI.";
    messages.push({ role: "assistant", content: finalOutput });
    await chrome.storage.local.set({ openaiMessages: messages });

    chrome.runtime.sendMessage({
      type: "AI_RESULT",
      header: `Answer from ${model}:`,
      answer: finalOutput,
      isFinal: true,
      quiz: isQuizRequest,
    });
  } catch (err) {
    chrome.runtime.sendMessage({
      type: "AI_STATUS",
      text: `OpenAI error: ${err.message}`,
    });
  }
}
