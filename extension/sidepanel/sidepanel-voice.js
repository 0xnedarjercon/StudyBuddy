// implements:REQ-L3-SP-VOICE-INPUT-001
// implements:REQ-L3-SP-VOICE-INPUT-002
// implements:REQ-L3-SP-VOICE-INPUT-003
/**
 * Returns the browser's supported speech recognition constructor.
 *
 * IMPL-extension/sidepanel/sidepanel-voice.js/getSpeechRecognitionConstructor
 * implements:REQ-L3-SP-VOICE-INPUT-001
 * implements:REQ-L3-SP-VOICE-INPUT-002
 * implements:REQ-L3-SP-VOICE-INPUT-003
 *
 * Args:
 *   None.
 * Returns:
 *   Function | undefined.
 * Raises:
 *   None.
 */
function getSpeechRecognitionConstructor() {
  return window.SpeechRecognition || window.webkitSpeechRecognition;
}

/**
 * Updates the selected voice button's recording state and accessible label.
 *
 * IMPL-extension/sidepanel/sidepanel-voice.js/setVoiceInputRecording
 * implements:REQ-L3-SP-VOICE-INPUT-001
 * implements:REQ-L3-SP-VOICE-INPUT-002
 *
 * Args:
 *   recording (boolean): Whether recognition is active.
 *   controls (object): Input, button, label, status, and prompt name.
 * Returns:
 *   None.
 * Raises:
 *   None.
 */
function setVoiceInputRecording(recording, controls) {
  controls.button.setAttribute("aria-pressed", String(recording));
  controls.button.setAttribute(
    "aria-label",
    `${recording ? "Stop" : "Start"} voice input for ${controls.promptName}`,
  );
  controls.label.textContent = recording ? "Stop" : "Speak";
}

/**
 * Appends recognized speech to the selected prompt without replacing its text.
 *
 * IMPL-extension/sidepanel/sidepanel-voice.js/appendVoiceTranscript
 * implements:REQ-L3-SP-VOICE-INPUT-001
 * implements:REQ-L3-SP-VOICE-INPUT-002
 *
 * Args:
 *   transcript (string): Final recognized speech.
 *   input (HTMLInputElement | HTMLTextAreaElement): Target prompt field.
 * Returns:
 *   None.
 * Raises:
 *   None.
 */
function appendVoiceTranscript(transcript, input) {
  const existingText = input.value;
  const separator = existingText && !/\s$/.test(existingText) ? " " : "";
  input.value = `${existingText}${separator}${transcript}`;
}

/**
 * Maps the browser's speech recognition error code to user-facing text.
 *
 * IMPL-extension/sidepanel/sidepanel-voice.js/speechRecognitionErrorMessage
 * implements:REQ-L3-SP-VOICE-INPUT-003
 *
 * Args:
 *   errorCode (string): Browser speech recognition error code.
 * Returns:
 *   string.
 * Raises:
 *   None.
 */
function speechRecognitionErrorMessage(errorCode) {
  const messages = {
    "not-allowed":
      "Microphone access was denied. Allow microphone access and try again.",
    "service-not-allowed": "The browser speech service is unavailable.",
    "audio-capture": "No microphone was found.",
    "no-speech": "No speech was detected. Try again.",
    network: "Speech recognition needs a network connection.",
  };
  return messages[errorCode] || `Speech recognition error: ${errorCode}.`;
}

/**
 * Starts speech recognition and appends its final transcript to the selected prompt.
 *
 * IMPL-extension/sidepanel/sidepanel-voice.js/startVoiceInput
 * implements:REQ-L3-SP-VOICE-INPUT-001
 * implements:REQ-L3-SP-VOICE-INPUT-002
 * implements:REQ-L3-SP-VOICE-INPUT-003
 *
 * Args:
 *   controls (object): Input, button, label, status, and prompt name.
 * Returns:
 *   None.
 * Raises:
 *   None; browser start errors are displayed in the prompt status.
 */
