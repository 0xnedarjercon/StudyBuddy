const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const sourcePath = path.resolve(__dirname, "../content/content.js");
const source = fs.readFileSync(sourcePath, "utf8");

function createContentScript() {
  let observerCallback;
  let messageListener;
  const video = {
    currentTime: 100,
    paused: false,
    pause() {
      this.paused = true;
    },
    play() {
      this.paused = false;
      return Promise.resolve();
    },
  };
  const captionButton = {
    clicked: false,
    getAttribute: () => "false",
    click() {
      this.clicked = true;
    },
  };
  const segments = [{ textContent: "Motion creates change." }];
  const document = {
    title: "Video page",
    body: {},
    querySelector(selector) {
      if (selector === "video") return video;
      if (selector === "h1.ytd-watch-metadata yt-formatted-string") {
        return { textContent: "  Physics lesson  " };
      }
      if (selector === ".ytp-chapter-title") {
        return { textContent: "  Forces   and Motion " };
      }
      if (selector === "button.ytp-subtitles-button") return captionButton;
      return null;
    },
    querySelectorAll: () => segments,
  };
  class MutationObserver {
    constructor(callback) {
      observerCallback = callback;
    }

    observe() {}
  }
  const window = {
    location: { search: "?v=video-1" },
    addEventListener() {},
  };
  const chrome = {
    runtime: {
      onMessage: {
        addListener(callback) {
          messageListener = callback;
        },
      },
    },
  };
  const sandbox = {
    window,
    document,
    chrome,
    MutationObserver,
    URLSearchParams,
    Date,
    setInterval() {},
  };
  vm.runInNewContext(source, sandbox, { filename: sourcePath });
  return {
    sandbox,
    window,
    video,
    captionButton,
    segments,
    observe: () => observerCallback(),
    messageListener: () => messageListener,
  };
}

/**
 * verifies:REQ-L3-YT-CAPTION-CAPTURE-001
 */
test("L3_caption_capture_records_new_caption_segments", () => {
  const content = createContentScript();

  content.observe();
  content.observe();

  assert.equal(content.window._ytStudyCompanionState.currentVideoId, "video-1");
  assert.equal(content.window._ytStudyCompanionState.captionHistory.length, 1);
  assert.equal(
    content.window._ytStudyCompanionState.captionHistory[0].text,
    "Motion creates change.",
  );
});

/**
 * verifies:REQ-L3-YT-CAPTION-CAPTURE-002
 */
test("L3_caption_context_returns_recent_text_and_video_metadata", () => {
  const content = createContentScript();
  content.window._ytStudyCompanionState.captionHistory = [
    { time: 50, text: "Old segment" },
    { time: 80, text: "Recent segment" },
    { time: 99, text: "Current segment" },
  ];

  const response = content.sandbox.getCleanContext(30);

  assert.equal(response.cleanText, "Recent segment Current segment");
  assert.equal(response.count, 2);
  assert.equal(response.title, "Physics lesson");
  assert.equal(response.chapter, "Forces and Motion");
  assert.equal(response.videoId, "video-1");
});

/**
 * verifies:REQ-L3-YT-CONTEXT-RETENTION-001
 */
test("L3_caption_history_discards_entries_older_than_five_minutes", () => {
  const content = createContentScript();
  const now = Date.now();
  content.window._ytStudyCompanionState.captionHistory = [
    { capturedAt: now - 301_000, text: "Expired" },
    { capturedAt: now - 299_000, text: "Current" },
  ];

  content.sandbox.pruneCaptionHistory();

  assert.deepEqual(
    Array.from(
      content.window._ytStudyCompanionState.captionHistory,
      (item) => item.text,
    ),
    ["Current"],
  );
});

/**
 * verifies:REQ-L3-YT-CONTEXT-RETENTION-002
 */
test("L3_changed_video_clears_previous_caption_context", () => {
  const content = createContentScript();
  const state = content.window._ytStudyCompanionState;
  state.currentVideoId = "old-video";
  state.captionHistory = [{ time: 10, text: "Previous video" }];
  state.lastLoggedLine = "Previous video";

  content.sandbox.resetIfVideoChanged();

  assert.equal(state.currentVideoId, "video-1");
  assert.deepEqual(Array.from(state.captionHistory), []);
  assert.equal(state.lastLoggedLine, "");
  assert.equal(content.captionButton.clicked, true);
});

/**
 * verifies:REQ-L3-YT-CAPTION-CONTROL-001
 * verifies:REQ-L3-YT-CAPTION-CAPTURE-002
 */
test("L3_video_pause_resume_and_context_message_are_handled", async () => {
  const content = createContentScript();
  content.window._ytStudyCompanionState.captionHistory = [
    { time: 95, text: "Recent lesson" },
  ];
  let pauseResponse;
  content.sandbox.handlePauseAndGetContext(30, (response) => {
    pauseResponse = response;
  });
  assert.equal(content.video.paused, true);
  assert.equal(pauseResponse.cleanText, "Recent lesson");

  let resumeResponse;
  await content.sandbox.handleResumeVideo((response) => {
    resumeResponse = response;
  });
  assert.equal(content.video.paused, false);
  assert.equal(resumeResponse.ok, true);

  const messageResponse = content.messageListener();
  let response;
  messageResponse({ type: "GET_CONTEXT", lookbackSeconds: 30 }, {}, (value) => {
    response = value;
  });
  assert.equal(response.cleanText, "Recent lesson");
});
