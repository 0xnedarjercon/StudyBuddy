Project: YouTube AI Study Companion (Chrome MV3)


Stack & Env

• Chrome Extension (MV3), Vanilla JS/CSS, Local Offline KaTeX (extension/vendor/katex/).
• Local LLM: Ollama (http://localhost:11434/api/chat, OLLAMA_ORIGINS="*").
• Debug Logger: FastAPI HTTP POST http://127.0.0.1:8000/log ({source, message, data}); writes to logs/extension_debug.log.

File Map (extension/)

• manifest.json: Permissions: sidePanel, activeTab, scripting, tabs, storage. Host permissions: <all_urls>.
• background.js: Service worker entry. Imports Ollama, OpenAI, and tab-injector services, then routes messages.
• ollama-service.js: runOllamaChat(model, prompt, isNewTopic, enableThinking). Streams /api/chat, managing chrome.storage.local.ollamaMessages.
• openai-service.js: runOpenAiChat(apiKey, model, prompt, isNewTopic). Streams https://api.openai.com/v1/chat/completions.
• tab-injector.js: injectPromptOnly(prompt, tabTitle). Injected into an AI tab (Gemini/ChatGPT). Paste-only mode must not submit or switch tabs.
• content.js: Injected on *://*.youtube.com/*. Guards via window._ytStudyCompanionLoaded. Observes .ytp-caption-segment into captionHistory ({time, text}), auto-enables CC, pauses <video>.
• sidepanel.html: UI shell. Must retain <meta charset="UTF-8" /> and load order: katex.min.js -> contrib/auto-render.min.js -> markdown.js -> sidepanel-chat.js -> sidepanel-youtube.js -> sidepanel.js.
• sidepanel.css: Layout, .badge-{red|yellow|green} indicators, .chat-{user|ai}, .thinking-box, Markdown tables.
• sidepanel.js: Main UI events, storage hydration, prompt assembly (finalPrompt), OPEN_AI_WITH_PROMPT / FOLLOW_UP_PROMPT dispatch.
• sidepanel-youtube.js: Polls GET_CONTEXT every 2s, manages lookback slider (15-300s), editable #context-box, and R/Y/G status dot.
• sidepanel-chat.js: Renders user/AI bubbles, collapsible <details class="thinking-box">, invokes renderMarkdown() + renderMathInElement().
• markdown.js: renderMarkdown(md) -> HTML string (tables, fenced code, inline code, bold/italic, lists, headers).

Message Bus (chrome.runtime.sendMessage)

• PING (sidepanel -> content): Init/check CC.
• GET_CONTEXT (sidepanel -> content): {lookbackSeconds} -> {cleanText, count, title}.
• PAUSE_AND_GET_CONTEXT (sidepanel -> content): Pauses video -> {ok, cleanText, count, title}.
• OPEN_AI_WITH_PROMPT (sidepanel -> background): {provider, mode: "ollama"|"tab"|"api", model, enableThinking, apiKey, prompt}. Resets chat history.
• FOLLOW_UP_PROMPT (sidepanel -> background): {mode, model, enableThinking, prompt}. Appends to chat history.
• AI_STATUS (bg/injector -> sidepanel): {text}.
• AI_RESULT (bg/injector -> sidepanel): {header, thinking, answer, isFinal}.
• SWITCH_BACK_TO_YOUTUBE (injector -> background): Activates ytTabId.
• RELAY_LOG (injector -> background): Bypasses AI tab CSP to log to 127.0.0.1:8000.

Storage Keys (chrome.storage.local)

• ytTabId (number), ytTabTitle (string)
• aiTabId (number), aiTabTitle (string)
• aiMode ("ollama" | "tab" | "api"), ollamaModel (string), openaiApiKey (string), openaiModel (string), enableThinking (bool)
• lookbackSeconds (number, default 60)
• ollamaMessages (array of {role, content})
• openaiMessages (array of {role, content})
• aiContextVideoId, aiContextTitle, aiContextChapter, aiContextText (cached context identity for follow-up prompts)
• quiz state (quizQuestions, quizIndex, quizScore) is UI-only

Critical Constraints & Gotchas

1. MV3 SW Lifecycle: background.js terminates when idle. All state MUST persist in chrome.storage.local (never module globals).
2. Ollama Qwen 3.5 Parser: Must always pass think: true to /api/chat (passing think: false hangs Ollama's renderer_parser for 30s -> HTTP 500). When UI enableThinking is false, append  /no_think to prompt, set temperature: 0.2, and omit thinking from AI_RESULT. Keep num_ctx: 16384, num_predict >= 2048 so thinking doesn't starve message.content.
3. Gemini DOM Injection: Quill editor ignores .value/.innerHTML. Must dispatch ClipboardEvent("paste") with DataTransfer, falling back to document.execCommand("insertText").
4. API and Web Tab Modes: API mode calls OpenAI directly from the MV3 background worker. Web-tab mode pastes only and must never click Send or press Enter.
5. CSP: No external CDNs allowed in sidepanel.html; no fetch to localhost allowed from injected AI tab scripts (use RELAY_LOG).