function startVoiceInput(controls) {
  const SpeechRecognition = getSpeechRecognitionConstructor();
  if (!SpeechRecognition) {
    controls.button.disabled = true;
    controls.status.textContent =
      "Voice input is not supported by this browser.";
    return;
  }

  const recognition = new SpeechRecognition();
  let finalTranscript = "";
  let recognitionError = "";
  recognition.lang = navigator.language || "en-US";
  recognition.continuous = false;
  recognition.interimResults = true;
  activeSpeechRecognition = recognition;
  activeVoiceInputControls = controls;
  controls.button.disabled = false;
  setVoiceInputRecording(true, controls);
  controls.status.textContent = "Starting voice input...";

  recognition.onstart = /** implements:REQ-L3-SP-VOICE-INPUT-002 */ () => {
    controls.status.textContent = "Listening...";
  };
  recognition.onresult = /** implements:REQ-L3-SP-VOICE-INPUT-002 */ (event) => {
    let interimTranscript = "";
    for (let index = event.resultIndex; index < event.results.length; index++) {
      const result = event.results[index];
      const transcript = result[0]?.transcript || "";
      if (result.isFinal) {
        finalTranscript += `${transcript} `;
      } else {
        interimTranscript += transcript;
      }
    }
    controls.status.textContent = interimTranscript
      ? `Listening: ${interimTranscript}`
      : "Listening...";
  };
  recognition.onerror = /** implements:REQ-L3-SP-VOICE-INPUT-002 */ (event) => {
    recognitionError = speechRecognitionErrorMessage(event.error);
  };
  recognition.onend = /** implements:REQ-L3-SP-VOICE-INPUT-002 */ () => {
    if (activeSpeechRecognition !== recognition) return;
    activeSpeechRecognition = null;
    activeVoiceInputControls = null;
    controls.button.disabled = false;
    setVoiceInputRecording(false, controls);

    const transcript = finalTranscript.trim();
    if (transcript) {
      appendVoiceTranscript(transcript, controls.input);
      controls.status.textContent = "Dictation added to the prompt.";
    } else {
      controls.status.textContent =
        recognitionError || "No speech was detected. Click Speak to try again.";
    }
  };

  try {
    recognition.start();
  } catch (error) {
    activeSpeechRecognition = null;
    activeVoiceInputControls = null;
    controls.button.disabled = false;
    setVoiceInputRecording(false, controls);
    controls.status.textContent = `Could not start voice input: ${error.message}`;
  }
}

/**
 * Stops the active speech recognition session.
 *
 * IMPL-extension/sidepanel/sidepanel-voice.js/stopVoiceInput
 * implements:REQ-L3-SP-VOICE-INPUT-001
 *
 * Args:
 *   None.
 * Returns:
 *   boolean: Whether an active session was stopped or is stopping.
 * Raises:
 *   None; browser stop errors are displayed in the prompt status.
 */
function stopVoiceInput() {
  if (!activeSpeechRecognition || !activeVoiceInputControls) return false;
  const controls = activeVoiceInputControls;
  controls.button.disabled = true;
  controls.status.textContent = "Finishing voice input...";
  try {
    activeSpeechRecognition.stop();
    return true;
  } catch (error) {
    controls.button.disabled = false;
    controls.status.textContent = `Could not stop voice input: ${error.message}`;
    return false;
  }
}

/**
 * Starts or stops speech recognition for the button that was pressed.
 *
 * IMPL-extension/sidepanel/sidepanel-voice.js/handleVoiceInputClick
 * implements:REQ-L3-SP-VOICE-INPUT-001
 * implements:REQ-L3-SP-VOICE-INPUT-002
 *
 * Args:
 *   event (MouseEvent): Click event from either voice input button.
 * Returns:
 *   None.
 * Raises:
 *   None.
 */
function handleVoiceInputClick(event) {
  if (activeSpeechRecognition) {
    stopVoiceInput();
    return;
  }
  const controls =
    event.currentTarget === followupVoiceInputButton
      ? followupVoiceControls
      : questionVoiceControls;
  startVoiceInput(controls);
}

