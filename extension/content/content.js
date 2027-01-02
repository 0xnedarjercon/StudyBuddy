// implements:REQ-L2-YT-CAPTION-CAPTURE-001
// implements:REQ-L2-YT-CAPTION-CAPTURE-002
// implements:REQ-L2-YT-CAPTION-CONTROL-001
// implements:REQ-L2-YT-CONTEXT-RETENTION-001
// implements:REQ-L2-YT-CONTEXT-RETENTION-002
window._ytStudyCompanionState ??= {
  captionRetentionMs: 5 * 60 * 1000,
  captionHistory: [],
  lastLoggedLine: "",
  currentVideoId: null,
};

/**
 *
 * implements:REQ-L2-YT-CAPTION-CAPTURE-002
 */
function getCleanContext(lookbackSeconds) {
  const video = document.querySelector("video");
  const now = Math.floor(video?.currentTime || 0);
  const windowSecs = Number(lookbackSeconds) || 60;
  const { captionHistory } = window._ytStudyCompanionState;

  const matched = captionHistory.filter(
    (item) => item.time >= now - windowSecs && item.time <= now,
  );

  const cleanText = matched
    .map((item) => item.text)
    .join(" ")
    .replace(/[\r\n]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const title =
    document
      .querySelector("h1.ytd-watch-metadata yt-formatted-string")
      ?.textContent?.trim() || document.title;
  const chapter =
    document
      .querySelector(".ytp-chapter-title")
      ?.textContent?.replace(/\s+/g, " ")
      .trim() ||
    document
      .querySelector(
        ".ytd-engagement-panel-section-list-renderer [class*='chapter']",
      )
      ?.textContent?.replace(/\s+/g, " ")
      .trim() ||
    "";

  return {
    cleanText,
    count: matched.length,
    title,
    chapter,
    videoId: getVideoId(),
  };
}

/**
 *
 * implements:REQ-L2-YT-CONTEXT-RETENTION-001
 */
function pruneCaptionHistory() {
  const state = window._ytStudyCompanionState;
  const oldestAllowed = Date.now() - state.captionRetentionMs;
  state.captionHistory = state.captionHistory.filter(
    (item) => item.capturedAt >= oldestAllowed,
  );
}

/**
 *
 * implements:REQ-L2-YT-CAPTION-CAPTURE-002
 * implements:REQ-L2-YT-CAPTION-CAPTURE-001
 * implements:REQ-L2-YT-CONTEXT-RETENTION-002
 */
function getVideoId() {
  return new URLSearchParams(window.location.search).get("v");
}

/**
 *
 * implements:REQ-L2-YT-CONTEXT-RETENTION-002
 * implements:REQ-L2-YT-CAPTION-CAPTURE-001
 */
function resetIfVideoChanged() {
  const state = window._ytStudyCompanionState;
  const vid = getVideoId();
  if (vid && vid !== state.currentVideoId) {
    state.currentVideoId = vid;
    state.captionHistory = [];
    state.lastLoggedLine = "";

    const ccBtn = document.querySelector("button.ytp-subtitles-button");
    if (ccBtn && ccBtn.getAttribute("aria-pressed") === "false") {
      ccBtn.click();
    }
  }
}

/**
 *
 * Pauses the active YouTube video and returns the recent transcript context.
 *
 * implements:REQ-L2-YT-CAPTION-CAPTURE-002
 * implements:REQ-L2-YT-CAPTION-CONTROL-001
 */
function handlePauseAndGetContext(lookbackSeconds, sendResponse) {
  const video = document.querySelector("video");
  if (video && !video.paused) {
    video.pause();
  }
  const data = getCleanContext(lookbackSeconds);
  sendResponse({ ok: true, ...data });
}

/**
 *
 * Resumes playback on the active YouTube video element.
 *
 * implements:REQ-L2-YT-CAPTION-CONTROL-001
 */
function handleResumeVideo(sendResponse) {
  const video = document.querySelector("video");
  if (!video) {
    sendResponse({ ok: false });
    return;
  }
  video
    .play()
    .then(() => sendResponse({ ok: true }))
    .catch((error) => sendResponse({ ok: false, error: error.message }));
}
if (!window._ytStudyCompanionLoaded) {
  window._ytStudyCompanionLoaded = true;

  const observer = new MutationObserver(() => {
    resetIfVideoChanged();
    const state = window._ytStudyCompanionState;
    const segments = document.querySelectorAll(".ytp-caption-segment");
    if (!segments.length) return;

    const text = Array.from(segments)
      .map((el) => el.textContent.trim())
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    if (
      text &&
      text !== state.lastLoggedLine &&
      !state.lastLoggedLine.endsWith(text)
    ) {
      const newPart = text.startsWith(state.lastLoggedLine)
        ? text.slice(state.lastLoggedLine.length).trim()
        : text;

      if (newPart) {
        state.lastLoggedLine = text;
        const currentTime = Math.floor(
          document.querySelector("video")?.currentTime || 0,
        );
        state.captionHistory.push({
          time: currentTime,
          capturedAt: Date.now(),
          text: newPart,
        });
      }
    }
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
  });
  setInterval(
    pruneCaptionHistory,
    window._ytStudyCompanionState.captionRetentionMs,
  );
  window.addEventListener("yt-navigate-finish", resetIfVideoChanged);

  // Pure message router
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === "PING") {
      resetIfVideoChanged();
      sendResponse({ ok: true });
      return;
    }
    if (msg.type === "GET_CONTEXT") {
      sendResponse(getCleanContext(msg.lookbackSeconds));
      return;
    }
    if (msg.type === "PAUSE_AND_GET_CONTEXT") {
      handlePauseAndGetContext(msg.lookbackSeconds, sendResponse);
      return;
    }
    if (msg.type === "RESUME_VIDEO") {
      handleResumeVideo(sendResponse);
      return true;
    }
  });
}
