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

  function foldPageSummaryAndReset() {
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
    toast.textContent = "📖 Page Turned • Ready for Next Paper";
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
      modalResetBtn.onclick = foldPageSummaryAndReset;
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
