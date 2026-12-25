Project: YouTube AI Study Companion (Chrome MV3)

## Style Rules (Agent Execution Contract)
1. Use Sphinx-Needs (`req`, `impl`, and `test` need types) for all requirements, implementations, and tests.
1a.`req` follow the uniform ID format `REQ-<MODULE>-<FEATURE>-<NNN>` (zero-padded 3-digit counter starting at `001` and counting upward per `<TYPE>-<MODULE>-<FEATURE>` group), where `<MODULE>` is an uppercase module code (e.g., `BE`), and `<FEATURE>` is an uppercase feature code (e.g., `CHT`).
1b. `impl` follows `IMPL-<FOLDER>-<FUNCTION>`, using the folder containing the implementation and the exact project-owned function name. Run `./docs/scripts/generate_impl_rst.py` to generate directives in [docs/04_implementations.rst](./docs/04_implementations.rst).
1c.  `test` follows `TEST-<FOLDER>-<FUNCTION>`, using the folder containing the test and the exact project-owned function name. Run `./docs/scripts/generate_test_rst.py` to generate directives in [docs/05_test.rst](./docs/05_tests.rst). Test names shall not contain whitespace
 Never reuse, rename, or renumber an existing ID.
2. Requirements rst are structured as `<Index>_<Level>_<Name>`
3. Define requirements as Sphinx-Needs `req` directives (`REQ-<MODULE>-<FEATURE>-<NNN>`) in the Sphinx requirements docs with:
   - `:priority:` — one of `Must`, `H`, `M`, `L`
   - `:status:` — one of `draft`, `open`, `in_progress`, `implemented`, `verified`, `deprecated`
   - `:satisfied_by:` — Sphinx-Needs link to lower level `REQ-*` IDs or `IMPL-*` functions (omit if none)
   - `:verified_by:` — Sphinx-Needs link to `TEST-*` IDs only (omit if none)
4. If `:status:` is `in_progress`, specify what remains to be implemented.
5. Define implementations as Sphinx-Needs `impl` directives (`IMPL-<FOLDER>-<FUNCTION>`) in the Sphinx implementations docs. Implementation directives shall not contain `:implements:` links.
6. In every project-owned function, method, and helper docstring (excluding lambdas), document `IMPL-<FOLDER>-<FUNCTION>` and `implements:REQ-<MODULE>-<FEATURE>-<NNN>` along with `Args:`, `Returns:`, and `Raises:`.
7. Define tests as Sphinx-Needs `impl` directives (`TEST-<FOLDER>-<FUNCTION>`) in the Sphinx implementations docs. Implementation directives shall not contain `:implements:` links.
8. When a needed `REQ-*`, `IMPL-*`, or `TEST-*` ID is missing, reuse the matching existing group or create the next required ID. Never mix non-ID strings such as file or function paths into Sphinx-Needs link fields.
9. Before finishing, verify that every `REQ-*`, `IMPL-*`, and `TEST-*` ID exists as a Sphinx-Needs directive and matches across directives, code docstrings, and test docstrings. Verify every `IMPL-*` ID uses `IMPL-<FOLDER>-<FUNCTION>`, every reference exists, and no duplicate links remain.

Do not edit vendored code.
Stack & Env

