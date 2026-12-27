const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const serviceSource = fs.readFileSync(
  path.join(__dirname, "../shared/api-service.js"),
  "utf8",
);

/** verifies:REQ-L3-BG-RUNTIME-DISPATCH-001 */
/**  */
function createService(responseFactory) {
  const calls = [];
  const messages = [];
  const storage = {};
  const chrome = {
    runtime: {
      sendMessage: /** verifies:REQ-L3-BG-RUNTIME-DISPATCH-001 */ (message) =>
        messages.push(message),
    },
    storage: {
      local: {
        get: /** verifies:REQ-L3-BG-RUNTIME-DISPATCH-001 */ async (key) => ({
          [key]: storage[key],
        }),
        set: /** verifies:REQ-L3-BG-RUNTIME-DISPATCH-001 */ async (values) =>
          Object.assign(storage, values),
      },
    },
  };
  const sandbox = {
    chrome,
    fetch: /** verifies:REQ-L3-BG-RUNTIME-DISPATCH-001 */ async (...args) => {
      calls.push(args);
      return responseFactory(...args);
    },
    TextDecoder,
    Uint8Array,
  };
  vm.runInNewContext(serviceSource, sandbox);
  return { runApiChat: sandbox.runApiChat, calls, messages };
}

/** verifies:REQ-L3-BG-RUNTIME-DISPATCH-001 */
/**  */
function successfulJsonResponse(payload) {
  return {
    ok: true,
    json: /** verifies:REQ-L3-BG-RUNTIME-DISPATCH-001 */ async () => payload,
  };
}

test("OpenAI_and_Grok_use_compatible_chat-completion_APIs", /**
 * verifies:REQ-L3-BG-RUNTIME-DISPATCH-001
 *
 * Args:
 *   None.
 *
 * Returns:
 *   A promise resolving after assertions complete.
 *
 * Raises:
 *   AssertionError: If provider requests or responses are incompatible.
 */ async () => {
  for (const [provider, endpoint] of [
    ["openai", "https://api.openai.com/v1/chat/completions"],
    ["grok", "https://api.x.ai/v1/chat/completions"],
  ]) {
    const stream = new TextEncoder().encode(
      `data: ${JSON.stringify({ choices: [{ delta: { content: "Answer" } }] })}\n\n`,
    );
    let read = false;
    const service = createService(
      /** verifies:REQ-L3-BG-RUNTIME-DISPATCH-001 */ () => ({
        ok: true,
        body: {
          getReader: /** verifies:REQ-L3-BG-RUNTIME-DISPATCH-001 */ () => ({
            read: /** verifies:REQ-L3-BG-RUNTIME-DISPATCH-001 */ async () => {
              if (read) return { done: true, value: new Uint8Array() };
              read = true;
              return { done: false, value: stream };
            },
          }),
        },
      }),
    );

    await service.runApiChat(
      provider,
      "secret-key",
      "test-model",
      "Question",
      true,
    );

    assert.equal(service.calls[0][0], endpoint);
    assert.equal(
      service.calls[0][1].headers.Authorization,
      "Bearer secret-key",
    );
    const request = JSON.parse(service.calls[0][1].body);
    assert.equal(request.messages.at(-1).content, "Question");
    assert.equal(
      service.messages
        .filter(
          /** verifies:REQ-L3-BG-RUNTIME-DISPATCH-001 */ (message) =>
            message.type === "AI_RESULT",
        )
        .at(-1).answer,
      "Answer",
    );
  }
});

test("Anthropic_sends_its_Messages_API_format_and_displays_returned_text", /**
 * TEST-CE-CHT-001
 * verifies:REQ-L3-BG-RUNTIME-DISPATCH-001
 *
 * Args:
 *   None.
 *
 * Returns:
 *   A promise resolving after assertions complete.
 *
 * Raises:
 *   AssertionError: If the Anthropic request or response handling fails.
 */ async () => {
  const service = createService(
    /** verifies:REQ-L3-BG-RUNTIME-DISPATCH-001 */ () =>
      successfulJsonResponse({
        content: [{ type: "text", text: "Claude answer" }],
      }),
  );

  await service.runApiChat(
    "anthropic",
    "secret-key",
    "claude-model",
    "Question",
    true,
  );

  assert.equal(service.calls[0][0], "https://api.anthropic.com/v1/messages");
  assert.equal(service.calls[0][1].headers["x-api-key"], "secret-key");
  assert.equal(
    JSON.parse(service.calls[0][1].body).messages[0].content,
    "Question",
  );
  assert.equal(
    service.messages
      .filter(
        /** verifies:REQ-L3-BG-RUNTIME-DISPATCH-001 */ (message) =>
          message.type === "AI_RESULT",
      )
      .at(-1).answer,
    "Claude answer",
  );
});

test("Google_Gemini_sends_contents_and_displays_candidate_text", /**
 * TEST-CE-CHT-001
 * verifies:REQ-L3-BG-RUNTIME-DISPATCH-001
 *
 * Args:
 *   None.
 *
 * Returns:
 *   A promise resolving after assertions complete.
 *
 * Raises:
 *   AssertionError: If the Gemini request or response handling fails.
 */ async () => {
  const service = createService(
    /** verifies:REQ-L3-BG-RUNTIME-DISPATCH-001 */ () =>
      successfulJsonResponse({
        candidates: [{ content: { parts: [{ text: "Gemini answer" }] } }],
      }),
  );

  await service.runApiChat(
    "google",
    "secret-key",
    "gemini-model",
    "Question",
    true,
  );

  assert.match(
    service.calls[0][0],
    /models\/gemini-model:generateContent\?key=secret-key$/,
  );
  assert.equal(
    JSON.parse(service.calls[0][1].body).contents[0].parts[0].text,
    "Question",
  );
  assert.equal(
    service.messages
      .filter(
        /** verifies:REQ-L3-BG-RUNTIME-DISPATCH-001 */ (message) =>
          message.type === "AI_RESULT",
      )
      .at(-1).answer,
    "Gemini answer",
  );
});
