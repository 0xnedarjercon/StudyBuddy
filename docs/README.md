# YouTube Free AI Study Companion (Chrome Extension)

A Chrome Manifest V3 extension that captures live closed captions (CC) from YouTube videos, lets users configure a rolling lookback transcript window in a docked Side Panel, and sends the context + question to Local Ollama (localhost:11434), a bound Browser AI Tab (Gemini or ChatGPT), or the OpenAI API. The browser-tab mode pastes prompts without submitting them.

Architecture & Data Flow

Show Code
Download diagram SVG

Directory Structure

text
StudyBuddy/
├── extension/
│   ├── manifest.json
│   ├── assets/                    # Icons and extension image assets
│   ├── background/                # MV3 service worker entry point
│   ├── content/                   # YouTube caption capture content scripts
│   ├── popup/                     # Browser action popup
│   ├── sidepanel/                 # Docked side-panel UI, modules, and bundled recommendations
│   ├── shared/                    # Ollama, OpenAI, tab injection, and Markdown helpers
│   └── vendor/katex/              # Local offline KaTeX bundle
├── backend/                       # Local FastAPI API and debug logging endpoint
│   ├── recommendations.json       # Additional server-provided recommendations
│   └── add_recommendation.py     # Fetch YouTube metadata and add a catalog entry
├── docs/                          # Project documentation
└── logs/                          # Runtime debug log output
Use code with caution.

Key Design Decisions & Gotchas (Read Before Modifying)

1. Manifest V3 Service Worker Persistence:
	• background.js goes idle between turns. Never store conversation state in global JS variables; ollamaMessages, ytTabId, aiTabId, lookbackSeconds, and user preferences are stored in chrome.storage.local.
2. Ollama & Qwen 3.5 Quirks:
	• Endpoint: Uses /api/chat (not /api/generate) for multi-turn conversation history.
	• Thinking Parameter: Keep think: true in the API payload—passing think: false causes Ollama's renderer_parser on qwen3.5 models to stall for 30s and throw HTTP 500. When the UI's "Enable Deep Thinking" checkbox is unchecked, append /no_think to the user prompt, lower temperature: 0.2, and hide the thinking UI block.
	• Token Budget: Always set options.num_ctx: 16384 and options.num_predict >= 2048 so reasoning models do not exhaust num_predict inside message.thinking before emitting message.content.
	• CORS: Ollama must run with OLLAMA_ORIGINS="*" (configured via /etc/systemd/system/ollama.service.d/override.conf).
3. Browser AI Tab Injection (tab-injector.js):
	• Gemini's Quill editor ignores direct .innerHTML or .value assignments. Prompts must be inserted using a synthetic ClipboardEvent("paste") with DataTransfer, falling back to document.execCommand("insertText").
	• Web-tab mode is paste-only. It never clicks Send or dispatches Enter.
	• Gemini's strict CSP blocks direct local fetches; logs inside tab-injector.js must be relayed via chrome.runtime.sendMessage({ type: "RELAY_LOG", ... }) to the FastAPI server.
4. KaTeX & Math Formatting:
	• Reading .innerText directly from Gemini splits math symbols across individual lines. tab-injector.js clones the response node and replaces .katex / .katex-display elements with their <annotation encoding="application/x-tex"> source wrapped in $ ... $ or $$ ... $$.
	• MV3 CSP blocks external CDNs; KaTeX is bundled locally in extension/vendor/katex/ and invoked via renderMathInElement() in extension/sidepanel/sidepanel-chat.js.

Message Protocol (chrome.runtime.sendMessage)


Message type	Sender → Receiver	Purpose
PING
	sidepanel → content.js	Verifies script attachment and auto-enables YouTube CC if off.
GET_CONTEXT
	sidepanel → content.js	Polls clean single-line transcript within lookbackSeconds (no timestamps/newlines).
PAUSE_AND_GET_CONTEXT
	sidepanel → content.js	Pauses <video> and returns the final transcript snapshot + video title.
OPEN_AI_WITH_PROMPT
	sidepanel → background.js	Starts a new topic with transcript context (mode: "ollama", "tab", or "api").