• Chrome Extension (MV3), Vanilla JS/CSS, Local Offline KaTeX (extension/vendor/katex/).
• Local LLM: Ollama (http://localhost:11434/api/chat, OLLAMA_ORIGINS="*").
• Debug Logger: FastAPI HTTP POST http://127.0.0.1:8000/log ({source, message, data}); writes to logs/extension_debug.log. HTTP middleware logs method, path, status, body sizes, and duration without recording body content or query strings.


File Map (extension/)

• manifest.json: Permissions: sidePanel, activeTab, scripting, tabs, storage. Host permissions are restricted to YouTube, supported AI tabs, local services, and the four provider APIs.
• background/background.js: Service worker entry. Imports Ollama, provider API, and tab-injector services, then routes messages.
• ollama-service.js: runOllamaChat(model, prompt, isNewTopic, enableThinking). Streams /api/chat, managing chrome.storage.local.ollamaMessages.
• api-service.js: runApiChat(provider, apiKey, model, prompt, isNewTopic). Supports OpenAI, Google Gemini, Anthropic, and Grok.
• tab-injector.js: injectPromptOnly(prompt, tabTitle). Injected into supported AI tabs. Paste-only mode must not submit.
• content/content.js: Injected on YouTube. Guards via window._ytStudyCompanionLoaded. Observes .ytp-caption-segment, auto-enables CC, pauses/resumes video, and purges captions older than five minutes.
• sidepanel.html: UI shell. Must retain <meta charset="UTF-8" /> and load order: katex.min.js -> contrib/auto-render.min.js -> markdown.js -> utils.js -> sidepanel-chat.js -> sidepanel-youtube.js -> sidepanel.js.
• sidepanel.css: Layout, .badge-{red|yellow|green} indicators, .chat-{user|ai}, .thinking-box, Markdown tables.
• sidepanel/sidepanel.js: Main UI events, provider settings, recommendation sync, prompt assembly, and OPEN_AI_WITH_PROMPT / FOLLOW_UP_PROMPT dispatch.
• sidepanel-youtube.js: Polls GET_CONTEXT every 2s, manages lookback slider (15-300s), editable #context-box, and R/Y/G status dot.
• sidepanel-chat.js: Renders user/AI bubbles, collapsible <details class="thinking-box">, invokes renderMarkdown() + renderMathInElement().
• Sidepanel scripts can use remoteLog(source, message, data) from shared/utils.js for diagnostics. Never log prompts, AI responses, API keys, or transcript text.
• markdown.js: renderMarkdown(md) -> HTML string (tables, fenced code, inline code, bold/italic, lists, headers).

Message Bus (chrome.runtime.sendMessage)

• PING (sidepanel -> content): Init/check CC.
• GET_CONTEXT (sidepanel -> content): {lookbackSeconds} -> {cleanText, count, title}.
• PAUSE_AND_GET_CONTEXT (sidepanel -> content): Pauses video -> {ok, cleanText, count, title}.
• RESUME_VIDEO (sidepanel -> content): Resumes the YouTube player when returning from AI.
• OPEN_AI_WITH_PROMPT (sidepanel -> background): {provider, mode: "ollama"|"tab"|"api", model, enableThinking, apiKey, prompt}. Resets chat history.
• FOLLOW_UP_PROMPT (sidepanel -> background): {mode, model, enableThinking, prompt}. Appends to chat history.
• AI_STATUS (bg/injector -> sidepanel): {text}.
• AI_RESULT (bg/injector -> sidepanel): {header, thinking, answer, isFinal}.
• SWITCH_BACK_TO_YOUTUBE (injector -> background): Activates ytTabId.
• RELAY_LOG (injector -> background): Bypasses AI tab CSP to log to 127.0.0.1:8000.

Storage Keys (chrome.storage.local)

• ytTabId (number), ytTabTitle (string)
• aiTabId (number), aiTabTitle (string)
• aiMode ("ollama" | "tab" | "api"), ollamaModel (string), apiProvider, apiKeys, apiModels, enableThinking (bool)
• lookbackSeconds (number, default 60)
• ollamaMessages (array of {role, content})
• apiMessages_{provider} (array of {role, content})
• serverRecommendationCatalog, recommendationVersion (persisted server library and sync version)
• aiContextVideoId, aiContextTitle, aiContextChapter, aiContextText, aiContextMode, aiContextProvider (cached context identity)
• quiz state (quizQuestions, quizIndex, quizScore) is UI-only

Critical Constraints & Gotchas

1. MV3 SW Lifecycle: background.js terminates when idle. All state MUST persist in chrome.storage.local (never module globals).
2. Ollama Qwen 3.5 Parser: Must always pass think: true to /api/chat (passing think: false hangs Ollama's renderer_parser for 30s -> HTTP 500). When UI enableThinking is false, append  /no_think to prompt, set temperature: 0.2, and omit thinking from AI_RESULT. Keep num_ctx: 16384, num_predict >= 2048 so thinking doesn't starve message.content.
3. Gemini DOM Injection: Quill editor ignores .value/.innerHTML. Must dispatch ClipboardEvent("paste") with DataTransfer, falling back to document.execCommand("insertText").
4. API and Web Tab Modes: API mode calls the selected provider directly from the MV3 background worker. Web-tab mode pastes only and must never click Send or press Enter.
5. CSP: No external CDNs allowed in sidepanel.html; no fetch to localhost allowed from injected AI tab scripts (use RELAY_LOG).
6. Recommendation Updates: GET /api/recommendations accepts a version and returns a full catalog or ID-based delta. POST /api/recommendations/update requires X-Admin-Token matching RECOMMENDATIONS_ADMIN_TOKEN.

