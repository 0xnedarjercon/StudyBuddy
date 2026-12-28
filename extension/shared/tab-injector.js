/**
 *
 * implements:REQ-L3-AI-BROWSER-INJECTION-001
 * implements:REQ-L3-AI-BROWSER-INJECTION-002
 * implements:REQ-L3-AI-BROWSER-INJECTION-003
 */
function injectPromptOnly(promptText, tabTitle) {
  const log = (message, data = null) => {
    chrome.runtime.sendMessage({
      type: "RELAY_LOG",
      source: "ai-tab-injector",
      message,
      data,
    });
  };

  const editorSelectors = [
    'div.ql-editor[contenteditable="true"]',
    'div.ProseMirror[contenteditable="true"]',
    'div[contenteditable="true"][data-placeholder]',
    'rich-textarea div[contenteditable="true"]',
    "#prompt-textarea",
    'div[contenteditable="true"][role="textbox"]',
    'textarea[placeholder*="Ask"]',
    "textarea",
  ];

  let editor = null;
  for (const sel of editorSelectors) {
    const el = document.querySelector(sel);
    if (el) {
      editor = el;
      break;
    }
  }

  if (!editor) {
    log("No editor found on AI tab");
    chrome.runtime.sendMessage({
      type: "AI_STATUS",
      text: `Could not find a prompt editor in ${tabTitle}.`,
    });
    return;
  }

  editor.focus();

  if (editor.tagName === "TEXTAREA") {
    editor.value = promptText;
    editor.dispatchEvent(new Event("input", { bubbles: true }));
    chrome.runtime.sendMessage({
      type: "AI_STATUS",
      text: `Prompt pasted into ${tabTitle}. Press Send manually.`,
    });
    log("Prompt pasted; submit intentionally skipped");
    return;
  }

  const dt = new DataTransfer();
  dt.setData("text/plain", promptText);
  editor.dispatchEvent(
    new ClipboardEvent("paste", {
      clipboardData: dt,
      bubbles: true,
      cancelable: true,
    }),
  );

  setTimeout(() => {
    if (!editor.textContent.includes(promptText)) {
      editor.focus();
      if (!editor.textContent.trim()) {
        document.execCommand("selectAll", false, null);
      }
      document.execCommand("insertText", false, promptText);
    }
    chrome.runtime.sendMessage({
      type: "AI_STATUS",
      text: `Prompt pasted into ${tabTitle}. Press Send manually.`,
    });
    log("Prompt pasted; submit intentionally skipped");
  }, 150);
}
