const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function loadService(relativePath, sandbox) {
  const absolutePath = path.resolve(__dirname, "..", relativePath);
  const source = fs.readFileSync(absolutePath, "utf8");
  vm.runInNewContext(source, sandbox, { filename: absolutePath });
  return sandbox;
}

function makeStream(chunks) {
  let index = 0;
  return {
    getReader: () => ({
      read: async () => {
        if (index === chunks.length) return { done: true };
        const value = new TextEncoder().encode(chunks[index++]);
        return { done: false, value };
      },
    }),
  };
}

function createOllamaSandbox(fetch) {
  const storage = {};
  const messages = [];
  const sandbox = {
    fetch,
    TextDecoder,
    Uint8Array,
    chrome: {
      storage: {
        local: {
          get: async () => storage,
          set: async (values) => Object.assign(storage, values),
        },
      },
      runtime: { sendMessage: (message) => messages.push(message) },
    },
  };
  loadService("shared/ollama-service.js", sandbox);
  return { sandbox, storage, messages };
}

/**
 * verifies:REQ-L3-AI-OLLAMA-001
 * verifies:REQ-L3-AI-OLLAMA-002
 * verifies:REQ-L3-BG-RUNTIME-DISPATCH-003
 */
test("L3_ollama_sends_streaming_request_and_returns_final_answer", async () => {
  let request;
  const { sandbox, storage, messages } = createOllamaSandbox(async (url, options) => {
    request = { url, options };
    return {
      ok: true,
      body: makeStream([
        '{"message":{"thinking":"Reasoning "}}\n',
        '{"message":{"content":"Answer"}}\n',
      ]),
    };
  });

  await sandbox.runOllamaChat("study-model", "Question", true, true);

  const body = JSON.parse(request.options.body);
  assert.equal(request.url, "http://localhost:11434/api/chat");
  assert.equal(body.model, "study-model");
  assert.equal(body.stream, true);
  assert.equal(body.think, true);
  assert.equal(body.messages.at(-1).content, "Question");
  assert.equal(body.options.num_predict, 4096);
  assert.equal(storage.ollamaMessages.at(-1).content, "Answer");
  const results = messages.filter((message) => message.type === "AI_RESULT");
  assert.equal(results.some((message) => message.isFinal === false), true);
  assert.equal(results.at(-1).answer, "Answer");
  assert.equal(results.at(-1).thinking, "Reasoning ");
  assert.equal(results.at(-1).isFinal, true);
});

/**
 * verifies:REQ-L3-AI-OLLAMA-003
 */
test("L3_ollama_reports_provider_and_network_errors", async () => {
  const provider = createOllamaSandbox(async () => ({
    ok: false,
    status: 503,
    json: async () => ({ error: "model unavailable" }),
  }));
  await provider.sandbox.runOllamaChat("model", "Question", true, false);
  assert.equal(
    provider.messages.at(-1).text,
    "Ollama error: model unavailable",
  );

  const network = createOllamaSandbox(async () => {
    throw new Error("connection refused");
  });
  await network.sandbox.runOllamaChat("model", "Question", true, false);
  assert.equal(
    network.messages.at(-1).text,
    "Ollama error: connection refused",
  );
});
