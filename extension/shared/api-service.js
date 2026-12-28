// implements:REQ-L3-AI-API-PROVIDERS-001
const API_PROVIDER_CONFIG = {
  openai: {
    name: "OpenAI",
    endpoint: "https://api.openai.com/v1/chat/completions",
    format: "openai",
  },
  google: {
    name: "Google Gemini",
    endpoint: "https://generativelanguage.googleapis.com/v1beta/models",
    format: "google",
  },
  anthropic: {
    name: "Anthropic",
    endpoint: "https://api.anthropic.com/v1/messages",
    format: "anthropic",
  },
  grok: {
    name: "xAI Grok",
    endpoint: "https://api.x.ai/v1/chat/completions",
    format: "openai",
  },
};

const STUDY_ASSISTANT_INSTRUCTION =
  "You are a helpful study assistant. Give clear, concise answers.";

/**
 *
 *
 * implements:REQ-L3-SP-CHAT-RENDERING-001
 * implements:REQ-L3-SP-CHAT-RENDERING-003
 * implements:REQ-L3-AI-API-PROVIDERS-001
 * implements:REQ-L3-AI-API-PROVIDERS-004
 * implements:REQ-L3-BG-RUNTIME-DISPATCH-003
 */
async function runApiChat(
  providerId,
  apiKey,
  modelName,
  userPrompt,
  isNewTopic,
) {
  const provider = API_PROVIDER_CONFIG[providerId];
  if (!provider) {
    chrome.runtime.sendMessage({
      type: "AI_STATUS",
      text: `Unsupported API provider: ${providerId}`,
    });
    return;
  }
  if (!apiKey) {
    chrome.runtime.sendMessage({
      type: "AI_STATUS",
      text: `Enter a ${provider.name} API key first.`,
    });
    return;
  }

  const modelDefaults = {
    openai: "gpt-4o-mini",
    google: "gemini-2.0-flash",
    anthropic: "claude-3-5-haiku-20241022",
    grok: "grok-2-latest",
  };
  const model = modelName || modelDefaults[providerId];
  const storageKey = `apiMessages_${providerId}`;
  const stored = await chrome.storage.local.get(storageKey);
  const messages =
    isNewTopic || !Array.isArray(stored[storageKey]) ? [] : stored[storageKey];
  messages.push({ role: "user", content: userPrompt });

  chrome.runtime.sendMessage({
    type: "AI_STATUS",
    text: `Sending to ${provider.name} (${model})...`,
  });

  try {
    const answer =
      provider.format === "openai"
        ? await requestOpenAiCompatible(
            provider,
            apiKey,
            model,
            messages,
          )
        : provider.format === "anthropic"
          ? await requestAnthropic(apiKey, model, messages)
          : await requestGoogle(apiKey, model, messages);
    const finalOutput =
      answer.trim() || `No response returned by ${provider.name}.`;
    messages.push({ role: "assistant", content: finalOutput });
    await chrome.storage.local.set({ [storageKey]: messages });
    chrome.runtime.sendMessage({
      type: "AI_RESULT",
      header: `Answer from ${model}:`,
      answer: finalOutput,
      isFinal: true,
    });
  } catch (error) {
    chrome.runtime.sendMessage({
      type: "AI_STATUS",
      text: `${provider.name} error: ${error.message}`,
    });
  }
}

/**
 * implements:REQ-L3-AI-API-PROVIDERS-001
 * implements:REQ-L3-AI-API-PROVIDERS-004
 * implements:REQ-L3-BG-RUNTIME-DISPATCH-003
 * implements:REQ-L3-SP-CHAT-RENDERING-001
 */
async function requestOpenAiCompatible(
  provider,
  apiKey,
  model,
  messages,
) {
  const res = await fetch(provider.endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: STUDY_ASSISTANT_INSTRUCTION },
        ...messages,
      ],
      stream: true,
    }),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(
      errorData.error?.message || `API request failed (HTTP ${res.status})`,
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
      if (!trimmed.startsWith("data: ") || trimmed === "data: [DONE]") continue;
      try {
        const event = JSON.parse(trimmed.slice(6));
        const delta = event.choices?.[0]?.delta?.content || "";
        if (delta) {
          fullAnswer += delta;
          chrome.runtime.sendMessage({
            type: "AI_RESULT",
            header: `Streaming from ${model}...`,
            answer: fullAnswer,
            isFinal: false,
          });
        }
      } catch {
        // Ignore incomplete or non-JSON SSE lines.
      }
    }
    if (done) break;
  }
  return fullAnswer;
}

/**
 * implements:REQ-L3-AI-API-PROVIDERS-002
 * implements:REQ-L3-AI-API-PROVIDERS-004
 * implements:REQ-L3-SP-CHAT-RENDERING-003
 */
async function requestAnthropic(apiKey, model, messages) {
  const res = await fetch(API_PROVIDER_CONFIG.anthropic.endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model,
      max_tokens: 2048,
      system: STUDY_ASSISTANT_INSTRUCTION,
      messages,
    }),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      payload.error?.message || `API request failed (HTTP ${res.status})`,
    );
  }
  return (payload.content || [])
    .filter((item) => item.type === "text")
    .map((item) => item.text || "")
    .join("");
}

/**
 * implements:REQ-L3-AI-API-PROVIDERS-003
 * implements:REQ-L3-AI-API-PROVIDERS-004
 * implements:REQ-L3-SP-CHAT-RENDERING-003
 */
async function requestGoogle(apiKey, model, messages) {
  const endpoint =
    `${API_PROVIDER_CONFIG.google.endpoint}/${encodeURIComponent(model)}:generateContent` +
    `?key=${encodeURIComponent(apiKey)}`;
  const contents = messages.map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content }],
  }));
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: STUDY_ASSISTANT_INSTRUCTION }],
      },
      contents,
      generationConfig: { maxOutputTokens: 2048 },
    }),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      payload.error?.message || `API request failed (HTTP ${res.status})`,
    );
  }
  return (payload.candidates?.[0]?.content?.parts || [])
    .map((part) => part.text || "")
    .join("");
}