FOLLOW_UP_PROMPT
	sidepanel → background.js	Continues current conversation without re-grabbing YouTube context.
AI_STATUS
	background / injector → sidepanel	Updates the #status line in the Side Panel.
AI_RESULT
	background / injector → sidepanel	Streams { header, thinking, answer, isFinal } into #chat-thread.
SWITCH_BACK_TO_YOUTUBE
	tab-injector.js → background.js	Refocuses ytTabId immediately after submitting prompt in browser AI tab.
RELAY_LOG
	tab-injector.js → background.js	Forwards debug logs to http://127.0.0.1:8000/log.


Common Extension Tasks

• Add a new AI web provider selector in tab-injector.js: Update responseSelectors and editorSelectors in extension/shared/tab-injector.js.
• Change default Ollama model or generation parameters: Edit runOllamaChat() in extension/shared/ollama-service.js.
• Change the direct OpenAI API model or request format: Edit runOpenAiChat() in extension/shared/openai-service.js.
• Quiz requests are sent to `POST http://127.0.0.1:8000/api/quiz` with the bound YouTube URL, chapter, and context. The server caches one TSV quiz per video/chapter. The TSV has 7 fields: question, A, B, C, D, correct letter, and explanation.
• Voice input uses the browser's SpeechRecognition API and inserts the transcript into the question field. It does not submit automatically; review the transcript and click Ask AI. Depending on the browser, audio may be sent to its speech recognition service.
• Recommendations are bundled in `extension/sidepanel/recommendations.json`, so the core catalog works without the backend. The side panel also loads `GET http://127.0.0.1:8000/api/recommendations` and merges server entries with the bundled catalog, deduplicating folders and videos by ID. When the server is unavailable, the bundled recommendations remain usable. Both files use the recursive `recommendations` tree: folder nodes contain `id`, `title`, optional `youtube_url`, and `children`; video nodes are children with a `url`. Videos can list one or more `playlist_ids`. To add a video to the server catalog, run `python backend/add_recommendation.py "https://www.youtube.com/watch?v=VIDEO_ID" --playlist "Lectures->AI->Stanford CME295 Transformers & LLMs | Autumn 2026"`; add `--playlist-url "https://www.youtube.com/playlist?list=PLAYLIST_ID"` to link the leaf folder to an existing YouTube playlist. To bundle entries for all users of the extension, edit `extension/sidepanel/recommendations.json`. The side panel displays nested folders with a Back button and clickable breadcrumbs; descriptions are not displayed.

Example hierarchy in either recommendations file:

```json
{
  "recommendations": [
    {
      "id": "lectures",
      "title": "Lectures",
      "children": [
        {
          "id": "ai",
          "title": "AI",
          "children": [
            {
              "id": "stanford-cme",
              "title": "Stanford CME",
              "youtube_url": "https://www.youtube.com/playlist?list=PLAYLIST_ID",
              "children": [
                {
                  "id": "VIDEO_ID",
                  "title": "Example lecture",
                  "url": "https://www.youtube.com/watch?v=VIDEO_ID",
                  "category": "Lecture",
                  "description": "Stored in the catalog but not displayed.",
                  "tags": [],
                  "playlist_ids": ["stanford-cme"]
                }
              ]
            }
          ]
        }
      ]
    }
  ]
}
```
• Modify prompt template: Edit the finalPrompt string construction inside the #ask-btn click handler in extension/sidepanel/sidepanel.js.
• Context prompts use cached video/chapter identity. Follow-ups send `Context: X Question: Y`; the video, chapter, and context are refreshed only when the video or chapter changes.
• Update Markdown or LaTeX rendering: Edit extension/shared/markdown.js or the renderMathInElement delimiters in extension/sidepanel/sidepanel-chat.js.

Building the Documentation with Sphinx
--------------------------------------

Install the documentation dependencies with ``python -m pip install -r requirements-docs.txt``. Run ``python build_docs.py`` to build the Sphinx site into ``docs/_build/html``. Use ``python build_docs.py --strict`` to fail the build when Sphinx reports warnings. The root ``requirements.rst`` file is the Sphinx landing page and links to this guide and the SB, CE, and BS requirements documents.