if (!window._ytStudyCompanionLoaded) {
  window._ytStudyCompanionLoaded = true;

  let captionHistory = [];
  let lastLoggedLine = "";
  let currentVideoId = null;
  const CAPTION_RETENTION_MS = 5 * 60 * 1000;

  /** implements:REQ-CE-Vis-004 */
  function pruneCaptionHistory() {
    const oldestAllowed = Date.now() - CAPTION_RETENTION_MS;
    captionHistory = captionHistory.filter(
      /** implements:REQ-CE-Vis-004 */ (item) => item.capturedAt >= oldestAllowed,
    );
  }

  /** implements:REQ-BS-Deb-001 */
  function remoteLog(message, data = null) {
    fetch("http://127.0.0.1:8000/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source: "content.js", message, data }),
    }).catch(/** implements:REQ-BS-Deb-001 */ () => {});
  }

  remoteLog("Content script loaded on YouTube", { url: window.location.href });

  /** implements:REQ-CE-Vis-003 */
  function getVideoId() {
    return new URLSearchParams(window.location.search).get("v");
  }

  /** implements:REQ-CE-Vis-001 */
  function resetIfVideoChanged() {
    const vid = getVideoId();
    if (vid && vid !== currentVideoId) {
      currentVideoId = vid;
      captionHistory = [];
      lastLoggedLine = "";
      remoteLog("Video session initialized/changed", { videoId: vid });

      const ccBtn = document.querySelector("button.ytp-subtitles-button");
      if (ccBtn && ccBtn.getAttribute("aria-pressed") === "false") {
        ccBtn.click();
        remoteLog("Clicked CC button to enable captions");
      }
    }
  }

  const observer = new MutationObserver(/** implements:REQ-CE-Vis-003 */ () => {
    resetIfVideoChanged();
    const segments = document.querySelectorAll(".ytp-caption-segment");
    if (!segments.length) return;

    const text = Array.from(segments)
      .map(/** implements:REQ-CE-Vis-003 */ (el) => el.textContent.trim())
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    if (text && text !== lastLoggedLine && !lastLoggedLine.endsWith(text)) {
      const newPart = text.startsWith(lastLoggedLine)
        ? text.slice(lastLoggedLine.length).trim()
        : text;

      if (newPart) {
        lastLoggedLine = text;
        const currentTime = Math.floor(
          document.querySelector("video")?.currentTime || 0,
        );
        captionHistory.push({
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
  setInterval(pruneCaptionHistory, CAPTION_RETENTION_MS);
  window.addEventListener("yt-navigate-finish", resetIfVideoChanged);

  /** implements:REQ-CE-Vis-003 */
  function getCleanContext(lookbackSeconds) {
    const video = document.querySelector("video");
    const now = Math.floor(video?.currentTime || 0);
    const windowSecs = Number(lookbackSeconds) || 60;

    const matched = captionHistory.filter(
      /** implements:REQ-CE-Vis-003 */ (item) => item.time >= now - windowSecs && item.time <= now,
    );

    const cleanText = matched
      .map(/** implements:REQ-CE-Vis-003 */ (item) => item.text)
      .join(" ")
      .replace(/[\r\n]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    const title =
      document
        .querySelector("h1.ytd-watch-metadata yt-formatted-string")
        ?.textContent?.trim() || document.title;
    const chapter =
      document.querySelector(".ytp-chapter-title")
        ?.textContent?.replace(/\s+/g, " ")
        .trim() ||
      document
        .querySelector(".ytd-engagement-panel-section-list-renderer [class*='chapter']")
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

  chrome.runtime.onMessage.addListener(/** implements:REQ-CE-Vis-003 */ (msg, sender, sendResponse) => {
    if (msg.type === "PING") {
      resetIfVideoChanged();
      sendResponse({ ok: true });
      return;
    }

    if (msg.type === "GET_CONTEXT") {
      const data = getCleanContext(msg.lookbackSeconds);
      sendResponse(data);
      return;
    }

    if (msg.type === "GET_PREVIEW") {
      const data = getCleanContext(msg.lookbackSeconds);
      sendResponse({ text: data.cleanText, count: data.count, title: data.title });
      return;
    }

    if (msg.type === "PAUSE_AND_GET_CONTEXT") {
      const video = document.querySelector("video");
      if (video && !video.paused) {
        video.pause();
        remoteLog("Paused YouTube video", { pausedAt: video.currentTime });
      }

      const data = getCleanContext(msg.lookbackSeconds);
      sendResponse({ ok: true, ...data });
      return;
    }

    if (msg.type === "RESUME_VIDEO") {
      const video = document.querySelector("video");
      if (!video) {
        sendResponse({ ok: false });
        return;
      }

      video
        .play()
        .then(/** implements:REQ-CE-Vis-003 */ () => sendResponse({ ok: true }))
        .catch(/** implements:REQ-CE-Vis-003 */ (error) => sendResponse({ ok: false, error: error.message }));
      return true;
    }
  });
}
