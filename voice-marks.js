(function () {
  let activeIndex = 0;
  let halfToggleActive = false;
  const PAD_STYLE_KEY = "comaster_pad_btn_style";
  const PAD_STYLES = [
    { id: "duck", icon: "🦆", label: "Duck" },
    { id: "box", icon: "⬜", label: "Box" },
    { id: "coin", icon: "🟡", label: "Coin" },
    { id: "star", icon: "⭐", label: "Star" }
  ];

  function getSavedPadStyle() {
    try {
      const saved = localStorage.getItem(PAD_STYLE_KEY);
      if (saved && PAD_STYLES.some((s) => s.id === saved)) return saved;
    } catch (e) {}
    return "duck";
  }

  function savePadStyle(mode) {
    try {
      localStorage.setItem(PAD_STYLE_KEY, mode);
    } catch (e) {}
  }

  let currentPadStyle = getSavedPadStyle();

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
      .quick-btn-home {
        background: #0f172a !important;
        color: #ffffff !important;
      }
      .quick-btn-home:hover {
        background: #1e293b !important;
      }
      html[data-theme="dark"] .quick-btn-home {
        background: #334155 !important;
        color: #f8fafc !important;
      }
      html[data-theme="dark"] .quick-btn-home:hover {
        background: #475569 !important;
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
      .quick-pad-header {
        width: 100%;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 4px;
      }
      .quick-pad-label {
        font-size: 15px;
        font-weight: 800;
        color: #0f172a;
      }
      .quick-style-picker {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 5px;
        background: #f1f5f9;
        padding: 4px 6px;
        border-radius: 999px;
        border: 1px solid #cbd5e1;
      }
      .quick-style-title {
        font-size: 11.5px;
        font-weight: 700;
        color: #475569;
        padding: 0 4px;
      }
      .quick-marks-bar button.quick-style-chip {
        margin: 0 !important;
        min-width: auto !important;
        padding: 4px 10px !important;
        font-size: 12px !important;
        font-weight: 700 !important;
        border-radius: 999px !important;
        border: 1px solid transparent !important;
        background: transparent !important;
        color: #334155 !important;
        cursor: pointer;
        transition: all 0.14s ease;
        transform: none !important;
      }
      .quick-marks-bar button.quick-style-chip:hover {
        background: rgba(15, 23, 42, 0.08) !important;
      }
      .quick-marks-bar button.quick-style-chip.active {
        background: #0f172a !important;
        color: #fde047 !important;
        box-shadow: 0 2px 6px rgba(15, 23, 42, 0.22);
      }

      /* Classic Box (default base + style-box) */
      .quick-marks-bar button.quick-num-btn {
        position: relative;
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
        transition: transform 0.14s ease, filter 0.14s ease, background 0.14s ease;
        transform: none !important;
        box-shadow: 0 2px 6px rgba(15, 23, 42, 0.07);
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .quick-marks-bar button.quick-num-btn.style-box:hover {
        background: #c01520 !important;
        color: #ffffff !important;
        border-color: #c01520 !important;
        transform: translateY(-1px) !important;
      }
      .quick-marks-bar button.quick-num-btn:active {
        transform: scale(0.92) !important;
      }
      .quick-marks-bar button.quick-num-btn.style-box.is-half {
        background: #fff1f2 !important;
        border-color: #fda4af !important;
        color: #be123c !important;
      }
      .quick-marks-bar button.quick-num-btn.style-box.is-half:hover {
        background: #c01520 !important;
        color: #ffffff !important;
        border-color: #c01520 !important;
      }
      .quick-marks-bar button.quick-num-btn.style-box.is-selected {
        background: #16a34a !important;
        color: #ffffff !important;
        border-color: #16a34a !important;
      }

      /* Circle Coin style */
      .quick-marks-bar button.quick-num-btn.style-coin {
        width: 58px !important;
        min-width: 58px !important;
        height: 58px !important;
        padding: 0 !important;
        border-radius: 50% !important;
        background: radial-gradient(circle at 32% 28%, #fef08a 0%, #facc15 58%, #eab308 100%) !important;
        border: 2.5px solid #ca8a04 !important;
        color: #0f172a !important;
        box-shadow: 0 4px 10px rgba(202, 138, 4, 0.28), inset 0 2px 3px rgba(255, 255, 255, 0.7) !important;
      }
      .quick-marks-bar button.quick-num-btn.style-coin.is-half {
        background: radial-gradient(circle at 32% 28%, #ffe4e6 0%, #fda4af 62%, #fb7185 100%) !important;
        border-color: #e11d48 !important;
        color: #881337 !important;
      }
      .quick-marks-bar button.quick-num-btn.style-coin:hover {
        transform: translateY(-2px) scale(1.06) !important;
      }
      .quick-marks-bar button.quick-num-btn.style-coin.is-selected {
        background: radial-gradient(circle at 32% 28%, #bbf7d0 0%, #22c55e 65%, #15803d 100%) !important;
        border-color: #14532d !important;
        color: #ffffff !important;
      }

      /* Yellow Duck & Star SVG shapes (transparent button wrapper, zero box border) */
      html .quick-marks-bar button.quick-num-btn.style-duck,
      html[data-theme="dark"] .quick-marks-bar button.quick-num-btn.style-duck,
      html .quick-marks-bar button.quick-num-btn.style-star,
      html[data-theme="dark"] .quick-marks-bar button.quick-num-btn.style-star {
        background: transparent !important;
        border: none !important;
        box-shadow: none !important;
        padding: 0 !important;
        min-width: 74px;
        width: 74px;
        height: 62px;
        border-radius: 0 !important;
        overflow: visible;
      }
      html .quick-marks-bar button.quick-num-btn.style-star,
      html[data-theme="dark"] .quick-marks-bar button.quick-num-btn.style-star {
        min-width: 64px;
        width: 64px;
        height: 64px;
      }
      .quick-shape-svg {
        width: 100%;
        height: 100%;
        display: block;
        pointer-events: none;
        filter: drop-shadow(0 3px 6px rgba(15, 23, 42, 0.22));
        transition: filter 0.14s ease, transform 0.14s ease;
      }
      .quick-marks-bar button.quick-num-btn.style-duck:hover .quick-shape-svg {
        transform: translateY(-3px) rotate(-4deg) scale(1.07);
        filter: drop-shadow(0 6px 12px rgba(234, 179, 8, 0.45));
      }
      .quick-marks-bar button.quick-num-btn.style-star:hover .quick-shape-svg {
        transform: translateY(-2px) scale(1.08);
        filter: drop-shadow(0 6px 12px rgba(245, 158, 11, 0.48));
      }
      .quick-shape-val {
        position: absolute;
        left: 55%;
        top: 63%;
        transform: translate(-50%, -50%);
        font-size: 16px;
        font-weight: 900;
        color: #0f172a;
        line-height: 1;
        pointer-events: none;
        text-shadow: 0 1px 0 rgba(255, 255, 255, 0.65);
      }
      .quick-marks-bar button.quick-num-btn.style-star .quick-shape-val {
        left: 50%;
        top: 54%;
        font-size: 16px;
      }
      .quick-marks-bar button.quick-num-btn.is-half .quick-shape-val {
        color: #be123c;
        font-size: 14.5px;
      }
      .quick-marks-bar button.quick-num-btn.style-duck.is-selected .quick-shape-svg,
      .quick-marks-bar button.quick-num-btn.style-star.is-selected .quick-shape-svg {
        filter: drop-shadow(0 0 8px rgba(22, 163, 74, 0.85));
      }
      .quick-marks-bar button.quick-num-btn.style-duck.is-selected .duck-body {
        fill: #4ade80 !important;
        stroke: #15803d !important;
      }
      .quick-marks-bar button.quick-num-btn.style-star.is-selected .star-poly {
        fill: #22c55e !important;
        stroke: #14532d !important;
      }
      .quick-marks-bar button.quick-num-btn.is-selected .quick-shape-val {
        color: #ffffff !important;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
      }

      /* Dark mode polish for style picker & coin/half shapes */
      html[data-theme="dark"] .quick-style-picker {
        background: #0f172a !important;
        border-color: #334155 !important;
      }
      html[data-theme="dark"] .quick-style-title,
      html[data-theme="dark"] .quick-marks-bar button.quick-style-chip {
        color: #cbd5e1 !important;
      }
      html[data-theme="dark"] .quick-marks-bar button.quick-style-chip.active {
        background: #fde047 !important;
        color: #0f172a !important;
      }
      html[data-theme="dark"] .quick-marks-bar button.quick-num-btn.style-box.is-selected {
        background: #16a34a !important;
        color: #ffffff !important;
        border-color: #22c55e !important;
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
        }
        .quick-marks-bar button.quick-style-chip {
          padding: 3px 8px !important;
          font-size: 11px !important;
        }
        .quick-marks-bar button.quick-num-btn.style-box {
          flex: 1 0 50px;
          max-width: 74px;
          min-width: 48px;
          padding: 11px 10px !important;
          font-size: 17px !important;
        }
        html .quick-marks-bar button.quick-num-btn.style-duck,
        html[data-theme="dark"] .quick-marks-bar button.quick-num-btn.style-duck {
          width: 66px;
          min-width: 66px;
          height: 56px;
          padding: 0 !important;
        }
        html .quick-marks-bar button.quick-num-btn.style-coin,
        html[data-theme="dark"] .quick-marks-bar button.quick-num-btn.style-coin {
          width: 50px !important;
          min-width: 50px !important;
          height: 50px !important;
          font-size: 16px !important;
        }
        html .quick-marks-bar button.quick-num-btn.style-star,
        html[data-theme="dark"] .quick-marks-bar button.quick-num-btn.style-star {
          width: 58px;
          min-width: 58px;
          height: 58px;
          padding: 0 !important;
        }
        .quick-shape-val {
          font-size: 14.5px;
        }
        .quick-marks-bar button.quick-num-btn.is-half .quick-shape-val {
          font-size: 13px;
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
      .quick-btn-queue {
        background: #ede9fe !important;
        color: #5b21b6 !important;
      }
      .quick-btn-queue:hover {
        background: #ddd6fe !important;
      }
      html[data-theme="dark"] .quick-btn-queue {
        background: #4c1d95 !important;
        color: #ede9fe !important;
      }

      /* Blind Sheet Queue & UID Matching Modal */
      .bq-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.75);
        backdrop-filter: blur(5px);
        -webkit-backdrop-filter: blur(5px);
        z-index: 10010;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 14px;
      }
      .bq-backdrop.open {
        display: flex;
      }
      .bq-card {
        width: 100%;
        max-width: 720px;
        max-height: 90vh;
        background: #ffffff;
        color: #0f172a;
        border-radius: 20px;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        text-align: left;
      }
      html[data-theme="dark"] .bq-card {
        background: #111827;
        color: #f8fafc;
        border: 1px solid #334155;
      }
      .bq-head {
        background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 55%, #dc2626 100%);
        color: #ffffff;
        padding: 16px 20px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .bq-head h3 {
        margin: 0;
        font-size: 18px;
        font-weight: 800;
      }
      .bq-head-sub {
        font-size: 12px;
        opacity: 0.9;
        margin-top: 2px;
      }
      .bq-close-btn {
        margin: 0 !important;
        min-width: auto !important;
        background: rgba(255, 255, 255, 0.2) !important;
        color: #ffffff !important;
        border: none !important;
        border-radius: 8px !important;
        padding: 5px 11px !important;
        font-size: 18px !important;
        cursor: pointer;
      }
      .bq-list {
        padding: 14px 16px;
        overflow-y: auto;
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .bq-empty {
        text-align: center;
        padding: 32px 16px;
        color: #64748b;
        font-size: 14px;
        font-weight: 600;
      }
      .bq-item {
        background: #f8fafc;
        border: 1.5px solid #cbd5e1;
        border-radius: 13px;
        padding: 12px 14px;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      html[data-theme="dark"] .bq-item {
        background: #1e293b;
        border-color: #334155;
      }
      .bq-item-info {
        flex: 1 1 260px;
        min-width: 0;
      }
      .bq-item-top {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        margin-bottom: 4px;
      }
      .bq-sheet-badge {
        background: #0f172a;
        color: #fde047;
        font-size: 12px;
        font-weight: 800;
        padding: 2px 10px;
        border-radius: 999px;
      }
      .bq-score-text {
        font-size: 15px;
        font-weight: 800;
        color: #0f172a;
      }
      html[data-theme="dark"] .bq-score-text {
        color: #f8fafc;
      }
      .bq-co-line {
        font-size: 12px;
        font-weight: 600;
        color: #475569;
        line-height: 1.45;
      }
      html[data-theme="dark"] .bq-co-line {
        color: #cbd5e1;
      }
      .bq-item-right {
        display: flex;
        align-items: center;
        gap: 6px;
        flex: 1 1 220px;
        justify-content: flex-end;
      }
      .bq-uid-input {
        flex: 1;
        min-width: 135px;
        padding: 8px 10px !important;
        margin: 0 !important;
        border-radius: 9px;
        border: 1.5px solid #94a3b8;
        font-size: 13.5px !important;
        font-weight: 700;
        background: #ffffff;
        color: #0f172a;
      }
      .bq-uid-input.matched {
        border-color: #16a34a;
        background: #f0fdf4;
      }
      html[data-theme="dark"] .bq-uid-input {
        background: #0f172a !important;
        color: #f8fafc !important;
        border-color: #475569 !important;
      }
      html[data-theme="dark"] .bq-uid-input.matched {
        border-color: #22c55e !important;
        background: #052e16 !important;
      }
      .bq-mini-btn {
        margin: 0 !important;
        min-width: auto !important;
        padding: 8px 10px !important;
        font-size: 12.5px !important;
        font-weight: 700 !important;
        border-radius: 8px !important;
        border: none !important;
        cursor: pointer;
        transform: none !important;
      }
      .bq-mini-load {
        background: #e0e7ff !important;
        color: #3730a3 !important;
      }
      .bq-mini-del {
        background: #fee2e2 !important;
        color: #b91c1c !important;
      }
      .bq-foot {
        padding: 12px 16px;
        background: #f1f5f9;
        border-top: 1px solid #cbd5e1;
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        justify-content: space-between;
        align-items: center;
      }
      html[data-theme="dark"] .bq-foot {
        background: #0f172a;
        border-top-color: #334155;
      }
      .bq-foot-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        flex: 1;
        justify-content: flex-end;
      }
      .bq-foot-btn {
        margin: 0 !important;
        min-width: auto !important;
        padding: 10px 14px !important;
        border-radius: 10px !important;
        border: none !important;
        font-size: 13px !important;
        font-weight: 700 !important;
        cursor: pointer;
        transform: none !important;
      }
      .bq-csv-btn { background: #16a34a !important; color: #ffffff !important; }
      .bq-copy-btn { background: #4f46e5 !important; color: #ffffff !important; }
      .bq-clear-btn { background: #fee2e2 !important; color: #b91c1c !important; }

      /* Page 2 Colleague Live Blueprint Update Notification (only for ?live= viewers) */
      .bp-p2-alert {
        margin: 10px 0;
        padding: 13px 16px;
        border-radius: 14px;
        background: #fffbeb;
        border: 2px solid #f59e0b;
        border-left: 6px solid #d97706;
        color: #78350f;
        text-align: left;
        box-shadow: 0 8px 24px rgba(245, 158, 11, 0.22);
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      html[data-theme="dark"] .bp-p2-alert {
        background: #451a03 !important;
        border-color: #f59e0b !important;
        color: #fef3c7 !important;
      }
      .bp-p2-alert-title {
        font-size: 15px;
        font-weight: 800;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .bp-p2-diff-list {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .bp-p2-diff-chip {
        background: #ffffff;
        color: #92400e;
        border: 1px solid #fcd34d;
        border-radius: 999px;
        padding: 3px 10px;
        font-size: 12.5px;
        font-weight: 700;
      }
      html[data-theme="dark"] .bp-p2-diff-chip {
        background: #1e293b;
        color: #fde68a;
        border-color: #d97706;
      }
      .bp-p2-alert-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 2px;
      }
      .bp-p2-alert-actions button {
        margin: 0 !important;
        min-width: auto !important;
        padding: 8px 14px !important;
        font-size: 13px !important;
        font-weight: 700 !important;
        border-radius: 9px !important;
        border: none !important;
        cursor: pointer;
        transform: none !important;
      }
      .bp-p2-accept { background: #16a34a !important; color: #ffffff !important; }
      .bp-p2-ignore { background: #e2e8f0 !important; color: #1e293b !important; }
      .bp-p2-unlink { background: transparent !important; color: inherit !important; text-decoration: underline; }
      html[data-theme="dark"] .bp-p2-ignore { background: #334155 !important; color: #f8fafc !important; }
      .bp-p2-room-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 11.5px;
        font-weight: 700;
        color: #1e40af;
        background: #dbeafe;
        border: 1px solid #93c5fd;
        padding: 3px 10px;
        border-radius: 999px;
        width: fit-content;
      }
      html[data-theme="dark"] .bp-p2-room-chip {
        color: #bfdbfe;
        background: #172554;
        border-color: #3b82f6;
      }
      .page-fold-layer {
        position: fixed;
        inset: 0;
        z-index: 10020;
        pointer-events: none;
        overflow: hidden;
      }
      .page-fold-stage {
        position: fixed;
        perspective: 1800px;
        perspective-origin: left center;
        pointer-events: none;
      }
      .page-fold-next {
        position: absolute;
        inset: 0;
        border-radius: 22px;
        background:
          linear-gradient(90deg, rgba(15, 23, 42, 0.08) 0%, rgba(255, 255, 255, 0) 8%),
          repeating-linear-gradient(to bottom, #ffffff 0px, #ffffff 27px, #e2e8f0 28px);
        border: 2px solid #cbd5e1;
        box-shadow: 0 22px 54px rgba(15, 23, 42, 0.38), inset 14px 0 24px rgba(15, 23, 42, 0.08);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 24px;
        text-align: center;
        font-family: 'Poppins', Arial, sans-serif;
      }
      .page-fold-next-badge {
        background: linear-gradient(135deg, #16a34a 0%, #059669 100%);
        color: #ffffff;
        font-size: 13px;
        font-weight: 800;
        letter-spacing: 0.9px;
        padding: 5px 14px;
        border-radius: 999px;
        text-transform: uppercase;
        box-shadow: 0 6px 16px rgba(22, 163, 74, 0.25);
      }
      .page-fold-next-title {
        font-size: 24px;
        font-weight: 800;
        color: #0f172a;
      }
      .page-fold-next-sub {
        font-size: 14px;
        font-weight: 600;
        color: #475569;
      }
      .page-fold-leaf {
        position: absolute;
        inset: 0;
        transform-style: preserve-3d;
        transform-origin: left center;
        will-change: transform, opacity;
        animation: bookPageFold 0.88s cubic-bezier(0.32, 0.08, 0.24, 1) forwards;
      }
      .page-fold-front,
      .page-fold-back {
        position: absolute;
        inset: 0;
        border-radius: 22px;
        backface-visibility: hidden;
        -webkit-backface-visibility: hidden;
        overflow: hidden;
      }
      .page-fold-front {
        background: #ffffff;
        box-shadow: 0 26px 60px rgba(15, 23, 42, 0.45);
        animation: pageFrontSwap 0.88s linear forwards;
      }
      .page-fold-front .big-eval-card {
        max-width: none !important;
        max-height: none !important;
        width: 100%;
        height: 100%;
        overflow: visible !important;
        animation: none !important;
        box-shadow: none !important;
        border-radius: 22px;
      }
      .page-fold-sheen {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 3;
        background: linear-gradient(
          115deg,
          rgba(255, 255, 255, 0) 25%,
          rgba(255, 255, 255, 0.52) 48%,
          rgba(15, 23, 42, 0.22) 66%,
          rgba(15, 23, 42, 0.42) 100%
        );
        opacity: 0;
        animation: pageSheenSweep 0.88s ease forwards;
      }
      .page-fold-corner-curl {
        position: absolute;
        right: 0;
        bottom: 0;
        width: 58px;
        height: 58px;
        z-index: 4;
        pointer-events: none;
        background: linear-gradient(
          135deg,
          transparent 48%,
          rgba(15, 23, 42, 0.16) 50%,
          #f8fafc 53%,
          #e2e8f0 100%
        );
        box-shadow: -4px -4px 12px rgba(15, 23, 42, 0.22);
        border-top-left-radius: 10px;
        transform-origin: bottom right;
        animation: pageCornerCurl 0.28s ease-out forwards;
      }
      .page-fold-back {
        transform: rotateY(180deg);
        background:
          repeating-linear-gradient(to bottom, transparent 0px, transparent 27px, rgba(148, 163, 184, 0.28) 28px),
          linear-gradient(90deg, #e2e8f0 0%, #f8fafc 16%, #f1f5f9 85%, #cbd5e1 100%);
        border: 1.5px solid #cbd5e1;
        box-shadow: -16px 18px 44px rgba(15, 23, 42, 0.35), inset -18px 0 28px rgba(15, 23, 42, 0.14);
        opacity: 0;
        animation: pageBackSwap 0.88s linear forwards;
      }
      @keyframes pageFrontSwap {
        0%, 47% { opacity: 1; }
        50%, 100% { opacity: 0; }
      }
      @keyframes pageBackSwap {
        0%, 47% { opacity: 0; }
        50%, 100% { opacity: 1; }
      }
      .page-fold-toast {
        position: fixed;
        left: 50%;
        bottom: 28px;
        transform: translateX(-50%) translateY(14px) scale(0.88);
        background: linear-gradient(135deg, #0f172a 0%, #4f46e5 100%);
        color: #ffffff;
        font-family: 'Poppins', Arial, sans-serif;
        font-size: 15px;
        font-weight: 800;
        padding: 11px 22px;
        border-radius: 999px;
        box-shadow: 0 12px 32px rgba(15, 23, 42, 0.4);
        opacity: 0;
        transition: transform 0.28s cubic-bezier(0.22, 1.25, 0.36, 1), opacity 0.25s ease;
        z-index: 10025;
        white-space: nowrap;
      }
      .page-fold-toast.show {
        opacity: 1;
        transform: translateX(-50%) translateY(0) scale(1);
      }
      @keyframes pageCornerCurl {
        0% { transform: scale(0.35); opacity: 0.3; }
        100% { transform: scale(1.15); opacity: 1; }
      }
      @keyframes pageSheenSweep {
        0% { opacity: 0; transform: translateX(35%); }
        35% { opacity: 0.85; transform: translateX(0%); }
        100% { opacity: 0.95; transform: translateX(-30%); }
      }
      @keyframes bookPageFold {
        0% { transform: rotateY(0deg) rotateZ(0deg) skewY(0deg); opacity: 1; }
        16% { transform: rotateY(-22deg) rotateZ(-1.3deg) skewY(-2.4deg); opacity: 1; }
        48% { transform: rotateY(-88deg) rotateZ(-2.6deg) skewY(-4deg); opacity: 1; }
        78% { transform: rotateY(-148deg) rotateZ(-1deg) skewY(-1.8deg); opacity: 0.92; }
        100% { transform: rotateY(-176deg) rotateZ(0deg) skewY(0deg); opacity: 0; }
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

  let pageTurnAudioCtx = null;

  function playPageTurnSound() {
    window.__lastPageTurnSoundAt = Date.now();
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!pageTurnAudioCtx) {
        pageTurnAudioCtx = new AudioCtx();
      }
      if (pageTurnAudioCtx.state === "suspended") {
        pageTurnAudioCtx.resume().catch(function () {});
      }

      const ctx = pageTurnAudioCtx;
      const now = ctx.currentTime;
      const duration = 0.52;
      const sampleRate = ctx.sampleRate;
      const bufferSize = Math.floor(sampleRate * duration);
      const buffer = ctx.createBuffer(1, bufferSize, sampleRate);
      const data = buffer.getChannelData(0);

      // Soft pink-ish filtered noise with subtle micro-crinkle envelope for paper texture
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        const crinkle = (i % 190 < 14) ? 1.35 : 0.92;
        data[i] = (b0 + b1 + b2 + white * 0.18) * 0.45 * crinkle;
      }

      // Layer 1: Crisp paper lift & sweeping flip rustle
      const flipSrc = ctx.createBufferSource();
      flipSrc.buffer = buffer;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = "bandpass";
      bandpass.Q.setValueAtTime(1.35, now);
      bandpass.frequency.setValueAtTime(1750, now);
      bandpass.frequency.exponentialRampToValueAtTime(2600, now + 0.06);
      bandpass.frequency.exponentialRampToValueAtTime(820, now + 0.18);
      bandpass.frequency.exponentialRampToValueAtTime(2200, now + 0.31);
      bandpass.frequency.exponentialRampToValueAtTime(620, now + 0.48);

      const sheenFilter = ctx.createBiquadFilter();
      sheenFilter.type = "highshelf";
      sheenFilter.frequency.setValueAtTime(3400, now);
      sheenFilter.gain.setValueAtTime(4.5, now);

      const flipGain = ctx.createGain();
      flipGain.gain.setValueAtTime(0.001, now);
      flipGain.gain.linearRampToValueAtTime(0.42, now + 0.035);
      flipGain.gain.linearRampToValueAtTime(0.18, now + 0.14);
      flipGain.gain.linearRampToValueAtTime(0.55, now + 0.28);
      flipGain.gain.exponentialRampToValueAtTime(0.001, now + 0.49);

      flipSrc.connect(bandpass);
      bandpass.connect(sheenFilter);
      sheenFilter.connect(flipGain);
      flipGain.connect(ctx.destination);
      flipSrc.start(now);
      flipSrc.stop(now + duration);

      // Layer 2: Soft paper settle thud as the page lands flat on the left
      const settleOsc = ctx.createOscillator();
      settleOsc.type = "triangle";
      settleOsc.frequency.setValueAtTime(190, now + 0.36);
      settleOsc.frequency.exponentialRampToValueAtTime(75, now + 0.47);

      const settleGain = ctx.createGain();
      settleGain.gain.setValueAtTime(0.0001, now + 0.35);
      settleGain.gain.linearRampToValueAtTime(0.11, now + 0.39);
      settleGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);

      settleOsc.connect(settleGain);
      settleGain.connect(ctx.destination);
      settleOsc.start(now + 0.35);
      settleOsc.stop(now + 0.49);
    } catch (e) {
      // Audio playback skipped cleanly if blocked by environment
    }
  }

  function closeBigSummaryModal() {
    if (modalEl) {
      modalEl.classList.remove("open");
      const card = modalEl.querySelector(".big-eval-card");
      if (card) {
        card.style.opacity = "";
        card.style.transform = "";
      }
    }
  }

  const QUEUE_KEY =
    "comaster_blind_queue_" +
    (typeof PAGE_ID !== "undefined"
      ? String(PAGE_ID)
      : (new URLSearchParams(window.location.search).get("pageId") || location.pathname.split("/").pop()));
  let queueBtn = null;
  let queueModalEl = null;

  function loadBlindQueue() {
    try {
      const raw = JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch (e) {
      return [];
    }
  }

  function saveBlindQueue(list) {
    try {
      localStorage.setItem(QUEUE_KEY, JSON.stringify(list));
    } catch (e) {}
    updateQueueButtonLabel(list.length);
  }

  function updateQueueButtonLabel(countOverride) {
    if (!queueBtn) return;
    const count = typeof countOverride === "number" ? countOverride : loadBlindQueue().length;
    queueBtn.innerHTML = `📑 Queue (${count})`;
  }

  function captureCurrentSheetToQueue() {
    const tbody = document.getElementById("coTableBody");
    const data = getEvaluationData();
    if (!tbody || !data) return null;

    const qRows = [];
    let hasAnyMark = false;
    tbody.querySelectorAll("tr").forEach((tr) => {
      const input = tr.querySelector('input[type="number"]');
      if (!input) return;
      const cells = tr.querySelectorAll("td");
      const q = cells[0] ? cells[0].textContent.trim() : input.id.replace("_marks", "");
      const maxM = Number(cells[1] ? cells[1].textContent.trim() : 0) || 0;
      const co = cells[2] ? cells[2].textContent.trim().toUpperCase() : "";
      const val = input.value !== "" ? Number(input.value) : "";
      if (val !== "") hasAnyMark = true;
      qRows.push({ q, max: maxM, co, val });
    });

    if (!hasAnyMark) {
      alert("Please enter marks for at least one question before saving to Sheet Queue.");
      return null;
    }

    const parts = data.totalText.split("/");
    const obt = parts[0] ? parts[0].trim() : formatMark(data.computedObtained);
    const maxTotal = parts[1] ? parts[1].trim() : formatMark(data.computedMax);
    const pct =
      !data.specialStatus && Number(maxTotal) > 0 && !Number.isNaN(Number(obt))
        ? Math.round((Number(obt) / Number(maxTotal)) * 100)
        : 0;

    const coSummary = {};
    data.coList.forEach((c) => {
      coSummary[c.co] = { obtained: formatMark(c.obtained), max: formatMark(c.max), pct: c.pct };
    });

    const queue = loadBlindQueue();
    const maxNo = queue.reduce((m, item) => Math.max(m, Number(item.sheetNo) || 0), 0);
    const entry = {
      id: Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      sheetNo: maxNo + 1,
      uid: "",
      totalText: data.totalText,
      obtained: obt,
      max: maxTotal,
      pct,
      coSummary,
      qRows,
      savedAt: new Date().toISOString()
    };
    queue.push(entry);
    saveBlindQueue(queue);
    return entry;
  }

  function loadQueueEntryIntoTable(entry) {
    const inputs = getEditableInputs();
    const map = {};
    (entry.qRows || []).forEach((r) => {
      map[r.q] = r.val;
    });
    inputs.forEach((inp) => {
      const tr = inp.closest("tr");
      const q = tr && tr.cells[0] ? tr.cells[0].textContent.trim() : inp.id.replace("_marks", "");
      inp.value = map[q] !== undefined && map[q] !== "" ? String(map[q]) : "";
    });
    if (typeof window.updateCOMarks === "function") {
      window.updateCOMarks();
    } else if (inputs[0]) {
      inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
    }
    activeIndex = 0;
    promptForCurrentRow(`Loaded Sheet #${entry.sheetNo}`, true);
  }

  function buildQueueCsvAndTsv(queue) {
    const qNames = [];
    const coNames = ["CO1", "CO2", "CO3", "CO4", "CO5"];
    const firstRows = queue[0] && queue[0].qRows ? queue[0].qRows : [];
    firstRows.forEach((r) => {
      if (!qNames.includes(r.q)) qNames.push(r.q);
    });
    const usedCOs = coNames.filter((co) => queue.some((item) => item.coSummary && item.coSummary[co]));
    const headers = ["Sheet #", "UID / Roll No", "Obtained", "Max Marks", "Percentage (%)", ...usedCOs, ...qNames];

    const rows = queue.map((item) => {
      const qMap = {};
      (item.qRows || []).forEach((r) => {
        qMap[r.q] = r.val === "" ? "" : r.val;
      });
      return [
        `Sheet #${item.sheetNo}`,
        item.uid || "",
        item.obtained,
        item.max,
        item.pct,
        ...usedCOs.map((co) => (item.coSummary && item.coSummary[co] ? item.coSummary[co].obtained : "")),
        ...qNames.map((q) => (qMap[q] !== undefined ? qMap[q] : ""))
      ];
    });

    const escCsv = (val) => {
      const s = String(val ?? "");
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const csv = [headers, ...rows].map((row) => row.map(escCsv).join(",")).join("\n");
    const tsv = [headers, ...rows].map((row) => row.map((v) => String(v ?? "").replace(/\t/g, " ")).join("\t")).join("\n");
    return { csv, tsv };
  }

  function renderBlindQueueModal() {
    if (!queueModalEl) {
      queueModalEl = document.createElement("div");
      queueModalEl.id = "blindQueueModal";
      queueModalEl.className = "bq-backdrop";
      queueModalEl.onclick = function (e) {
        if (e.target === queueModalEl) queueModalEl.classList.remove("open");
      };
      document.body.appendChild(queueModalEl);
    }

    const queue = loadBlindQueue();
    const matchedCount = queue.filter((q) => (q.uid || "").trim() !== "").length;

    const itemsHtml =
      queue.length === 0
        ? '<div class="bq-empty">No sheets saved in queue yet.<br/>Check a paper, then tap <b>📑 Save Sheet &amp; Next</b> (or <b>💾 Save Sheet</b>) to queue it here before unsealing UIDs!</div>'
        : queue
            .map((item, idx) => {
              const coLine = Object.keys(item.coSummary || {})
                .map((co) => `${co}: ${item.coSummary[co].obtained}/${item.coSummary[co].max}`)
                .join("  |  ");
              const uidVal = (item.uid || "").replace(/"/g, "&quot;");
              const isMatched = uidVal.trim() !== "";
              return `
                <div class="bq-item" data-qid="${item.id}">
                  <div class="bq-item-info">
                    <div class="bq-item-top">
                      <span class="bq-sheet-badge">Sheet #${item.sheetNo}</span>
                      <span class="bq-score-text">${item.totalText} (${item.pct}%)</span>
                    </div>
                    <div class="bq-co-line">${coLine || "No CO breakdown"}</div>
                  </div>
                  <div class="bq-item-right">
                    <input type="text" class="bq-uid-input ${isMatched ? "matched" : ""}" data-uid-idx="${idx}" value="${uidVal}" placeholder="Enter UID / Roll No..." />
                    <button type="button" class="bq-mini-btn bq-mini-load" data-load-idx="${idx}" title="Load into table">✏️ Load</button>
                    <button type="button" class="bq-mini-btn bq-mini-del" data-del-idx="${idx}" title="Remove sheet">🗑️</button>
                  </div>
                </div>
              `;
            })
            .join("");

    queueModalEl.innerHTML = `
      <div class="bq-card">
        <div class="bq-head">
          <div>
            <h3>📑 Blind Checked Sheets (${queue.length})</h3>
            <div class="bq-head-sub" id="bqMatchedStats">${matchedCount} of ${queue.length} UIDs matched • Saved locally on this device</div>
          </div>
          <button type="button" class="bq-close-btn" id="bqCloseBtn">✕</button>
        </div>
        <div class="bq-list">${itemsHtml}</div>
        <div class="bq-foot">
          <button type="button" class="bq-foot-btn bq-clear-btn" id="bqClearAllBtn">🗑️ Clear All</button>
          <div class="bq-foot-actions">
            <button type="button" class="bq-foot-btn bq-copy-btn" id="bqCopyTsvBtn">📋 Copy for Excel</button>
            <button type="button" class="bq-foot-btn bq-csv-btn" id="bqDownloadCsvBtn">📥 Download CSV</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById("bqCloseBtn").onclick = () => queueModalEl.classList.remove("open");

    queueModalEl.querySelectorAll(".bq-uid-input").forEach((inp) => {
      inp.addEventListener("input", function () {
        const idx = Number(inp.getAttribute("data-uid-idx"));
        const qList = loadBlindQueue();
        if (qList[idx]) {
          qList[idx].uid = inp.value;
          saveBlindQueue(qList);
          inp.classList.toggle("matched", inp.value.trim() !== "");
          const statsEl = document.getElementById("bqMatchedStats");
          if (statsEl) {
            const mCount = qList.filter((x) => (x.uid || "").trim() !== "").length;
            statsEl.textContent = `${mCount} of ${qList.length} UIDs matched • Saved locally on this device`;
          }
        }
      });
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          const idx = Number(inp.getAttribute("data-uid-idx"));
          const nextInp = queueModalEl.querySelector(`.bq-uid-input[data-uid-idx="${idx + 1}"]`);
          if (nextInp) nextInp.focus();
        }
      });
    });

    queueModalEl.querySelectorAll(".bq-mini-load").forEach((btn) => {
      btn.onclick = function () {
        const idx = Number(btn.getAttribute("data-load-idx"));
        const qList = loadBlindQueue();
        if (qList[idx]) {
          loadQueueEntryIntoTable(qList[idx]);
          queueModalEl.classList.remove("open");
        }
      };
    });

    queueModalEl.querySelectorAll(".bq-mini-del").forEach((btn) => {
      btn.onclick = function () {
        const idx = Number(btn.getAttribute("data-del-idx"));
        const qList = loadBlindQueue();
        qList.splice(idx, 1);
        saveBlindQueue(qList);
        renderBlindQueueModal();
      };
    });

    document.getElementById("bqClearAllBtn").onclick = function () {
      const qList = loadBlindQueue();
      if (qList.length === 0) return;
      if (confirm(`Clear all ${qList.length} queued sheets? Make sure you have exported CSV/Excel first.`)) {
        saveBlindQueue([]);
        renderBlindQueueModal();
      }
    };

    document.getElementById("bqCopyTsvBtn").onclick = function () {
      const qList = loadBlindQueue();
      if (qList.length === 0) return;
      const { tsv } = buildQueueCsvAndTsv(qList);
      const copyBtn = document.getElementById("bqCopyTsvBtn");
      const done = () => {
        copyBtn.textContent = "✔ Copied for Excel!";
        setTimeout(() => {
          copyBtn.textContent = "📋 Copy for Excel";
        }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(tsv).then(done).catch(() => {});
      }
    };

    document.getElementById("bqDownloadCsvBtn").onclick = function () {
      const qList = loadBlindQueue();
      if (qList.length === 0) return;
      const { csv } = buildQueueCsvAndTsv(qList);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `CO-MASTER_Blind_Sheets_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
  }

  function openBlindQueueModal() {
    renderBlindQueueModal();
    if (queueModalEl) queueModalEl.classList.add("open");
  }

  function foldPageSummaryAndReset(customToastText) {
    if (!modalEl) {
      playPageTurnSound();
      resetAllMarksInBar();
      return;
    }
    const card = modalEl.querySelector(".big-eval-card");
    const resetBtnInModal = document.getElementById("bigEvalResetBtn");
    if (!card) {
      playPageTurnSound();
      closeBigSummaryModal();
      resetAllMarksInBar();
      return;
    }
    if (resetBtnInModal) resetBtnInModal.disabled = true;

    playPageTurnSound();

    const cardRect = card.getBoundingClientRect();
    const layer = document.createElement("div");
    layer.id = "pageFoldOverlayLayer";
    layer.className = "page-fold-layer";

    const stage = document.createElement("div");
    stage.className = "page-fold-stage";
    stage.style.left = cardRect.left + "px";
    stage.style.top = cardRect.top + "px";
    stage.style.width = cardRect.width + "px";
    stage.style.height = cardRect.height + "px";

    // Blank next sheet underneath revealed as the top page folds away
    const nextSheet = document.createElement("div");
    nextSheet.className = "page-fold-next";
    nextSheet.innerHTML = `
      <div class="page-fold-next-badge">Next Answer Sheet</div>
      <div class="page-fold-next-title">Fresh Sheet Ready</div>
      <div class="page-fold-next-sub">All marks cleared • Ready for Q1</div>
    `;

    // 3D book page leaf bound at left spine
    const leaf = document.createElement("div");
    leaf.className = "page-fold-leaf";

    const front = document.createElement("div");
    front.className = "page-fold-front";

    const cardClone = card.cloneNode(true);
    cardClone.removeAttribute("id");
    cardClone.querySelectorAll("[id]").forEach((node) => {
      node.removeAttribute("id");
    });
    front.appendChild(cardClone);

    const sheen = document.createElement("div");
    sheen.className = "page-fold-sheen";
    front.appendChild(sheen);

    const cornerCurl = document.createElement("div");
    cornerCurl.className = "page-fold-corner-curl";
    front.appendChild(cornerCurl);

    const back = document.createElement("div");
    back.className = "page-fold-back";

    leaf.appendChild(front);
    leaf.appendChild(back);
    stage.appendChild(nextSheet);
    stage.appendChild(leaf);
    layer.appendChild(stage);

    const toast = document.createElement("div");
    toast.className = "page-fold-toast";
    toast.textContent = typeof customToastText === "string" ? customToastText : "📖 Page Turned • Ready for Next Paper";
    layer.appendChild(toast);

    document.body.appendChild(layer);

    // Hide underlying static modal card cleanly while 3D leaf turns
    card.style.transition = "opacity 0.05s ease";
    card.style.opacity = "0";

    resetAllMarksInBar();

    setTimeout(function () {
      toast.classList.add("show");
    }, 340);

    setTimeout(function () {
      nextSheet.style.opacity = "0";
      nextSheet.style.transform = "scale(0.96)";
      closeBigSummaryModal();
    }, 780);

    setTimeout(function () {
      toast.classList.remove("show");
      setTimeout(function () {
        if (layer.parentNode) layer.parentNode.removeChild(layer);
      }, 240);
    }, 1000);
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
    const nextSheetNum = loadBlindQueue().reduce((m, item) => Math.max(m, Number(item.sheetNo) || 0), 0) + 1;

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
            ${
              hasSave
                ? `<button type="button" class="big-eval-btn-save" id="bigEvalSaveBtn">✔ Save Student</button>`
                : `<button type="button" class="big-eval-btn-save" id="bigEvalQueueSaveBtn">📑 Save Sheet #${nextSheetNum} &amp; Next</button>`
            }
          </div>
        </div>
      </div>
    `;

    backdrop.classList.add("open");

    const closeX = document.getElementById("bigEvalCloseX");
    const editBtn = document.getElementById("bigEvalEditBtn");
    const modalResetBtn = document.getElementById("bigEvalResetBtn");
    const modalSaveBtn = document.getElementById("bigEvalSaveBtn");
    const modalQueueSaveBtn = document.getElementById("bigEvalQueueSaveBtn");

    if (closeX) closeX.onclick = closeBigSummaryModal;
    if (editBtn) editBtn.onclick = closeBigSummaryModal;
    if (modalResetBtn) {
      modalResetBtn.onclick = function () {
        foldPageSummaryAndReset();
      };
    }
    if (modalQueueSaveBtn) {
      modalQueueSaveBtn.onclick = function () {
        const entry = captureCurrentSheetToQueue();
        if (entry) {
          foldPageSummaryAndReset(`📖 Saved Sheet #${entry.sheetNo} • Next Paper Ready`);
        }
      };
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

  function createQuickNumButton(val, isHalf, isSelected, onClickFn) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className =
      `quick-num-btn style-${currentPadStyle}` +
      (isHalf ? " is-half" : "") +
      (isSelected ? " is-selected" : "");
    btn.setAttribute("data-mark-val", String(val));

    if (currentPadStyle === "duck") {
      btn.innerHTML =
        '<svg class="quick-shape-svg" viewBox="0 0 88 72" aria-hidden="true">' +
        '<path class="duck-body" d="M27,9 C35,9 41,15 41,23 C41,26 40,29 38,31 C45,29 56,30 63,34 C69,37 74,31 79,24 C81,22 83,24 82,29 C80,38 77,46 72,53 C66,62 54,66 41,66 C25,66 15,57 15,44 C15,38 17,33 20,29 C16,26 14,21 15,17 C16,12 21,9 27,9 Z" fill="' +
        (isHalf ? "#fef08a" : "#fde047") +
        '" stroke="' +
        (isHalf ? "#e11d48" : "#ca8a04") +
        '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M36,41 C45,38 56,41 60,48 C54,53 42,53 35,48 Z" fill="#fef9c3" opacity="0.6"/>' +
        '<path d="M16,18 Q4,17 5,22 Q6,26 17,24 Z" fill="#f97316" stroke="#c2410c" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<circle cx="27" cy="24" r="2.8" fill="#fb7185" opacity="0.55"/>' +
        '<circle cx="24" cy="18" r="2.6" fill="#0f172a"/>' +
        '<circle cx="23.2" cy="17.1" r="0.9" fill="#ffffff"/>' +
        "</svg>";
      const valSpan = document.createElement("span");
      valSpan.className = "quick-shape-val";
      valSpan.textContent = String(val);
      btn.appendChild(valSpan);
    } else if (currentPadStyle === "star") {
      btn.innerHTML =
        '<svg class="quick-shape-svg" viewBox="0 0 68 68" aria-hidden="true">' +
        '<polygon class="star-poly" points="34,4 42.5,22.5 63,25 48,39 51.8,59.5 34,49.5 16.2,59.5 20,39 5,25 25.5,22.5" fill="' +
        (isHalf ? "#ffe4e6" : "#fde047") +
        '" stroke="' +
        (isHalf ? "#e11d48" : "#d97706") +
        '" stroke-width="3" stroke-linejoin="round"/>' +
        "</svg>";
      const valSpan = document.createElement("span");
      valSpan.className = "quick-shape-val";
      valSpan.textContent = String(val);
      btn.appendChild(valSpan);
    } else {
      btn.textContent = String(val);
    }

    btn.onclick = onClickFn;
    return btn;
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

    const padHeader = document.createElement("div");
    padHeader.className = "quick-pad-header";

    const label = document.createElement("span");
    label.className = "quick-pad-label";
    label.textContent = `Tap mark for ${qName}:`;
    padHeader.appendChild(label);

    const stylePicker = document.createElement("div");
    stylePicker.className = "quick-style-picker";
    const styleTitle = document.createElement("span");
    styleTitle.className = "quick-style-title";
    styleTitle.textContent = "Button:";
    stylePicker.appendChild(styleTitle);

    PAD_STYLES.forEach((st) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "quick-style-chip" + (currentPadStyle === st.id ? " active" : "");
      chip.setAttribute("data-pad-style", st.id);
      chip.textContent = `${st.icon} ${st.label}`;
      chip.onclick = function () {
        currentPadStyle = st.id;
        savePadStyle(st.id);
        renderQuickPad();
      };
      stylePicker.appendChild(chip);
    });
    padHeader.appendChild(stylePicker);
    quickPadEl.appendChild(padHeader);

    if (maxNum <= 10) {
      const stepsCount = Math.round(maxNum * 2);
      for (let s = 0; s <= stepsCount; s++) {
        const val = s / 2;
        const btn = createQuickNumButton(
          val,
          s % 2 === 1,
          currentVal !== null && currentVal === val,
          function () {
            applyMarkToCurrentRow(val);
          }
        );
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
        const btn = createQuickNumButton(
          val,
          val % 1 !== 0,
          currentVal !== null && currentVal === val,
          function () {
            halfToggleActive = false;
            applyMarkToCurrentRow(val);
          }
        );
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

    const homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.id = "quickHomeBtn";
    homeBtn.className = "quick-ctrl-btn quick-btn-home";
    homeBtn.innerHTML = "🏠 Home";
    homeBtn.title = "Go to CO-MASTER Home Page";
    homeBtn.onclick = function () {
      window.location.href = "index.html";
    };

    controls.appendChild(backBtn);
    controls.appendChild(skipBtn);
    controls.appendChild(clearBtn);
    controls.appendChild(resetBtn);
    controls.appendChild(summaryBtn);
    controls.appendChild(homeBtn);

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
    } else {
      const quickSaveSheetBtn = document.createElement("button");
      quickSaveSheetBtn.type = "button";
      quickSaveSheetBtn.id = "quickSaveSheetBtn";
      quickSaveSheetBtn.className = "quick-ctrl-btn quick-btn-submit";
      quickSaveSheetBtn.innerHTML = "💾 Save Sheet";
      quickSaveSheetBtn.title = "Save current sheet to Blind Queue & reset for next paper";
      quickSaveSheetBtn.onclick = function () {
        const entry = captureCurrentSheetToQueue();
        if (entry) {
          resetAllMarksInBar();
          setStatus(`Saved Sheet #${entry.sheetNo}! Ready for next paper.`, "success");
        }
      };
      controls.appendChild(quickSaveSheetBtn);

      queueBtn = document.createElement("button");
      queueBtn.type = "button";
      queueBtn.id = "quickQueueBtn";
      queueBtn.className = "quick-ctrl-btn quick-btn-queue";
      queueBtn.title = "View Blind Checked Sheets, enter UIDs & export CSV/Excel";
      queueBtn.onclick = openBlindQueueModal;
      updateQueueButtonLabel();
      controls.appendChild(queueBtn);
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
      setTimeout(function () {
        syncWithTable();
        restoreMarksAfterLiveReload();
      }, 45);
    });
    syncWithTable();
    initPage2LiveBlueprintSync();
  }

  const LIVE_RTDB_URL = "https://co-master-default-rtdb.asia-southeast1.firebasedatabase.app";
  let p2LiveIgnoredToken = "";
  let p2LiveEs = null;
  let p2LivePoll = null;

  function getP2LivePageId() {
    try {
      const qsPid = new URLSearchParams(window.location.search).get("pageId");
      if (qsPid) return qsPid;
    } catch (e) {}
    if (typeof PAGE_ID !== "undefined" && PAGE_ID) return String(PAGE_ID);
    const fname = (location.pathname.split("/").pop() || "").toLowerCase();
    if (fname === "est_co_calc.html") return "WL3";
    if (fname === "mst_co_calc.html") return "WL1";
    return "";
  }

  function readP2ViewerSession() {
    const pid = getP2LivePageId();
    if (!pid) return null;
    try {
      const raw = JSON.parse(localStorage.getItem("comaster_live_bp_" + pid) || "null");
      if (raw && raw.mode === "viewer" && raw.roomId) {
        return raw;
      }
    } catch (e) {}
    return null;
  }

  function parseBpTokenParts(token, qList) {
    if (!token || !token.startsWith("v1.")) return null;
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const marksArr = parts[1].split("-").map((n) => parseInt(n, 10));
    const cosArr = parts[2].split("-").map((n) => parseInt(n, 10));
    const len = marksArr.length;
    if (cosArr.length !== len) return null;
    const questions =
      Array.isArray(qList) && qList.length === len
        ? qList
        : Array.from({ length: len }, (_, i) => `Q${i + 1}`);
    const marks = {};
    const cos = {};
    const weights = { CO1: 0, CO2: 0, CO3: 0, CO4: 0, CO5: 0 };
    questions.forEach((q, idx) => {
      const m = Number.isFinite(marksArr[idx]) ? marksArr[idx] : 0;
      marks[q] = m;
      const cIdx = cosArr[idx];
      if (cIdx >= 1 && cIdx <= 5) {
        const coName = `CO${cIdx}`;
        cos[q] = coName;
        weights[coName] += m;
      }
    });
    return { questions, marks, cos, weights };
  }

  function buildLocalTokenFromStorage(sess) {
    const pid = getP2LivePageId();
    const qs = Array.isArray(sess.questions) && sess.questions.length ? sess.questions : ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7", "Q8", "Q9", "Q10", "Q11", "Q12", "Q13"];
    let qMarks = {};
    let selCOs = {};
    try {
      if (sess.storageMode === "bundle") {
        const bundle = JSON.parse(localStorage.getItem(pid) || "{}") || {};
        qMarks = bundle.questionMarks || {};
        selCOs = bundle.selectedCOs || {};
      } else {
        qMarks = JSON.parse(localStorage.getItem(`questionMarks_${pid}`) || "{}") || {};
        selCOs = JSON.parse(localStorage.getItem(`selectedCOs_${pid}`) || "{}") || {};
      }
    } catch (e) {}
    const mPart = qs.map((q) => (qMarks[q] !== undefined ? qMarks[q] : 0)).join("-");
    const cPart = qs
      .map((q) => {
        const m = String(selCOs[q] || "").match(/^CO([1-5])$/);
        return m ? m[1] : "0";
      })
      .join("-");
    return `v1.${mPart}.${cPart}`;
  }

  function computeBpChanges(oldToken, newToken, qList) {
    const oldParsed = parseBpTokenParts(oldToken, qList);
    const newParsed = parseBpTokenParts(newToken, qList);
    if (!newParsed) return ["Blueprint updated by Host"];
    if (!oldParsed) return ["Question paper COs / max marks updated"];
    const diffs = [];
    newParsed.questions.forEach((q) => {
      const oCo = oldParsed.cos[q] || "None";
      const nCo = newParsed.cos[q] || "None";
      const oM = oldParsed.marks[q] ?? 0;
      const nM = newParsed.marks[q] ?? 0;
      if (oCo !== nCo && oM !== nM) {
        diffs.push(`${q}: ${oCo}→${nCo}, Max ${oM}→${nM}`);
      } else if (oCo !== nCo) {
        diffs.push(`${q}: ${oCo} → ${nCo}`);
      } else if (oM !== nM) {
        diffs.push(`${q}: Max ${oM} → ${nM}`);
      }
    });
    return diffs.length ? diffs : ["Blueprint updated by Host"];
  }

  function applyLiveUpdateAndReload(remoteToken, sess) {
    const pid = getP2LivePageId();
    const parsed = parseBpTokenParts(remoteToken, sess.questions);
    if (!parsed) return;

    // Save currently typed student marks on Page 2 so nothing is lost on recalculation
    const savedInputs = {};
    getEditableInputs().forEach((inp) => {
      if (inp.value !== "") {
        const qKey = inp.id.replace("_marks", "");
        const newMax = parsed.marks[qKey];
        let valNum = Number(inp.value);
        if (!Number.isNaN(valNum) && typeof newMax === "number" && valNum > newMax) {
          valNum = newMax;
        }
        savedInputs[inp.id] = Number.isNaN(valNum) ? inp.value : String(valNum);
      }
    });
    try {
      sessionStorage.setItem(
        "comaster_restore_marks_" + pid,
        JSON.stringify({ values: savedInputs, activeIndex })
      );
    } catch (e) {}

    if (sess.storageMode === "bundle") {
      const existing = JSON.parse(localStorage.getItem(pid) || "{}") || {};
      existing.selectedCOs = parsed.cos;
      existing.questionMarks = parsed.marks;
      existing.coWeights = parsed.weights;
      existing.questionOrder = parsed.questions;
      localStorage.setItem(pid, JSON.stringify(existing));
    } else {
      localStorage.setItem(`selectedCOs_${pid}`, JSON.stringify(parsed.cos));
      localStorage.setItem(`questionMarks_${pid}`, JSON.stringify(parsed.marks));
      localStorage.setItem(`coWeights_${pid}`, JSON.stringify(parsed.weights));
      const usedCOs = Object.keys(parsed.weights).filter((c) => parsed.weights[c] > 0);
      localStorage.setItem("usedCOs", JSON.stringify(usedCOs));
    }

    sess.lastToken = remoteToken;
    try {
      localStorage.setItem("comaster_live_bp_" + pid, JSON.stringify(sess));
    } catch (e) {}

    window.location.reload();
  }

  function restoreMarksAfterLiveReload() {
    const pid = getP2LivePageId();
    if (!pid) return;
    let raw = null;
    try {
      raw = sessionStorage.getItem("comaster_restore_marks_" + pid);
      if (raw) sessionStorage.removeItem("comaster_restore_marks_" + pid);
    } catch (e) {}
    if (!raw) return;

    try {
      const data = JSON.parse(raw);
      const vals = data.values || {};
      let restoredCount = 0;
      Object.keys(vals).forEach((id) => {
        const inp = document.getElementById(id);
        if (inp) {
          inp.value = vals[id];
          restoredCount++;
        }
      });
      if (typeof window.updateCOMarks === "function") {
        window.updateCOMarks();
      }
      if (typeof data.activeIndex === "number") {
        activeIndex = data.activeIndex;
      }
      promptForCurrentRow(
        restoredCount > 0 ? "Blueprint updated & marks recalculated" : "Blueprint updated by Host",
        false
      );
    } catch (e) {}
  }

  function showPage2LiveUpdatePrompt(remoteObj, sess) {
    if (!remoteObj || typeof remoteObj.token !== "string") return;
    const currentToken = sess.lastToken || buildLocalTokenFromStorage(sess);
    if (remoteObj.token === currentToken || remoteObj.token === p2LiveIgnoredToken) return;

    const diffs = computeBpChanges(currentToken, remoteObj.token, sess.questions);
    const parentTarget = barEl && barEl.parentNode ? barEl.parentNode : document.body;
    let alertBox = document.getElementById("bpPage2UpdateBanner");
    if (!alertBox) {
      alertBox = document.createElement("div");
      alertBox.id = "bpPage2UpdateBanner";
      alertBox.className = "bp-p2-alert";
      if (barEl && barEl.parentNode) {
        barEl.parentNode.insertBefore(alertBox, barEl);
      } else {
        parentTarget.insertBefore(alertBox, parentTarget.firstChild);
      }
    }

    const diffPillsHtml = diffs
      .map((d) => `<span class="bp-p2-diff-chip">${d}</span>`)
      .join("");

    alertBox.innerHTML = `
      <div class="bp-p2-alert-title">
        <span>🔔 Host Changed Blueprint (Room: ${sess.roomId})</span>
      </div>
      <div style="font-size:13px;font-weight:600;">Changes detected while you are calculating. Accept to update COs &amp; recalculate totals?</div>
      <div class="bp-p2-diff-list">${diffPillsHtml}</div>
      <div class="bp-p2-alert-actions">
        <button type="button" class="bp-p2-accept" id="bpP2AcceptBtn">✔ Accept &amp; Update Calculation</button>
        <button type="button" class="bp-p2-ignore" id="bpP2IgnoreBtn">✖ Keep Current (Ignore)</button>
        <button type="button" class="bp-p2-unlink" id="bpP2UnlinkBtn">Unlink Live Sync</button>
      </div>
    `;

    document.getElementById("bpP2AcceptBtn").onclick = function () {
      applyLiveUpdateAndReload(remoteObj.token, sess);
    };
    document.getElementById("bpP2IgnoreBtn").onclick = function () {
      p2LiveIgnoredToken = remoteObj.token;
      alertBox.remove();
    };
    document.getElementById("bpP2UnlinkBtn").onclick = function () {
      if (p2LiveEs) {
        try { p2LiveEs.close(); } catch (e) {}
      }
      if (p2LivePoll) clearInterval(p2LivePoll);
      try {
        localStorage.removeItem("comaster_live_bp_" + getP2LivePageId());
      } catch (e) {}
      const chip = document.getElementById("bpP2RoomChip");
      if (chip) chip.remove();
      alertBox.remove();
    };
  }

  function initPage2LiveBlueprintSync() {
    const sess = readP2ViewerSession();
    if (!sess) return; // General users & Host never subscribe or see alerts here

    // Show subtle indicator chip inside #quickMarksBar info area
    if (barEl && !document.getElementById("bpP2RoomChip")) {
      const chip = document.createElement("div");
      chip.id = "bpP2RoomChip";
      chip.className = "bp-p2-room-chip";
      chip.textContent = `🔵 Live Shared Room: ${sess.roomId} • Watching for Host changes`;
      const infoBox = barEl.querySelector(".quick-marks-info");
      if (infoBox) infoBox.appendChild(chip);
    }

    const url = `${LIVE_RTDB_URL}/blueprints/${encodeURIComponent(sess.roomId)}.json`;
    const checkNow = () => {
      const latestSess = readP2ViewerSession();
      if (!latestSess) return;
      fetch(`${url}?t=${Date.now()}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => showPage2LiveUpdatePrompt(data, latestSess))
        .catch(() => {});
    };

    checkNow();

    if (typeof window.EventSource === "function") {
      try {
        p2LiveEs = new EventSource(url);
        p2LiveEs.addEventListener("put", function (ev) {
          try {
            const parsed = JSON.parse(ev.data);
            const latestSess = readP2ViewerSession();
            if (latestSess && parsed && parsed.path === "/" && parsed.data) {
              showPage2LiveUpdatePrompt(parsed.data, latestSess);
            }
          } catch (e) {}
        });
        p2LiveEs.addEventListener("patch", checkNow);
        p2LiveEs.onerror = function () {
          if (!p2LivePoll) {
            p2LivePoll = setInterval(checkNow, 4000);
          }
        };
        return;
      } catch (e) {}
    }

    p2LivePoll = setInterval(checkNow, 4000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", createQuickMarksBar);
  } else {
    createQuickMarksBar();
  }
})();
