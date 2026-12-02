(function () {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  const NUMBER_WORDS = {
    zero: 0, oh: 0, o: 0, nil: 0, null: 0, naught: 0,
    one: 1, won: 1,
    two: 2, to: 2, too: 2, tu: 2,
    three: 3, tree: 3, free: 3,
    four: 4, for: 4, fore: 4,
    five: 5,
    six: 6, sicks: 6,
    seven: 7,
    eight: 8, ate: 8,
    nine: 9,
    ten: 10,
    eleven: 11,
    twelve: 12,
    thirteen: 13,
    fourteen: 14,
    fifteen: 15,
    sixteen: 16,
    seventeen: 17,
    eighteen: 18,
    nineteen: 19,
    twenty: 20,
    thirty: 30,
    forty: 40,
    fifty: 50,
    sixty: 60,
    seventy: 70,
    eighty: 80,
    ninety: 90
  };

  let recognition = null;
  let isListening = false;
  let fatalError = false;
  let networkRetries = 0;
  const MAX_NETWORK_RETRIES = 3;
  let activeIndex = 0;
  let recognitionLang = "en-IN";
  let interimTimer = null;
  let consumedCounts = {};

  let statusEl = null;
  let heardEl = null;
  let toggleBtn = null;
  let skipBtn = null;
  let backBtn = null;

  function injectStyles() {
    if (document.getElementById("voice-marks-styles")) return;
    const style = document.createElement("style");
    style.id = "voice-marks-styles";
    style.textContent = `
      .voice-marks-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        background: #f8fafc;
        border: 1px solid #cbd5e1;
        border-left: 5px solid #c01520;
        border-radius: 10px;
        padding: 12px 14px;
        margin: 14px 0 8px;
        text-align: left;
        color: #1e293b;
      }
      .voice-marks-controls {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }
      .voice-marks-bar button.voice-btn {
        margin: 0 !important;
        padding: 8px 14px !important;
        font-size: 14px !important;
        font-weight: 600 !important;
        border-radius: 8px !important;
        border: none !important;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        transition: all 0.2s ease;
        transform: none !important;
      }
      .voice-btn-mic {
        background: #c01520 !important;
        color: #ffffff !important;
      }
      .voice-btn-mic:hover {
        background: #991b1b !important;
      }
      .voice-btn-mic.listening {
        background: #dc2626 !important;
        box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.7);
        animation: voicePulse 1.4s infinite;
      }
      .voice-btn-nav {
        background: #e2e8f0 !important;
        color: #1e293b !important;
      }
      .voice-btn-nav:hover {
        background: #cbd5e1 !important;
      }
      @keyframes voicePulse {
        0% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.65); }
        70% { box-shadow: 0 0 0 10px rgba(220, 38, 38, 0); }
        100% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0); }
      }
      .voice-marks-info {
        display: flex;
        flex-direction: column;
        gap: 2px;
        flex: 1;
        min-width: 220px;
      }
      .voice-status-text {
        font-size: 14px;
        font-weight: 600;
        color: #0f172a;
      }
      .voice-status-text.warn {
        color: #b45309;
      }
      .voice-status-text.error {
        color: #dc2626;
      }
      .voice-status-text.success {
        color: #15803d;
      }
      .voice-heard-text {
        font-size: 12px;
        color: #475569;
      }
      tr.voice-active-row {
        background-color: #fef3c7 !important;
        outline: 2px solid #f59e0b;
      }
      tr.voice-active-row td {
        background-color: #fef3c7 !important;
      }
      tr.voice-saved-flash td {
        background-color: #dcfce7 !important;
        transition: background-color 0.25s ease;
      }
    `;
    document.head.appendChild(style);
  }

  function getEditableInputs() {
    const tbody = document.getElementById("coTableBody");
    if (!tbody) return [];
    return Array.from(tbody.querySelectorAll('input[type="number"]'))
      .filter((input) => !input.readOnly && !input.disabled)
      .map((input) => {
        if (input.step !== "any") {
          input.step = "any";
        }
        return input;
      });
  }

  function getRowLabel(input) {
    const row = input.closest("tr");
    const qName = row && row.cells[0] ? row.cells[0].textContent.trim() : input.id;
    const maxMarks = input.max !== "" ? input.max : (row && row.cells[1] ? row.cells[1].textContent.trim() : "");
    return { qName, maxMarks };
  }

  function highlightActiveRow(shouldFocus) {
    const tbody = document.getElementById("coTableBody");
    if (!tbody) return;
    tbody.querySelectorAll("tr").forEach((tr) => tr.classList.remove("voice-active-row"));

    const inputs = getEditableInputs();
    if (inputs.length === 0) return;

    if (activeIndex < 0) activeIndex = 0;
    if (activeIndex >= inputs.length) activeIndex = inputs.length - 1;

    const currentInput = inputs[activeIndex];
    const row = currentInput.closest("tr");
    if (row) {
      row.classList.add("voice-active-row");
      if (shouldFocus) {
        row.scrollIntoView({ block: "nearest", behavior: "auto" });
      }
    }
    if (shouldFocus) {
      currentInput.focus();
    }
  }

  function setStatus(text, tone) {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.className = "voice-status-text" + (tone ? " " + tone : "");
  }

  function setHeard(text) {
    if (!heardEl) return;
    heardEl.textContent = text;
  }

  function promptForCurrentRow(prefix) {
    const inputs = getEditableInputs();
    if (inputs.length === 0) {
      setStatus("No editable question rows available.", "warn");
      return;
    }
    if (activeIndex >= inputs.length) {
      if (typeof window.submitStudentData === "function") {
        setStatus("All rows filled! Say 'submit' to save or 'stop' to finish.", "success");
      } else {
        setStatus("All rows filled! Stopped voice entry.", "success");
        stopListening(true);
      }
      return;
    }
    const input = inputs[activeIndex];
    const { qName, maxMarks } = getRowLabel(input);
    highlightActiveRow(true);
    const maxInfo = maxMarks ? ` (Max: ${maxMarks})` : "";
    setStatus(`${prefix ? prefix + " → " : ""}Listening for ${qName}${maxInfo}...`, prefix ? "success" : "");
  }

  function cleanToken(tok) {
    return tok.replace(/^[^a-z0-9.]+|[^a-z0-9.]+$/gi, "").replace(/\.+$/, "");
  }

  function parseDecimalSuffix(tok) {
    if (/^\d+$/.test(tok)) return tok;
    if (Object.prototype.hasOwnProperty.call(NUMBER_WORDS, tok) && NUMBER_WORDS[tok] < 10) {
      return String(NUMBER_WORDS[tok]);
    }
    return null;
  }

  function parseActions(text) {
    let cleaned = text.toLowerCase().replace(/,/g, " ").replace(/-/g, " ").trim();
    // Normalize spoken decimal words and halves
    cleaned = cleaned.replace(/\b(and\s+(?:a\s+)?half)\b/g, " __HALF_SUFFIX__ ");
    cleaned = cleaned.replace(/\bhalf\b/g, "0.5");
    cleaned = cleaned.replace(/\b(?:point|dot|decimal)\b/g, " . ");
    // Separate embedded ".5" after a word or keep "2.5" intact
    cleaned = cleaned.replace(/([a-z])\.(\d+)/g, "$1 . $2");
    cleaned = cleaned.replace(/(\d+)\.([a-z]+)/g, "$1 . $2");

    const rawTokens = cleaned.split(/\s+/);
    const tokens = rawTokens
      .map((t) => (t === "." || t === "__HALF_SUFFIX__" ? t : cleanToken(t)))
      .filter(Boolean);
    const actions = [];
    let i = 0;

    while (i < tokens.length) {
      const tok = tokens[i];

      if (tok === "stop" || tok === "finish" || tok === "pause" || tok === "cancel") {
        actions.push({ type: "cmd", cmd: "stop" });
        i++;
        continue;
      }
      if (tok === "skip" || tok === "next") {
        actions.push({ type: "cmd", cmd: "skip" });
        i++;
        continue;
      }
      if (tok === "back" || tok === "previous" || tok === "prev") {
        actions.push({ type: "cmd", cmd: "back" });
        i++;
        continue;
      }
      if (tok === "clear" || tok === "erase" || tok === "delete") {
        actions.push({ type: "cmd", cmd: "clear" });
        i++;
        continue;
      }
      if (tok === "submit" || tok === "save") {
        actions.push({ type: "cmd", cmd: "submit" });
        i++;
        continue;
      }

      if (tok === "__HALF_SUFFIX__") {
        if (actions.length > 0 && actions[actions.length - 1].type === "num") {
          actions[actions.length - 1].value += 0.5;
        } else {
          actions.push({ type: "num", value: 0.5 });
        }
        i++;
        continue;
      }

      // Standalone ".5" or "point five" -> 0.5
      if (tok === ".") {
        if (i + 1 < tokens.length) {
          const decDigits = parseDecimalSuffix(tokens[i + 1]);
          if (decDigits !== null) {
            actions.push({ type: "num", value: Number(`0.${decDigits}`) });
            i += 2;
            continue;
          }
        }
        i++;
        continue;
      }

      if (/^\.\d+$/.test(tok)) {
        actions.push({ type: "num", value: Number("0" + tok) });
        i++;
        continue;
      }

      if (/^\d+(\.\d+)?$/.test(tok)) {
        let valStr = tok;
        // Handle "2 . 5" or "2 . five" when separated by spaces around "point"
        if (!valStr.includes(".") && i + 2 < tokens.length && tokens[i + 1] === ".") {
          const decDigits = parseDecimalSuffix(tokens[i + 2]);
          if (decDigits !== null) {
            actions.push({ type: "num", value: Number(`${valStr}.${decDigits}`) });
            i += 3;
            continue;
          }
        }
        actions.push({ type: "num", value: Number(valStr) });
        i++;
        continue;
      }

      if (Object.prototype.hasOwnProperty.call(NUMBER_WORDS, tok)) {
        let val = NUMBER_WORDS[tok];
        if (
          val >= 20 &&
          i + 1 < tokens.length &&
          Object.prototype.hasOwnProperty.call(NUMBER_WORDS, tokens[i + 1]) &&
          NUMBER_WORDS[tokens[i + 1]] < 10
        ) {
          val += NUMBER_WORDS[tokens[i + 1]];
          i += 2;
        } else {
          i++;
        }

        if (i + 1 < tokens.length && tokens[i] === ".") {
          const decDigits = parseDecimalSuffix(tokens[i + 1]);
          if (decDigits !== null) {
            val = Number(`${val}.${decDigits}`);
            i += 2;
          }
        }

        actions.push({ type: "num", value: val });
        continue;
      }

      i++;
    }

    const trailing = tokens[tokens.length - 1] || "";
    const mightContinue =
      trailing === "." ||
      trailing === "and" ||
      trailing === "a" ||
      (Object.prototype.hasOwnProperty.call(NUMBER_WORDS, trailing) && NUMBER_WORDS[trailing] >= 20);

    return { actions, mightContinue };
  }

  function applyMarkToCurrentRow(value) {
    const inputs = getEditableInputs();
    if (inputs.length === 0) return false;
    if (activeIndex >= inputs.length) activeIndex = inputs.length - 1;

    const input = inputs[activeIndex];
    input.step = "any";
    const { qName, maxMarks } = getRowLabel(input);
    const maxNum = maxMarks !== "" ? Number(maxMarks) : Infinity;

    if (value < 0) {
      setStatus(`Negative marks (${value}) not allowed for ${qName}. Repeat please.`, "warn");
      return false;
    }

    if (!Number.isNaN(maxNum) && value > maxNum) {
      setStatus(`${value} exceeds max marks (${maxNum}) for ${qName}. Repeat please.`, "warn");
      return false;
    }

    if (input.id === "Q13_marks" && value > 0) {
      const q12Input = document.getElementById("Q12_marks");
      if (q12Input && Number(q12Input.value) > 0) {
        setStatus("Q12 already has marks — say '0' or 'skip' for Q13.", "warn");
        return false;
      }
    }
    if (input.id === "Q12_marks" && value > 0) {
      const q13Input = document.getElementById("Q13_marks");
      if (q13Input && Number(q13Input.value) > 0) {
        setStatus("Q13 already has marks — say '0' or 'skip' for Q12.", "warn");
        return false;
      }
    }

    input.value = String(value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));

    const row = input.closest("tr");
    if (row) {
      row.classList.remove("voice-active-row");
      row.classList.add("voice-saved-flash");
      setTimeout(() => row.classList.remove("voice-saved-flash"), 400);
    }

    activeIndex++;
    if (activeIndex < inputs.length) {
      promptForCurrentRow(`Added ${value} to ${qName}`);
    } else if (typeof window.submitStudentData === "function") {
      setStatus(`Added ${value} to ${qName}. All rows filled! Say 'submit' or click Add Marks.`, "success");
    } else {
      setStatus(`Added ${value} to ${qName}. All rows filled!`, "success");
      stopListening(true);
    }
    return true;
  }

  function executeAction(action) {
    if (action.type === "cmd") {
      if (action.cmd === "stop") {
        stopListening(false);
        setStatus("Voice entry stopped.", "");
        return false;
      }
      if (action.cmd === "skip") {
        const inputs = getEditableInputs();
        if (activeIndex < inputs.length - 1) {
          activeIndex++;
          promptForCurrentRow("Skipped");
        } else {
          setStatus("Already at the last row.", "warn");
        }
        return true;
      }
      if (action.cmd === "back") {
        if (activeIndex > 0) {
          activeIndex--;
          promptForCurrentRow("Moved back");
        } else {
          setStatus("Already at the first row.", "warn");
        }
        return true;
      }
      if (action.cmd === "clear") {
        const inputs = getEditableInputs();
        if (inputs[activeIndex]) {
          inputs[activeIndex].value = "";
          inputs[activeIndex].dispatchEvent(new Event("input", { bubbles: true }));
          promptForCurrentRow("Cleared");
        }
        return true;
      }
      if (action.cmd === "submit" && typeof window.submitStudentData === "function") {
        const saved = window.submitStudentData();
        if (saved !== false) {
          activeIndex = 0;
          promptForCurrentRow("Student saved");
        }
        return true;
      }
      return true;
    }

    return applyMarkToCurrentRow(action.value);
  }

  function consumeNewActions(resultIdx, transcript, isFinal) {
    const trimmed = transcript.trim();
    if (!trimmed) return;
    setHeard(isFinal ? `Heard: "${trimmed}"` : `Hearing: "${trimmed}"...`);

    const { actions, mightContinue } = parseActions(trimmed);
    const alreadyConsumed = consumedCounts[resultIdx] || 0;

    if (actions.length <= alreadyConsumed) {
      if (isFinal && actions.length === 0) {
        setStatus(`Heard "${trimmed}" — say a mark, 'zero', or 'skip'.`, "warn");
      }
      return;
    }

    // On interim updates, hold back only the very last trailing number/fragment so
    // "two point five" or "one and a half" never commits "2" or "1" prematurely before ".5" arrives.
    const limit = isFinal
      ? actions.length
      : (mightContinue ? Math.max(alreadyConsumed, actions.length - 1) : actions.length);

    for (let k = alreadyConsumed; k < limit; k++) {
      consumedCounts[resultIdx] = k + 1;
      const keepGoing = executeAction(actions[k]);
      if (!keepGoing || !isListening) break;
    }
  }

  function clearInterimTimer() {
    if (interimTimer) {
      clearTimeout(interimTimer);
      interimTimer = null;
    }
  }

  function createAndStartRecognition() {
    fatalError = false;
    consumedCounts = {};
    clearInterimTimer();

    recognition = new SpeechRecognition();
    if (recognitionLang) {
      recognition.lang = recognitionLang;
    }
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = function () {
      isListening = true;
      updateButtonState();
      promptForCurrentRow();
    };

    recognition.onresult = function (event) {
      networkRetries = 0;
      clearInterimTimer();
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const transcript = result[0] ? result[0].transcript : "";

        if (result.isFinal) {
          consumeNewActions(i, transcript, true);
        } else if (transcript.trim()) {
          setHeard(`Hearing: "${transcript.trim()}"...`);
          const { actions } = parseActions(transcript);
          const alreadyConsumed = consumedCounts[i] || 0;

          // If multiple tokens already arrived (e.g. "2.5 3"), commit earlier completed ones immediately
          if (actions.length - alreadyConsumed > 1) {
            for (let k = alreadyConsumed; k < actions.length - 1; k++) {
              consumedCounts[i] = k + 1;
              const keepGoing = executeAction(actions[k]);
              if (!keepGoing || !isListening) break;
            }
          }

          // Wait briefly on the trailing interim token so "two" + "point five" stays intact as 2.5
          if (actions.length > (consumedCounts[i] || 0)) {
            const idx = i;
            const snapshot = transcript;
            interimTimer = setTimeout(function () {
              if (!isListening) return;
              // Force-consume up to actions.length after pause
              consumeNewActions(idx, snapshot, true);
            }, 600);
          }
        }
      }
    };

    recognition.onerror = function (event) {
      clearInterimTimer();
      if (event.error === "no-speech") {
        return;
      }
      if (event.error === "language-not-supported" && recognitionLang !== "") {
        recognitionLang = "";
        return;
      }
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        fatalError = true;
        isListening = false;
        updateButtonState();
        setStatus("Mic permission blocked. Allow Microphone in your browser address bar.", "error");
        return;
      }
      if (event.error === "audio-capture") {
        fatalError = true;
        isListening = false;
        updateButtonState();
        setStatus("No microphone detected. Check your Windows mic connection.", "error");
        return;
      }
      if (event.error === "network") {
        networkRetries++;
        if (networkRetries <= MAX_NETWORK_RETRIES) {
          setStatus(`Reconnecting speech service (${networkRetries}/${MAX_NETWORK_RETRIES})...`, "warn");
          return;
        }
        fatalError = true;
        isListening = false;
        updateButtonState();
        setStatus("Speech service blocked ('network'). Use Google Chrome or Microsoft Edge (Brave/ad-blockers block Web Speech).", "error");
        return;
      }
      if (event.error !== "aborted") {
        setStatus(`Mic notice: ${event.error}`, "warn");
      }
    };

    recognition.onend = function () {
      clearInterimTimer();
      if (isListening && !fatalError) {
        const retryDelay = networkRetries > 0 ? 450 : 40;
        setTimeout(function () {
          if (!isListening || fatalError) return;
          try {
            createAndStartRecognition();
          } catch (e) {
            isListening = false;
            updateButtonState();
          }
        }, retryDelay);
      } else {
        updateButtonState();
      }
    };

    try {
      recognition.start();
    } catch (e) {
      isListening = false;
      updateButtonState();
      setStatus("Could not start microphone: " + e.message, "error");
    }
  }

  function startListening() {
    if (!SpeechRecognition) {
      setStatus("Voice recognition is not supported in this browser. Open in Chrome or Edge.", "error");
      return;
    }

    const inputs = getEditableInputs();
    if (inputs.length === 0) {
      setStatus("No editable marks rows found yet (map COs on Page 1 first, or check status P).", "warn");
      return;
    }

    if (activeIndex < 0 || activeIndex >= inputs.length) {
      const firstEmpty = inputs.findIndex((inp) => inp.value === "");
      activeIndex = firstEmpty >= 0 ? firstEmpty : 0;
    }

    networkRetries = 0;
    createAndStartRecognition();
  }

  function stopListening(keepStatus) {
    isListening = false;
    clearInterimTimer();
    if (recognition) {
      try {
        recognition.stop();
      } catch (e) {}
    }
    updateButtonState();
    if (!keepStatus) {
      setStatus("Voice entry paused. Click Voice Marks to resume.", "");
    }
  }

  function updateButtonState() {
    if (!toggleBtn) return;
    if (isListening) {
      toggleBtn.classList.add("listening");
      toggleBtn.innerHTML = "⏹ Stop Voice";
    } else {
      toggleBtn.classList.remove("listening");
      toggleBtn.innerHTML = "🎤 Voice Marks";
    }
  }

  function createVoiceBar() {
    const tbody = document.getElementById("coTableBody");
    if (!tbody || document.getElementById("voiceMarksBar")) return;

    const table = tbody.closest("table");
    if (!table) return;

    injectStyles();

    const bar = document.createElement("div");
    bar.id = "voiceMarksBar";
    bar.className = "voice-marks-bar";

    const controls = document.createElement("div");
    controls.className = "voice-marks-controls";

    toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "voice-btn voice-btn-mic";
    toggleBtn.innerHTML = "🎤 Voice Marks";
    toggleBtn.onclick = function () {
      if (isListening) {
        stopListening(false);
      } else {
        startListening();
      }
    };

    backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "voice-btn voice-btn-nav";
    backBtn.innerHTML = "⏮ Back";
    backBtn.title = "Go to previous row";
    backBtn.onclick = function () {
      if (activeIndex > 0) {
        activeIndex--;
        promptForCurrentRow("Moved back");
      }
    };

    skipBtn = document.createElement("button");
    skipBtn.type = "button";
    skipBtn.className = "voice-btn voice-btn-nav";
    skipBtn.innerHTML = "⏭ Next";
    skipBtn.title = "Jump to next row";
    skipBtn.onclick = function () {
      const inputs = getEditableInputs();
      if (activeIndex < inputs.length - 1) {
        activeIndex++;
        promptForCurrentRow("Moved next");
      }
    };

    controls.appendChild(toggleBtn);
    controls.appendChild(backBtn);
    controls.appendChild(skipBtn);

    const info = document.createElement("div");
    info.className = "voice-marks-info";

    statusEl = document.createElement("div");
    statusEl.className = "voice-status-text";
    statusEl.textContent = SpeechRecognition
      ? "Click Voice Marks to dictate marks row by row (supports 0.5, 1.5, 2.5, etc.)."
      : "Voice input requires Google Chrome or Microsoft Edge.";

    heardEl = document.createElement("div");
    heardEl.className = "voice-heard-text";
    heardEl.textContent = "Commands: numbers (e.g. '2.5', 'zero point five', 'half'), 'skip', 'back', 'clear', 'stop'.";

    info.appendChild(statusEl);
    info.appendChild(heardEl);

    bar.appendChild(controls);
    bar.appendChild(info);

    const wrapper = table.parentElement && table.parentElement.style.overflowX === "auto"
      ? table.parentElement
      : table;
    wrapper.parentNode.insertBefore(bar, wrapper);

    tbody.addEventListener("focusin", function (e) {
      if (e.target && e.target.matches('input[type="number"]')) {
        const inputs = getEditableInputs();
        const idx = inputs.indexOf(e.target);
        if (idx >= 0) {
          activeIndex = idx;
          highlightActiveRow(false);
          if (isListening) {
            const { qName, maxMarks } = getRowLabel(e.target);
            setStatus(`Listening for ${qName}${maxMarks ? ` (Max: ${maxMarks})` : ""}...`, "");
          }
        }
      }
    });

    const observer = new MutationObserver(function () {
      const inputs = getEditableInputs();
      if (activeIndex >= inputs.length) activeIndex = 0;
      if (isListening) {
        highlightActiveRow(true);
      }
    });
    observer.observe(tbody, { childList: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", createVoiceBar);
  } else {
    createVoiceBar();
  }
})();
