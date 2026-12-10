(function () {
  let activeIndex = 0;
  let halfToggleActive = false;

  let barEl = null;
  let scrollBoxEl = null;
  let statusEl = null;
  let hintEl = null;
  let modalEl = null;
  let summaryBtn = null;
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
        background: #ffffff;
        border: 2px solid #cbd5e1;
        border-left: 6px solid #c01520;
        border-radius: 14px;
        padding: 14px 16px;
        margin: 12px 0 10px;
        text-align: left;
        color: #1e293b;
        box-shadow: 0 6px 18px rgba(15, 23, 42, 0.08);
      }
      .quick-top-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .quick-marks-controls {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
      }
      .quick-marks-bar button.quick-ctrl-btn {
        margin: 0 !important;
        padding: 9px 13px !important;
        font-size: 14px !important;
        font-weight: 700 !important;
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
      .quick-btn-view {
        background: #e0e7ff !important;
        color: #3730a3 !important;
      }
      .quick-btn-view:hover {
        background: #c7d2fe !important;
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
        font-size: 17px;
        font-weight: 800;
        color: #0f172a;
      }
      .quick-status-text.warn {
        color: #b45309;
      }
      .quick-status-text.success {
        color: #15803d;
      }
      .quick-hint-text {
        font-size: 12.5px;
        color: #475569;
      }
      .quick-pad-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
        padding: 12px 2px 4px;
        border-top: 1.5px dashed #cbd5e1;
      }
      .quick-pad-label {
        font-size: 15px;
        font-weight: 800;
        color: #0f172a;
        width: 100%;
        margin-bottom: 2px;
      }
      .quick-marks-bar button.quick-num-btn {
        margin: 0 !important;
        min-width: 58px;
        padding: 12px 16px !important;
        font-size: 18px !important;
        font-weight: 800 !important;
        border-radius: 11px !important;
        border: 2px solid #cbd5e1 !important;
        background: #ffffff !important;
        color: #0f172a !important;
        cursor: pointer;
        transition: all 0.12s ease;
        transform: none !important;
        box-shadow: 0 2px 6px rgba(15, 23, 42, 0.07);
      }
      .quick-marks-bar button.quick-num-btn:hover {
        background: #c01520 !important;
        color: #ffffff !important;
        border-color: #c01520 !important;
        transform: translateY(-1px) !important;
      }
      .quick-marks-bar button.quick-num-btn:active {
        transform: scale(0.95) !important;
      }
      .quick-marks-bar button.quick-num-btn.is-half {
        background: #fff1f2 !important;
        border-color: #fda4af !important;
        color: #be123c !important;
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
        padding: 12px 16px !important;
        font-size: 16px !important;
        font-weight: 800 !important;
        border-radius: 11px !important;
        border: 2px solid #f59e0b !important;
        background: #fef3c7 !important;
        color: #92400e !important;
        cursor: pointer;
        transform: none !important;
      }
      .quick-marks-bar button.quick-half-toggle.active {
        background: #f59e0b !important;
        color: #ffffff !important;
      }

      /* Self-contained scrollable table box for clean PC & Mobile row-wise scrolling */
      .quick-table-scroll {
        max-height: 310px;
        overflow-y: auto;
        overflow-x: auto;
        border: 1px solid #cbd5e1;
        border-radius: 10px;
        margin-top: 8px;
        background: #ffffff;
        scroll-behavior: smooth;
      }
      .quick-table-scroll table {
        margin-top: 0 !important;
      }
      .quick-table-scroll th {
        position: sticky;
        top: 0;
        z-index: 5;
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
      @media (max-width: 600px) {
        .quick-marks-bar {
          padding: 12px 12px;
          gap: 10px;
          margin: 8px 0 8px;
        }
        .quick-status-text {
          font-size: 15px;
        }
        .quick-hint-text {
          display: none;
        }
        .quick-marks-bar button.quick-ctrl-btn {
          padding: 7px 10px !important;
          font-size: 12.5px !important;
        }
        .quick-pad-row {
          gap: 8px;
          padding: 10px 0 2px;
        }
        .quick-pad-label {
          font-size: 14px;
          width: 100%;
          margin-bottom: 2px;
        }
        .quick-marks-bar button.quick-num-btn {
          flex: 1 0 50px;
          max-width: 74px;
          min-width: 48px;
          padding: 11px 10px !important;
          font-size: 17px !important;
        }
        .quick-table-scroll {
          max-height: 250px;
        }
        .big-eval-total-score {
          font-size: 30px !important;
        }
        .big-eval-co-grid {
          grid-template-columns: repeat(2, 1fr) !important;
          gap: 8px !important;
        }
        .big-eval-co-score {
          font-size: 19px !important;
        }
      }

      /* Big Creative Evaluation Summary Modal */
      .big-eval-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.72);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        z-index: 9999;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 14px;
      }
      .big-eval-backdrop.open {
        display: flex;
      }
      .big-eval-card {
        width: 100%;
        max-width: 660px;
        max-height: 92vh;
        overflow-y: auto;
        background: #ffffff;
        border-radius: 22px;
        box-shadow: 0 28px 65px rgba(15, 23, 42, 0.45);
        overflow-x: hidden;
        animation: bigEvalPop 0.24s cubic-bezier(0.22, 1, 0.36, 1);
        text-align: center;
        color: #0f172a;
      }
      @keyframes bigEvalPop {
        0% { opacity: 0; transform: scale(0.92) translateY(12px); }
        100% { opacity: 1; transform: scale(1) translateY(0); }
      }
      .big-eval-header {
        background: linear-gradient(135deg, #991b1b 0%, #c01520 45%, #3730a3 100%);
        color: #ffffff;
        padding: 18px 20px;
        position: relative;
      }
      .big-eval-header h2 {
        margin: 0;
        font-size: 22px;
        font-weight: 800;
        letter-spacing: 0.3px;
      }
      .big-eval-header p {
        margin: 4px 0 0;
        font-size: 13.5px;
        color: rgba(255, 255, 255, 0.88);
      }
      .big-eval-close-x {
        position: absolute;
        top: 12px;
        right: 14px;
        margin: 0 !important;
        padding: 4px 10px !important;
        font-size: 20px !important;
        line-height: 1;
        background: rgba(255, 255, 255, 0.2) !important;
        color: #ffffff !important;
        border: none !important;
        border-radius: 8px !important;
        cursor: pointer;
        transform: none !important;
      }
      .big-eval-body {
        padding: 18px 20px 20px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .big-eval-total-box {
        background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
        border-radius: 16px;
        padding: 16px 20px;
        color: #ffffff;
        box-shadow: 0 10px 24px rgba(15, 23, 42, 0.22);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
      }
      .big-eval-total-label {
        font-size: 12.5px;
        font-weight: 700;
        letter-spacing: 1.4px;
        text-transform: uppercase;
        color: #93c5fd;
      }
      .big-eval-total-score {
        font-size: 40px;
        font-weight: 900;
        color: #fde047;
        line-height: 1.1;
      }
      .big-eval-total-pct {
        font-size: 14px;
        font-weight: 700;
        background: rgba(255, 255, 255, 0.14);
        padding: 3px 12px;
        border-radius: 999px;
        color: #f8fafc;
        margin-top: 2px;
      }
      .big-eval-co-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 12px;
      }
      .big-eval-co-card {
        border-radius: 14px;
        padding: 12px 12px 10px;
        border: 2px solid #cbd5e1;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        box-shadow: 0 4px 10px rgba(15, 23, 42, 0.05);
      }
      .big-eval-co-badge {
        color: #ffffff;
        font-size: 13px;
        font-weight: 800;
        padding: 3px 12px;
        border-radius: 999px;
        letter-spacing: 0.6px;
      }
      .big-eval-co-score {
        font-size: 24px;
        font-weight: 900;
        line-height: 1.15;
      }
      .big-eval-co-bar {
        width: 100%;
        height: 8px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.1);
        overflow: hidden;
      }
      .big-eval-co-fill {
        height: 100%;
        border-radius: 999px;
        transition: width 0.35s ease;
      }
      .big-eval-co-pct {
        font-size: 13px;
        font-weight: 700;
        opacity: 0.85;
      }
      .big-eval-co-card.co-1 { background: #fef2f2; border-color: #f87171; color: #7f1d1d; }
      .big-eval-co-card.co-1 .big-eval-co-badge,
      .big-eval-co-card.co-1 .big-eval-co-fill { background: #dc2626; }
      .big-eval-co-card.co-2 { background: #eff6ff; border-color: #60a5fa; color: #1e3a8a; }
      .big-eval-co-card.co-2 .big-eval-co-badge,
      .big-eval-co-card.co-2 .big-eval-co-fill { background: #2563eb; }
      .big-eval-co-card.co-3 { background: #ecfdf5; border-color: #34d399; color: #064e3b; }
      .big-eval-co-card.co-3 .big-eval-co-badge,
      .big-eval-co-card.co-3 .big-eval-co-fill { background: #059669; }
      .big-eval-co-card.co-4 { background: #f5f3ff; border-color: #a78bfa; color: #4c1d95; }
      .big-eval-co-card.co-4 .big-eval-co-badge,
      .big-eval-co-card.co-4 .big-eval-co-fill { background: #7c3aed; }
      .big-eval-co-card.co-5 { background: #fffbeb; border-color: #fbbf24; color: #78350f; }
      .big-eval-co-card.co-5 .big-eval-co-badge,
      .big-eval-co-card.co-5 .big-eval-co-fill { background: #d97706; }
      .big-eval-actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 10px;
        padding-top: 4px;
      }
      .big-eval-actions button {
        margin: 0 !important;
        padding: 11px 18px !important;
        font-size: 15px !important;
        font-weight: 700 !important;
        border-radius: 10px !important;
        border: none !important;
        cursor: pointer;
        transform: none !important;
      }
      .big-eval-btn-edit {
        background: #e2e8f0 !important;
        color: #0f172a !important;
      }
      .big-eval-btn-reset {
        background: #c01520 !important;
        color: #ffffff !important;
      }
      .big-eval-btn-save {
        background: #16a34a !important;
        color: #ffffff !important;
      }
      .shatter-layer {
        position: fixed;
        inset: 0;
        z-index: 10020;
        pointer-events: none;
        overflow: hidden;
      }
      .shatter-shard {
        position: absolute;
        box-sizing: border-box;
        will-change: transform, opacity;
        filter: drop-shadow(0 6px 10px rgba(15, 23, 42, 0.35));
        transition: transform 0.85s cubic-bezier(0.22, 0.82, 0.32, 1), opacity 0.45s ease-in 0.42s;
      }
      .shatter-spark {
        position: absolute;
        border-radius: 50%;
        pointer-events: none;
        will-change: transform, opacity;
        transition: transform 0.72s cubic-bezier(0.18, 0.82, 0.3, 1), opacity 0.38s ease-in 0.34s;
      }
      .shatter-toast {
        position: fixed;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%) scale(0.75);
        background: linear-gradient(135deg, #0f172a 0%, #4f46e5 100%);
        color: #ffffff;
        font-family: 'Poppins', Arial, sans-serif;
        font-size: 16px;
        font-weight: 800;
        padding: 12px 22px;
        border-radius: 999px;
        box-shadow: 0 12px 32px rgba(15, 23, 42, 0.4);
        opacity: 0;
        transition: transform 0.28s cubic-bezier(0.22, 1.25, 0.36, 1), opacity 0.25s ease;
        z-index: 10025;
        white-space: nowrap;
      }
      .shatter-toast.show {
        opacity: 1;
        transform: translate(-50%, -50%) scale(1);
      }
      @keyframes bigEvalCrack {
        0% { transform: translate(0, 0) scale(1); }
        25% { transform: translate(-4px, 2px) rotate(-0.8deg) scale(1.015); }
        55% { transform: translate(4px, -2px) rotate(0.8deg) scale(1.02); }
        100% { transform: translate(0, 0) scale(0.97); }
      }
      .big-eval-card.cracking {
        animation: bigEvalCrack 0.16s ease-out forwards;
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
    const coName = row && row.cells[2] ? row.cells[2].textContent.trim() : "";
    return { qName, maxMarks, coName };
  }

  function formatMark(val) {
    if (typeof val !== "number" || Number.isNaN(val)) return String(val);
    return Number.isInteger(val) ? String(val) : String(Number(val.toFixed(2)));
  }

  function scrollActiveRowInsideBox(row) {
    if (!row || !scrollBoxEl) return;
    requestAnimationFrame(function () {
      const table = scrollBoxEl.querySelector("table");
      const headerCell = table ? table.querySelector("th") : null;
      const headerHeight = headerCell ? headerCell.offsetHeight : 0;
      const targetTop = Math.max(0, row.offsetTop - headerHeight);
      scrollBoxEl.scrollTo({
        top: targetTop,
        behavior: "smooth"
      });
    });
  }

  function getEvaluationData() {
    const tbody = document.getElementById("coTableBody");
    if (!tbody) return null;

    const rows = Array.from(tbody.querySelectorAll("tr"));
    if (rows.length === 0) return null;

    const coStats = {};
    let computedObtained = 0;
    let computedMax = 0;
    let specialStatus = null;
    let filledCount = 0;
    let editableCount = 0;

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
          if (!input.readOnly && !input.disabled) {
            editableCount++;
            if (input.value !== "") {
              filledCount++;
            }
          }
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

    const coList = Object.keys(coStats)
      .sort()
      .map((co) => {
        const stat = coStats[co];
        if (stat.max <= 0 && stat.obtained <= 0) return null;
        const coNumMatch = co.match(/\d+/);
        const coClass = coNumMatch ? `co-${((Number(coNumMatch[0]) - 1) % 5) + 1}` : "co-1";
        const pct = stat.max > 0 ? Math.round((stat.obtained / stat.max) * 100) : 0;
        return { co, obtained: stat.obtained, max: stat.max, pct, coClass };
      })
      .filter(Boolean);

    return {
      totalText,
      computedObtained,
      computedMax,
      specialStatus,
      coList,
      filledCount,
      editableCount
    };
  }

  function ensureModalExists() {
    if (modalEl) return modalEl;
    modalEl = document.createElement("div");
    modalEl.id = "quickSummaryModal";
    modalEl.className = "big-eval-backdrop";
    modalEl.onclick = function (e) {
      if (e.target === modalEl) {
        closeBigSummaryModal();
      }
    };
    document.body.appendChild(modalEl);
    return modalEl;
  }

  function closeBigSummaryModal() {
    if (modalEl) {
      modalEl.classList.remove("open");
      const card = modalEl.querySelector(".big-eval-card");
      if (card) {
        card.style.opacity = "";
        card.style.transform = "";
        card.classList.remove("cracking");
      }
    }
  }

  function shatterSummaryAndReset() {
    if (!modalEl) {
      resetAllMarksInBar();
      return;
    }
    const card = modalEl.querySelector(".big-eval-card");
    const resetBtnInModal = document.getElementById("bigEvalResetBtn");
    if (!card) {
      closeBigSummaryModal();
      resetAllMarksInBar();
      return;
    }
    if (resetBtnInModal) resetBtnInModal.disabled = true;

    const cardRect = card.getBoundingClientRect();
    const cardCx = cardRect.left + cardRect.width / 2;
    const cardCy = cardRect.top + cardRect.height / 2;

    // Collect colored sub-blocks inside the summary card so shards match each section's real colors
    const targets = [];
    const pushTarget = (el, fallbackBg, fallbackBorder) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      const cs = window.getComputedStyle(el);
      const validBgColor =
        cs.backgroundColor &&
        cs.backgroundColor !== "rgba(0, 0, 0, 0)" &&
        cs.backgroundColor !== "transparent"
          ? cs.backgroundColor
          : "";
      targets.push({
        rect: r,
        bg: cs.backgroundImage && cs.backgroundImage !== "none" ? cs.backgroundImage : (validBgColor || fallbackBg),
        border: cs.borderColor && cs.borderColor !== "rgba(0, 0, 0, 0)" && cs.borderColor !== "rgb(15, 23, 42)" ? cs.borderColor : fallbackBorder,
        cols: el.classList.contains("big-eval-co-card") ? 2 : 3,
        rows: 2
      });
    };

    pushTarget(card.querySelector(".big-eval-header"), "linear-gradient(135deg,#991b1b,#3730a3)", "#dc2626");
    pushTarget(card.querySelector(".big-eval-total-box"), "linear-gradient(135deg,#0f172a,#1e3a8a)", "#fde047");
    card.querySelectorAll(".big-eval-co-card").forEach((coEl) => {
      pushTarget(coEl, "#fef2f2", "#f87171");
    });
    pushTarget(card.querySelector(".big-eval-actions"), "linear-gradient(135deg,#f8fafc,#e2e8f0)", "#cbd5e1");

    card.classList.add("cracking");

    setTimeout(function () {
      const layer = document.createElement("div");
      layer.id = "shatterOverlayLayer";
      layer.className = "shatter-layer";
      document.body.appendChild(layer);

      const shards = [];
      const polyTemplates = [
        ["polygon(0% 0%, 100% 0%, 72% 100%, 0% 82%)", "polygon(72% 100%, 100% 0%, 100% 100%, 12% 100%)"],
        ["polygon(0% 0%, 88% 15%, 100% 100%, 0% 100%)", "polygon(0% 0%, 100% 0%, 100% 92%, 22% 12%)"]
      ];

      targets.forEach((t, tIdx) => {
        const cw = t.rect.width / t.cols;
        const ch = t.rect.height / t.rows;
        for (let r = 0; r < t.rows; r++) {
          for (let c = 0; c < t.cols; c++) {
            const pair = polyTemplates[(r + c + tIdx) % polyTemplates.length];
            pair.forEach((clip, subIdx) => {
              const shard = document.createElement("div");
              shard.className = "shatter-shard";
              const sx = t.rect.left + c * cw;
              const sy = t.rect.top + r * ch;
              shard.style.left = sx + "px";
              shard.style.top = sy + "px";
              shard.style.width = (cw + 2) + "px";
              shard.style.height = (ch + 2) + "px";
              shard.style.background = t.bg;
              shard.style.border = `1.5px solid ${t.border}`;
              shard.style.borderRadius = "4px";
              shard.style.clipPath = clip;
              shard.style.webkitClipPath = clip;
              shard.style.opacity = "1";

              const pieceCx = sx + cw / 2;
              const pieceCy = sy + ch / 2;
              const dirX = pieceCx - cardCx + (Math.random() - 0.5) * 44;
              const dirY = pieceCy - cardCy + (Math.random() - 0.5) * 28;
              const distBoost = 0.55 + Math.random() * 0.55;
              const tx = dirX * distBoost + (subIdx === 0 ? -18 : 18);
              const ty = dirY * distBoost + 75 + Math.random() * 90; // visible drop
              const rz = (Math.random() - 0.5) * 220;
              const rx = 0;
              const ry = 0;
              const sc = 0.62 + Math.random() * 0.32;

              layer.appendChild(shard);
              shards.push({ el: shard, tx, ty, rx, ry, rz, sc });
            });
          }
        }
      });

      // Add accent sparkle particles
      const sparkColors = ["#fde047", "#f87171", "#60a5fa", "#34d399", "#a78bfa"];
      for (let i = 0; i < 18; i++) {
        const spark = document.createElement("div");
        spark.className = "shatter-spark";
        const size = 6 + Math.floor(Math.random() * 7);
        spark.style.width = size + "px";
        spark.style.height = size + "px";
        spark.style.background = sparkColors[i % sparkColors.length];
        spark.style.left = (cardCx + (Math.random() - 0.5) * cardRect.width * 0.7) + "px";
        spark.style.top = (cardCy + (Math.random() - 0.5) * cardRect.height * 0.6) + "px";
        spark.style.opacity = "1";
        layer.appendChild(spark);
        const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.4;
        const speed = 110 + Math.random() * 170;
        shards.push({
          el: spark,
          tx: Math.cos(angle) * speed,
          ty: Math.sin(angle) * speed + 70,
          rx: 0,
          ry: 0,
          rz: 0,
          sc: 0.2
        });
      }

      const toast = document.createElement("div");
      toast.className = "shatter-toast";
      toast.textContent = "✨ Cleared! Ready for Next Paper";
      layer.appendChild(toast);

      // Hide original card cleanly as shards take over, then force layout so transitions trigger immediately
      card.style.transition = "opacity 0.06s ease";
      card.style.opacity = "0";
      void layer.offsetWidth;

      shards.forEach((s) => {
        s.el.style.transform = `translate3d(${s.tx.toFixed(1)}px, ${s.ty.toFixed(1)}px, 0) rotate(${s.rz.toFixed(0)}deg) scale(${s.sc.toFixed(2)})`;
        s.el.style.opacity = "0";
      });
      setTimeout(function () {
        toast.classList.add("show");
      }, 150);

      resetAllMarksInBar();

      setTimeout(function () {
        closeBigSummaryModal();
      }, 680);

      setTimeout(function () {
        toast.classList.remove("show");
        setTimeout(function () {
          if (layer.parentNode) layer.parentNode.removeChild(layer);
        }, 240);
      }, 940);
    }, 150);
  }

  function openBigSummaryModal() {
    const data = getEvaluationData();
    if (!data) return;
    const backdrop = ensureModalExists();

    const parts = data.totalText.split("/");
    const totalObt = parts[0] ? parts[0].trim() : formatMark(data.computedObtained);
    const totalDenom = parts[1] ? Number(parts[1].trim()) : data.computedMax;
    const overallPct =
      !data.specialStatus && totalDenom > 0 && !Number.isNaN(Number(totalObt))
        ? Math.round((Number(totalObt) / totalDenom) * 100)
        : null;

    const coCardsHtml = data.coList
      .map((item) => {
        const scoreText = data.specialStatus
          ? `${data.specialStatus} / ${formatMark(item.max)}`
          : `${formatMark(item.obtained)} / ${formatMark(item.max)}`;
        const fillWidth = data.specialStatus ? 0 : Math.min(100, Math.max(0, item.pct));
        const pctLabel = data.specialStatus ? "Status" : `${item.pct}%`;
        return `
          <div class="big-eval-co-card ${item.coClass}">
            <span class="big-eval-co-badge">${item.co}</span>
            <div class="big-eval-co-score">${scoreText}</div>
            <div class="big-eval-co-bar"><div class="big-eval-co-fill" style="width:${fillWidth}%"></div></div>
            <div class="big-eval-co-pct">${pctLabel}</div>
          </div>
        `;
      })
      .join("");

    const hasSave = typeof window.submitStudentData === "function";

    backdrop.innerHTML = `
      <div class="big-eval-card">
        <div class="big-eval-header">
          <button type="button" class="big-eval-close-x" id="bigEvalCloseX" title="Close">&times;</button>
          <h2>Evaluation Summary</h2>
          <p>${data.filledCount} of ${data.editableCount} questions completed</p>
        </div>
        <div class="big-eval-body">
          <div class="big-eval-total-box">
            <div class="big-eval-total-label">Total Obtained Marks</div>
            <div class="big-eval-total-score">${data.totalText}</div>
            ${overallPct !== null ? `<div class="big-eval-total-pct">Overall: ${overallPct}%</div>` : ""}
          </div>
          <div class="big-eval-co-grid">
            ${coCardsHtml}
          </div>
          <div class="big-eval-actions">
            <button type="button" class="big-eval-btn-edit" id="bigEvalEditBtn">✏️ Edit Marks</button>
            <button type="button" class="big-eval-btn-reset" id="bigEvalResetBtn">🔄 Reset & Next Paper</button>
            ${hasSave ? `<button type="button" class="big-eval-btn-save" id="bigEvalSaveBtn">✔ Save Student</button>` : ""}
          </div>
        </div>
      </div>
    `;

    backdrop.classList.add("open");

    const closeX = document.getElementById("bigEvalCloseX");
    const editBtn = document.getElementById("bigEvalEditBtn");
    const modalResetBtn = document.getElementById("bigEvalResetBtn");
    const modalSaveBtn = document.getElementById("bigEvalSaveBtn");

    if (closeX) closeX.onclick = closeBigSummaryModal;
    if (editBtn) editBtn.onclick = closeBigSummaryModal;
    if (modalResetBtn) {
      modalResetBtn.onclick = shatterSummaryAndReset;
    }
    if (modalSaveBtn) {
      modalSaveBtn.onclick = function () {
        const saved = window.submitStudentData();
        if (saved !== false) {
          closeBigSummaryModal();
          activeIndex = 0;
          setTimeout(function () {
            promptForCurrentRow("Student saved", true);
          }, 50);
        }
      };
    }
  }

  function maybeShowCompletionSummary(lastEditedInput) {
    const data = getEvaluationData();
    if (!data || data.editableCount === 0) return;

    const targetCount = Math.min(12, data.editableCount);
    if (data.filledCount < targetCount) return;

    // On EST (13 rows), if user entered 0 on Q12 intending to answer Q13 next, wait until Q13 is entered
    if (
      data.editableCount === 13 &&
      lastEditedInput &&
      lastEditedInput.id === "Q12_marks" &&
      Number(lastEditedInput.value) === 0
    ) {
      const q13Input = document.getElementById("Q13_marks");
      if (q13Input && q13Input.value === "") {
        return;
      }
    }

    openBigSummaryModal();
  }

  function renderQuickPad() {
    if (!quickPadEl) return;
    quickPadEl.innerHTML = "";

    const inputs = getEditableInputs();
    if (inputs.length === 0) {
      quickPadEl.style.display = "none";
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
  }

  function highlightActiveRow(shouldScroll) {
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
    if (shouldScroll && row) {
      scrollActiveRowInsideBox(row);
    }
  }

  function setStatus(text, tone) {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.className = "quick-status-text" + (tone ? " " + tone : "");
  }

  function promptForCurrentRow(prefix, shouldScroll) {
    const inputs = getEditableInputs();
    if (inputs.length === 0) {
      setStatus("No editable question rows available yet.", "warn");
      renderQuickPad();
      return;
    }
    if (activeIndex >= inputs.length) activeIndex = inputs.length - 1;

    const input = inputs[activeIndex];
    const { qName, maxMarks, coName } = getRowLabel(input);
    const meta = [maxMarks ? `Max: ${maxMarks}` : "", coName || ""].filter(Boolean).join(", ");
    const metaInfo = meta ? ` (${meta})` : "";
    setStatus(`${prefix ? prefix + " → " : ""}Ready for ${qName}${metaInfo}`, prefix ? "success" : "");
    highlightActiveRow(Boolean(shouldScroll));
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
      promptForCurrentRow(`Added ${value} to ${qName}`, true);
    } else {
      activeIndex = inputs.length - 1;
      highlightActiveRow(false);
      if (typeof window.submitStudentData === "function") {
        setStatus(`Added ${value} to ${qName}. All rows filled! Tap Save Student.`, "success");
      } else {
        setStatus(`Added ${value} to ${qName}. All rows filled!`, "success");
      }
    }
    maybeShowCompletionSummary(input);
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
    promptForCurrentRow("Marks reset", true);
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
    promptForCurrentRow(null, false);
  }

  function createQuickMarksBar() {
    const tbody = document.getElementById("coTableBody");
    if (!tbody || document.getElementById("quickMarksBar")) return;

    const table = tbody.closest("table");
    if (!table) return;

    injectStyles();

    barEl = document.createElement("div");
    barEl.id = "quickMarksBar";
    barEl.className = "quick-marks-bar";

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
        promptForCurrentRow("Moved back", true);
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
        promptForCurrentRow("Moved next", true);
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
        promptForCurrentRow("Cleared", false);
      }
    };

    resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "quick-ctrl-btn quick-btn-reset";
    resetBtn.innerHTML = "🔄 Reset";
    resetBtn.title = "Reset all entered marks";
    resetBtn.onclick = resetAllMarksInBar;

    summaryBtn = document.createElement("button");
    summaryBtn.type = "button";
    summaryBtn.className = "quick-ctrl-btn quick-btn-view";
    summaryBtn.innerHTML = "📊 Summary";
    summaryBtn.title = "Open Big Total & CO Summary Card";
    summaryBtn.onclick = openBigSummaryModal;

    controls.appendChild(backBtn);
    controls.appendChild(skipBtn);
    controls.appendChild(clearBtn);
    controls.appendChild(resetBtn);
    controls.appendChild(summaryBtn);

    if (typeof window.submitStudentData === "function") {
      submitQuickBtn = document.createElement("button");
      submitQuickBtn.type = "button";
      submitQuickBtn.className = "quick-ctrl-btn quick-btn-submit";
      submitQuickBtn.innerHTML = "✔ Save Student";
      submitQuickBtn.onclick = function () {
        const saved = window.submitStudentData();
        if (saved !== false) {
          activeIndex = 0;
          setTimeout(function () {
            promptForCurrentRow("Student saved", true);
          }, 50);
        }
      };
      controls.appendChild(submitQuickBtn);
    }

    topRow.appendChild(info);
    topRow.appendChild(controls);

    quickPadEl = document.createElement("div");
    quickPadEl.id = "quickMarksPad";
    quickPadEl.className = "quick-pad-row";

    barEl.appendChild(topRow);
    barEl.appendChild(quickPadEl);

    // Ensure table sits inside a self-contained scrollable container right below #quickMarksBar
    if (table.parentElement && table.parentElement.style.overflowX === "auto") {
      scrollBoxEl = table.parentElement;
      scrollBoxEl.classList.add("quick-table-scroll");
    } else {
      scrollBoxEl = document.createElement("div");
      scrollBoxEl.className = "quick-table-scroll";
      table.parentNode.insertBefore(scrollBoxEl, table);
      scrollBoxEl.appendChild(table);
    }

    scrollBoxEl.parentNode.insertBefore(barEl, scrollBoxEl);

    tbody.addEventListener("focusin", function (e) {
      if (e.target && e.target.matches('input[type="number"]')) {
        const inputs = getEditableInputs();
        const idx = inputs.indexOf(e.target);
        if (idx >= 0) {
          activeIndex = idx;
          promptForCurrentRow(null, false);
        }
      }
    });

    tbody.addEventListener("change", function (e) {
      if (e.isTrusted && e.target && e.target.matches('input[type="number"]')) {
        setTimeout(function () {
          maybeShowCompletionSummary(e.target);
        }, 0);
      }
    });

    document.addEventListener("click", function (e) {
      if (e.target && e.target.tagName === "BUTTON") {
        const onclickAttr = e.target.getAttribute("onclick") || "";
        if (onclickAttr.includes("resetCOMarks") || onclickAttr.includes("submitStudentData")) {
          setTimeout(function () {
            const inputs = getEditableInputs();
            if (inputs.length > 0 && inputs.every((inp) => inp.value === "")) {
              activeIndex = 0;
              promptForCurrentRow(null, true);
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
