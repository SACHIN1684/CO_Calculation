(function () {
  let activeIndex = 0;
  let halfToggleActive = false;

  let statusEl = null;
  let hintEl = null;
  let summaryRowEl = null;
  let skipBtn = null;
  let backBtn = null;
  let clearBtn = null;
  let resetBtn = null;
  let quickPadEl = null;
  let submitQuickBtn = null;

  function injectStyles() {
    if (document.getElementById("quick-marks-styles")) return;
    const style = document.createElement("style");
    style.id = "quick-marks-styles";
    style.textContent = `
      .quick-marks-bar {
        display: flex;
        flex-direction: column;
        gap: 10px;
        background: #f8fafc;
        border: 1px solid #cbd5e1;
        border-left: 5px solid #c01520;
        border-radius: 12px;
        padding: 14px 16px;
        margin: 14px 0 10px;
        text-align: left;
        color: #1e293b;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
      }
      .quick-top-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .quick-marks-controls {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }
      .quick-marks-bar button.quick-ctrl-btn {
        margin: 0 !important;
        padding: 8px 13px !important;
        font-size: 13.5px !important;
        font-weight: 600 !important;
        border-radius: 8px !important;
        border: none !important;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        transition: all 0.15s ease;
        transform: none !important;
      }
      .quick-btn-nav {
        background: #e2e8f0 !important;
        color: #1e293b !important;
      }
      .quick-btn-nav:hover {
        background: #cbd5e1 !important;
      }
      .quick-btn-reset {
        background: #fee2e2 !important;
        color: #b91c1c !important;
      }
      .quick-btn-reset:hover {
        background: #fecaca !important;
      }
      .quick-btn-submit {
        background: #16a34a !important;
        color: #ffffff !important;
      }
      .quick-btn-submit:hover {
        background: #15803d !important;
      }
      .quick-marks-info {
        display: flex;
        flex-direction: column;
        gap: 2px;
        flex: 1;
        min-width: 220px;
      }
      .quick-status-text {
        font-size: 14.5px;
        font-weight: 700;
        color: #0f172a;
      }
      .quick-status-text.warn {
        color: #b45309;
      }
      .quick-status-text.success {
        color: #15803d;
      }
      .quick-hint-text {
        font-size: 12px;
        color: #475569;
      }
      .quick-pad-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 7px;
        padding-top: 8px;
        border-top: 1px dashed #cbd5e1;
      }
      .quick-pad-label {
        font-size: 12.5px;
        font-weight: 700;
        color: #475569;
        margin-right: 4px;
      }
      .quick-marks-bar button.quick-num-btn {
        margin: 0 !important;
        min-width: 44px;
        padding: 8px 11px !important;
        font-size: 14px !important;
        font-weight: 700 !important;
        border-radius: 8px !important;
        border: 1.5px solid #cbd5e1 !important;
        background: #ffffff !important;
        color: #0f172a !important;
        cursor: pointer;
        transition: all 0.12s ease;
        transform: none !important;
      }
      .quick-marks-bar button.quick-num-btn:hover {
        background: #c01520 !important;
        color: #ffffff !important;
        border-color: #c01520 !important;
      }
      .quick-marks-bar button.quick-num-btn:active {
        transform: scale(0.95) !important;
      }
      .quick-marks-bar button.quick-num-btn.is-half {
        background: #fff1f2 !important;
        border-color: #fda4af !important;
        color: #9f1239 !important;
        font-weight: 600 !important;
      }
      .quick-marks-bar button.quick-num-btn.is-half:hover {
        background: #c01520 !important;
        color: #ffffff !important;
        border-color: #c01520 !important;
      }
      .quick-marks-bar button.quick-num-btn.is-selected {
        background: #16a34a !important;
        color: #ffffff !important;
        border-color: #16a34a !important;
      }
      .quick-marks-bar button.quick-half-toggle {
        margin: 0 !important;
        padding: 8px 12px !important;
        font-size: 13px !important;
        font-weight: 700 !important;
        border-radius: 8px !important;
        border: 1.5px solid #f59e0b !important;
        background: #fef3c7 !important;
        color: #92400e !important;
        cursor: pointer;
        transform: none !important;
      }
      .quick-marks-bar button.quick-half-toggle.active {
        background: #f59e0b !important;
        color: #ffffff !important;
      }
      .quick-summary-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        padding-top: 8px;
        border-top: 1px dashed #cbd5e1;
      }
      .quick-summary-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 5px 10px;
        border-radius: 999px;
        font-size: 12.5px;
        font-weight: 600;
        background: #ffffff;
        border: 1px solid #cbd5e1;
        color: #1e293b;
      }
      .quick-summary-pill.is-total {
        background: #0f172a;
        border-color: #0f172a;
        color: #ffffff;
        font-weight: 700;
      }
      .quick-summary-pill .co-name {
        color: #c01520;
        font-weight: 700;
      }
      .quick-summary-pill .co-pct {
        color: #64748b;
        font-size: 11.5px;
      }
      tr.quick-active-row {
        background-color: #fef3c7 !important;
        outline: 2px solid #f59e0b;
      }
      tr.quick-active-row td {
        background-color: #fef3c7 !important;
      }
      tr.quick-saved-flash td {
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

  function formatMark(val) {
    if (typeof val !== "number" || Number.isNaN(val)) return String(val);
    return Number.isInteger(val) ? String(val) : String(Number(val.toFixed(2)));
  }

  function updateSummaryRow() {
    if (!summaryRowEl) return;
    const tbody = document.getElementById("coTableBody");
    if (!tbody) {
      summaryRowEl.style.display = "none";
      return;
    }

    const rows = Array.from(tbody.querySelectorAll("tr"));
    if (rows.length === 0) {
      summaryRowEl.style.display = "none";
      summaryRowEl.innerHTML = "";
      return;
    }

    const coStats = {};
    let computedObtained = 0;
    let computedMax = 0;
    let specialStatus = null;

    rows.forEach((row) => {
      if (row.cells.length < 4) return;
      const maxMarks = Number(row.cells[1].textContent.trim()) || 0;
      const co = row.cells[2].textContent.trim();
      const input = row.cells[3].querySelector("input");

      let obtained = 0;
      if (input) {
        const rawVal = String(input.value || "").trim().toUpperCase();
        if (input.type !== "number" && (rawVal === "A" || rawVal === "I")) {
          specialStatus = rawVal;
        } else {
          obtained = Number(input.value) || 0;
        }
      }

      computedMax += maxMarks;
      computedObtained += obtained;

      if (co && /^CO\d+$/i.test(co)) {
        const key = co.toUpperCase();
        if (!coStats[key]) {
          coStats[key] = { obtained: 0, max: 0 };
        }
        coStats[key].max += maxMarks;
        coStats[key].obtained += obtained;
      }
    });

    const pageTotalEl =
      document.getElementById("totalQMarks") ||
      document.getElementById("totalQMarksDisplay") ||
      document.getElementById("totalMarksDisplay");
    const totalText = pageTotalEl && pageTotalEl.textContent.trim()
      ? pageTotalEl.textContent.trim()
      : `${specialStatus || formatMark(computedObtained)}/${formatMark(computedMax)}`;

    summaryRowEl.style.display = "flex";
    summaryRowEl.innerHTML = "";

    const totalPill = document.createElement("span");
    totalPill.className = "quick-summary-pill is-total";
    totalPill.textContent = `Total: ${totalText}`;
    summaryRowEl.appendChild(totalPill);

    Object.keys(coStats)
      .sort()
      .forEach((co) => {
        const stat = coStats[co];
        if (stat.max <= 0 && stat.obtained <= 0) return;

        const pill = document.createElement("span");
        pill.className = "quick-summary-pill";

        if (specialStatus) {
          pill.innerHTML = `<span class="co-name">${co}:</span> <span>${specialStatus}/${formatMark(stat.max)}</span>`;
        } else {
          const pct = stat.max > 0 ? Math.round((stat.obtained / stat.max) * 100) : 0;
          pill.innerHTML = `<span class="co-name">${co}:</span> <span>${formatMark(stat.obtained)}/${formatMark(stat.max)}</span> <span class="co-pct">(${pct}%)</span>`;
        }
        summaryRowEl.appendChild(pill);
      });
  }

  function renderQuickPad() {
    if (!quickPadEl) return;
    quickPadEl.innerHTML = "";

    const inputs = getEditableInputs();
    if (inputs.length === 0) {
      quickPadEl.style.display = "none";
      updateSummaryRow();
      return;
    }

    quickPadEl.style.display = "flex";
    if (activeIndex < 0) activeIndex = 0;
    if (activeIndex >= inputs.length) activeIndex = inputs.length - 1;

    const currentInput = inputs[activeIndex];
    const { qName, maxMarks } = getRowLabel(currentInput);
    const maxNum = maxMarks !== "" && !Number.isNaN(Number(maxMarks)) ? Number(maxMarks) : 10;
    const currentVal = currentInput.value !== "" ? Number(currentInput.value) : null;

    const label = document.createElement("span");
    label.className = "quick-pad-label";
    label.textContent = `Tap mark for ${qName}:`;
    quickPadEl.appendChild(label);

    if (maxNum <= 10) {
      const stepsCount = Math.round(maxNum * 2);
      for (let s = 0; s <= stepsCount; s++) {
        const val = s / 2;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "quick-num-btn" + (s % 2 === 1 ? " is-half" : "");
        if (currentVal !== null && currentVal === val) {
          btn.classList.add("is-selected");
        }
        btn.textContent = String(val);
        btn.onclick = function () {
          applyMarkToCurrentRow(val);
        };
        quickPadEl.appendChild(btn);
      }
    } else {
      const halfBtn = document.createElement("button");
      halfBtn.type = "button";
      halfBtn.className = "quick-half-toggle" + (halfToggleActive ? " active" : "");
      halfBtn.textContent = halfToggleActive ? "+0.5 ON" : "+0.5";
      halfBtn.onclick = function () {
        halfToggleActive = !halfToggleActive;
        renderQuickPad();
      };
      quickPadEl.appendChild(halfBtn);

      const maxInt = Math.floor(maxNum);
      for (let v = 0; v <= maxInt; v++) {
        const val = halfToggleActive && v + 0.5 <= maxNum ? v + 0.5 : v;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "quick-num-btn" + (val % 1 !== 0 ? " is-half" : "");
        if (currentVal !== null && currentVal === val) {
          btn.classList.add("is-selected");
        }
        btn.textContent = String(val);
        btn.onclick = function () {
          halfToggleActive = false;
          applyMarkToCurrentRow(val);
        };
        quickPadEl.appendChild(btn);
      }
    }

    updateSummaryRow();
  }

  function highlightActiveRow() {
    const tbody = document.getElementById("coTableBody");
    if (!tbody) return;
    tbody.querySelectorAll("tr").forEach((tr) => tr.classList.remove("quick-active-row"));

    const inputs = getEditableInputs();
    if (inputs.length === 0) {
      renderQuickPad();
      return;
    }

    if (activeIndex < 0) activeIndex = 0;
    if (activeIndex >= inputs.length) activeIndex = inputs.length - 1;

    const currentInput = inputs[activeIndex];
    const row = currentInput.closest("tr");
    if (row) {
      row.classList.add("quick-active-row");
    }
    renderQuickPad();
  }

  function setStatus(text, tone) {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.className = "quick-status-text" + (tone ? " " + tone : "");
  }

  function promptForCurrentRow(prefix) {
    const inputs = getEditableInputs();
    if (inputs.length === 0) {
      setStatus("No editable question rows available yet.", "warn");
      renderQuickPad();
      return;
    }
    if (activeIndex >= inputs.length) activeIndex = inputs.length - 1;

    const input = inputs[activeIndex];
    const { qName, maxMarks } = getRowLabel(input);
    highlightActiveRow();
    const maxInfo = maxMarks ? ` (Max: ${maxMarks})` : "";
    setStatus(`${prefix ? prefix + " → " : ""}Ready for ${qName}${maxInfo}`, prefix ? "success" : "");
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
      setStatus(`Negative marks (${value}) not allowed for ${qName}.`, "warn");
      return false;
    }

    if (!Number.isNaN(maxNum) && value > maxNum) {
      setStatus(`${value} exceeds max marks (${maxNum}) for ${qName}.`, "warn");
      return false;
    }

    if (input.id === "Q13_marks" && value > 0) {
      const q12Input = document.getElementById("Q12_marks");
      if (q12Input && Number(q12Input.value) > 0) {
        setStatus("Q12 already has marks — tap '0' or 'Next' for Q13.", "warn");
        return false;
      }
    }
    if (input.id === "Q12_marks" && value > 0) {
      const q13Input = document.getElementById("Q13_marks");
      if (q13Input && Number(q13Input.value) > 0) {
        setStatus("Q13 already has marks — tap '0' or 'Next' for Q12.", "warn");
        return false;
      }
    }

    input.value = String(value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));

    const row = input.closest("tr");
    if (row) {
      row.classList.remove("quick-active-row");
      row.classList.add("quick-saved-flash");
      setTimeout(() => row.classList.remove("quick-saved-flash"), 400);
    }

    if (activeIndex < inputs.length - 1) {
      activeIndex++;
      promptForCurrentRow(`Added ${value} to ${qName}`);
    } else {
      activeIndex = inputs.length - 1;
      highlightActiveRow();
      if (typeof window.submitStudentData === "function") {
        setStatus(`Added ${value} to ${qName}. All rows filled! Tap Save Student.`, "success");
      } else {
        setStatus(`Added ${value} to ${qName}. All rows filled!`, "success");
      }
    }
    return true;
  }

  function resetAllMarksInBar() {
    halfToggleActive = false;
    if (typeof window.resetCOMarks === "function") {
      window.resetCOMarks();
    } else {
      const inputs = getEditableInputs();
      inputs.forEach((inp) => {
        inp.value = "";
      });
      if (inputs.length > 0) {
        inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
      } else if (typeof window.updateCOMarks === "function") {
        window.updateCOMarks();
      }
    }
    activeIndex = 0;
    promptForCurrentRow("Marks reset");
  }

  function syncWithTable() {
    const inputs = getEditableInputs();
    if (inputs.length === 0) {
      renderQuickPad();
      return;
    }
    if (activeIndex < 0 || activeIndex >= inputs.length) {
      activeIndex = 0;
    }
    promptForCurrentRow(null);
  }

  function createQuickMarksBar() {
    const tbody = document.getElementById("coTableBody");
    if (!tbody || document.getElementById("quickMarksBar")) return;

    const table = tbody.closest("table");
    if (!table) return;

    injectStyles();

    const bar = document.createElement("div");
    bar.id = "quickMarksBar";
    bar.className = "quick-marks-bar";

    const topRow = document.createElement("div");
    topRow.className = "quick-top-row";

    const info = document.createElement("div");
    info.className = "quick-marks-info";

    statusEl = document.createElement("div");
    statusEl.className = "quick-status-text";
    statusEl.textContent = "1-Tap Quick-Marks: tap a number below to fill & jump to next row.";

    hintEl = document.createElement("div");
    hintEl.className = "quick-hint-text";
    hintEl.textContent = "Click any row in the table or use Back / Next / Clear / Reset anytime.";

    info.appendChild(statusEl);
    info.appendChild(hintEl);

    const controls = document.createElement("div");
    controls.className = "quick-marks-controls";

    backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "quick-ctrl-btn quick-btn-nav";
    backBtn.innerHTML = "⏮ Back";
    backBtn.onclick = function () {
      if (activeIndex > 0) {
        activeIndex--;
        promptForCurrentRow("Moved back");
      }
    };

    skipBtn = document.createElement("button");
    skipBtn.type = "button";
    skipBtn.className = "quick-ctrl-btn quick-btn-nav";
    skipBtn.innerHTML = "⏭ Next";
    skipBtn.onclick = function () {
      const inputs = getEditableInputs();
      if (activeIndex < inputs.length - 1) {
        activeIndex++;
        promptForCurrentRow("Moved next");
      }
    };

    clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "quick-ctrl-btn quick-btn-nav";
    clearBtn.innerHTML = "✖ Clear";
    clearBtn.title = "Clear current row";
    clearBtn.onclick = function () {
      const inputs = getEditableInputs();
      if (inputs[activeIndex]) {
        inputs[activeIndex].value = "";
        inputs[activeIndex].dispatchEvent(new Event("input", { bubbles: true }));
        promptForCurrentRow("Cleared");
      }
    };

    resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "quick-ctrl-btn quick-btn-reset";
    resetBtn.innerHTML = "🔄 Reset";
    resetBtn.title = "Reset all entered marks";
    resetBtn.onclick = resetAllMarksInBar;

    controls.appendChild(backBtn);
    controls.appendChild(skipBtn);
    controls.appendChild(clearBtn);
    controls.appendChild(resetBtn);

    if (typeof window.submitStudentData === "function") {
      submitQuickBtn = document.createElement("button");
      submitQuickBtn.type = "button";
      submitQuickBtn.className = "quick-ctrl-btn quick-btn-submit";
      submitQuickBtn.innerHTML = "✔ Save Student";
      submitQuickBtn.onclick = function () {
        const saved = window.submitStudentData();
        if (saved !== false) {
          activeIndex = 0;
          setTimeout(syncWithTable, 50);
        }
      };
      controls.appendChild(submitQuickBtn);
    }

    topRow.appendChild(info);
    topRow.appendChild(controls);

    quickPadEl = document.createElement("div");
    quickPadEl.id = "quickMarksPad";
    quickPadEl.className = "quick-pad-row";

    summaryRowEl = document.createElement("div");
    summaryRowEl.id = "quickMarksSummary";
    summaryRowEl.className = "quick-summary-row";

    bar.appendChild(topRow);
    bar.appendChild(quickPadEl);
    bar.appendChild(summaryRowEl);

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
          promptForCurrentRow(null);
        }
      }
    });

    // Keep live Total & CO breakdown updated when typing manually too
    tbody.addEventListener("input", function () {
      setTimeout(updateSummaryRow, 0);
    });

    document.addEventListener("click", function (e) {
      if (e.target && e.target.tagName === "BUTTON") {
        const onclickAttr = e.target.getAttribute("onclick") || "";
        if (onclickAttr.includes("resetCOMarks") || onclickAttr.includes("submitStudentData")) {
          setTimeout(function () {
            const inputs = getEditableInputs();
            if (inputs.length > 0 && inputs.every((inp) => inp.value === "")) {
              activeIndex = 0;
              syncWithTable();
            } else {
              updateSummaryRow();
            }
          }, 50);
        }
      }
    });

    const observer = new MutationObserver(function () {
      syncWithTable();
    });
    observer.observe(tbody, { childList: true });

    window.addEventListener("load", function () {
      setTimeout(syncWithTable, 30);
    });
    syncWithTable();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", createQuickMarksBar);
  } else {
    createQuickMarksBar();
  }
})();
