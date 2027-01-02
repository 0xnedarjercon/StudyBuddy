const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const sidepanelSource = fs.readFileSync(
  path.join(__dirname, "../sidepanel/sidepanel-prompt.js"),
  "utf8",
);
const sidepanelPath = path.join(__dirname, "../sidepanel/sidepanel-prompt.js");
const promptBuilderSource = sidepanelSource.match(
  /^function buildContextualAiPrompt\(prompt\) \{[\s\S]*?^\}/m,
);
assert.ok(promptBuilderSource, "Contextual prompt builder must be present.");

const sandbox = {};
vm.runInNewContext(promptBuilderSource[0], sandbox, {
  filename: `${sidepanelPath}?function-under-test=buildContextualAiPrompt`,
});

/**
 * verifies:REQ-L2-SP-CONTEXT-PROMPT-001
 * verifies:REQ-L2-SP-CONTEXT-PROMPT-002
 */
test("initial_prompts_include_context_and_follow-ups_omit_unchanged_context", /**
 * TEST-CE-CHT-002
 *
 * Args:
 *   None.
 * Returns:
 *   None.
 * Raises:
 *   AssertionError: If initial, changed-context, or unchanged-context prompts are incorrect.
 */
() => {
  const initialPrompt = sandbox.buildContextualAiPrompt({
    identityChanged: true,
    contextChanged: true,
    preferences: "Prefer concise explanations.",
    title: "Study Video",
    chapter: "2:15",
    context: "Initial transcript.",
    question: "Explain the concept.",
  });
  assert.equal(
    initialPrompt,
    "My preferences are Prefer concise explanations.\nI am watching YT Video: Study Video at Chapter:2:15 with context:Initial transcript. My Question: Explain the concept.",
  );

  const followUpPrompt = sandbox.buildContextualAiPrompt({
    identityChanged: false,
    contextChanged: false,
    preferences: "Prefer concise explanations.",
    title: "Study Video",
    chapter: "2:15",
    context: "Initial transcript.",
    question: "Give an example.",
  });
  assert.equal(followUpPrompt, "Give an example.");
  assert.doesNotMatch(followUpPrompt, /context|transcript/i);

  const changedContextPrompt = sandbox.buildContextualAiPrompt({
    identityChanged: false,
    contextChanged: true,
    preferences: "Prefer concise explanations.",
    title: "Study Video",
    chapter: "2:15",
    context: "Updated transcript.",
    question: "What changed?",
  });
  assert.equal(
    changedContextPrompt,
    "Context: Updated transcript. Question: What changed?",
  );
});
