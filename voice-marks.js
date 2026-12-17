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

  const KEYPAD_POS_KEY = "comaster_keypad_pos_v1";
  const KEYPAD_POSITIONS = [
    { id: "bottom", icon: "⬇", label: "Lower" },
    { id: "top", icon: "⬆", label: "Top" },
    { id: "middle", icon: "↕", label: "Middle" }
  ];

  function getSavedKeypadPos() {
    try {
      const saved = localStorage.getItem(KEYPAD_POS_KEY);
      if (saved && KEYPAD_POSITIONS.some((p) => p.id === saved)) return saved;
    } catch (e) {}
    return "bottom";
  }

  function saveKeypadPos(pos) {
    try {
      localStorage.setItem(KEYPAD_POS_KEY, pos);
    } catch (e) {}
  }

  let currentKeypadPos = getSavedKeypadPos();

  const VIEW_MODE_KEY = "comaster_calc_view_v1";
  function getSavedViewMode() {
    try {
      const saved = localStorage.getItem(VIEW_MODE_KEY);
      if (saved === "tv" || saved === "table") return saved;
    } catch (e) {}
    return "tv";
  }
  function saveViewMode(mode) {
    try {
      localStorage.setItem(VIEW_MODE_KEY, mode);
    } catch (e) {}
  }
  let currentViewMode = getSavedViewMode();

  let shellEl = null;
  let lcdWrapEl = null;
  let screenSlotEl = null;
  let tvScreenEl = null;
  let tvBadgeEl = null;
  let tvMainMsgEl = null;
  let tvSubMsgEl = null;
  let tvQStripEl = null;
  let tvTotalValEl = null;
  let tvTotalDenomEl = null;
  let tvFilledPillEl = null;
  let tvCoListEl = null;
  let tvRoomChipSlot = null;
  let lastAddedEntry = null;
  let topRowEl = null;
  let barEl = null;
  let scrollBoxEl = null;
  let statusEl = null;
  let hintEl = null;
  let lcdTotalEl = null;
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
      /* Real Calculator Shell wrapping LCD Header, Screen/TV & Movable Keypad (Top / Middle / Lower) */
      .calc-shell-box,
      .calc-lcd-wrap,
      .calc-lcd-header,
      .calc-screen-slot,
      .calc-tv-screen,
      .quick-table-scroll,
      .quick-marks-bar {
        box-sizing: border-box;
        min-width: 0;
        max-width: 100%;
      }
      #calcShellBox[data-view-mode="tv"]:not([data-keypad-pos="middle"]) .calc-lcd-wrap {
        display: none;
      }
      #calcShellBox[data-view-mode="tv"] .quick-table-scroll {
        display: none !important;
      }
      #calcShellBox[data-view-mode="table"] .calc-tv-screen {
        display: none !important;
      }
      .calc-tv-screen {
        display: flex;
        flex-direction: column;
        background: radial-gradient(circle at 22% 18%, #102a43 0%, #091526 58%, #050c17 100%);
        border: 3.5px solid #334155;
        border-radius: 16px;
        overflow: hidden;
        box-shadow:
          inset 0 0 32px rgba(56, 189, 248, 0.14),
          0 10px 26px rgba(15, 23, 42, 0.28);
        color: #f8fafc;
      }
      .calc-tv-topbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 7px 12px;
        background: rgba(15, 23, 42, 0.78);
        border-bottom: 1px solid rgba(148, 163, 184, 0.2);
      }
      .calc-tv-brand {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.08em;
        color: #94a3b8;
        text-transform: uppercase;
      }
      .calc-tv-live-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #22c55e;
        box-shadow: 0 0 8px #22c55e;
        display: inline-block;
      }
      .calc-view-toggle-btn {
        margin: 0 !important;
        padding: 4px 10px !important;
        font-size: 11.5px !important;
        font-weight: 800 !important;
        border-radius: 999px !important;
        border: 1px solid rgba(148, 163, 184, 0.45) !important;
        background: rgba(30, 41, 59, 0.9) !important;
        color: #e2e8f0 !important;
        cursor: pointer;
        transform: none !important;
        transition: all 0.14s ease;
      }
      .calc-view-toggle-btn:hover {
        background: #334155 !important;
        color: #fde047 !important;
      }
      .calc-tv-grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 190px;
        min-height: 185px;
      }
      .calc-tv-main {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 10px;
        padding: 14px 16px 12px;
        min-width: 0;
      }
      .calc-tv-badge {
        align-self: flex-start;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 11.5px;
        font-weight: 800;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        padding: 3px 10px;
        border-radius: 999px;
        background: rgba(56, 189, 248, 0.16);
        border: 1px solid rgba(56, 189, 248, 0.42);
        color: #7dd3fc;
      }
      .calc-tv-badge.tone-success {
        background: rgba(34, 197, 94, 0.18);
        border-color: rgba(74, 222, 128, 0.5);
        color: #4ade80;
      }
      .calc-tv-badge.tone-warn {
        background: rgba(245, 158, 11, 0.2);
        border-color: rgba(251, 191, 36, 0.55);
        color: #fbbf24;
      }
      @keyframes calcTvPop {
        0% { transform: scale(0.95); opacity: 0.55; }
        60% { transform: scale(1.03); opacity: 1; }
        100% { transform: scale(1); opacity: 1; }
      }
      .calc-tv-main-msg {
        font-size: clamp(22px, 3.2vw, 33px);
        font-weight: 900;
        line-height: 1.18;
        color: #ffffff;
        text-shadow: 0 2px 14px rgba(56, 189, 248, 0.25);
        word-break: break-word;
      }
      .calc-tv-main-msg.tone-success {
        color: #86efac;
        text-shadow: 0 2px 16px rgba(74, 222, 128, 0.3);
      }
      .calc-tv-main-msg.tone-warn {
        color: #fde047;
      }
      .calc-tv-main-msg.tv-pop {
        animation: calcTvPop 0.26s ease-out;
      }
      .calc-tv-sub-msg {
        font-size: 14px;
        font-weight: 700;
        color: #cbd5e1;
      }
      .calc-tv-q-strip {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
        padding-top: 8px;
        border-top: 1px dashed rgba(148, 163, 184, 0.22);
      }
      button.calc-tv-q-pill {
        margin: 0 !important;
        padding: 3px 7px !important;
        font-size: 11px !important;
        font-weight: 700 !important;
        border-radius: 7px !important;
        border: 1px solid rgba(148, 163, 184, 0.28) !important;
        background: rgba(15, 23, 42, 0.65) !important;
        color: #94a3b8 !important;
        cursor: pointer;
        transform: none !important;
        min-width: 0 !important;
        width: auto !important;
        flex: 0 0 auto !important;
        flex-shrink: 0 !important;
        white-space: nowrap !important;
      }
      button.calc-tv-q-pill.is-filled {
        background: rgba(22, 163, 74, 0.22) !important;
        border-color: rgba(74, 222, 128, 0.48) !important;
        color: #bbf7d0 !important;
      }
      button.calc-tv-q-pill.is-active {
        border-color: #facc15 !important;
        background: rgba(234, 179, 8, 0.22) !important;
        color: #fef08a !important;
        box-shadow: 0 0 0 1px rgba(250, 204, 21, 0.35);
      }
      .calc-tv-side {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 12px 10px;
        background: linear-gradient(180deg, rgba(15, 23, 42, 0.72) 0%, rgba(6, 20, 32, 0.92) 100%);
        border-left: 1.5px solid rgba(56, 189, 248, 0.28);
        text-align: center;
      }
      .calc-tv-side-label {
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 10.5px;
        font-weight: 800;
        letter-spacing: 0.08em;
        color: #7dd3fc;
        text-transform: uppercase;
      }
      .calc-tv-total-box {
        display: flex;
        align-items: baseline;
        justify-content: center;
        flex-wrap: wrap;
        gap: 3px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      }
      .calc-tv-total-val {
        font-size: clamp(28px, 4vw, 38px);
        font-weight: 900;
        line-height: 1;
        color: #fde047;
        text-shadow: 0 0 14px rgba(250, 204, 21, 0.35);
      }
      .calc-tv-total-denom {
        font-size: 14px;
        font-weight: 800;
        color: #94a3b8;
      }
      .calc-tv-filled-pill {
        font-size: 11px;
        font-weight: 700;
        color: #cbd5e1;
        background: rgba(51, 65, 85, 0.65);
        padding: 2px 8px;
        border-radius: 999px;
      }
      .calc-tv-co-mini {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 4px;
        margin-top: 2px;
      }
      .calc-tv-co-tag {
        font-size: 10.5px;
        font-weight: 800;
        padding: 2px 6px;
        border-radius: 6px;
        background: rgba(30, 41, 59, 0.9);
        border: 1px solid rgba(148, 163, 184, 0.25);
        color: #e2e8f0;
      }
      .calc-shell-box {
        display: flex;
        flex-direction: column;
        gap: 10px;
        background: linear-gradient(180deg, #e2e8f0 0%, #cbd5e1 100%);
        border: 2px solid #94a3b8;
        border-radius: 22px;
        padding: 12px;
        margin: 10px 0 14px;
        box-shadow:
          0 16px 34px rgba(15, 23, 42, 0.16),
          inset 0 2px 0 rgba(255, 255, 255, 0.85),
          inset 0 -3px 0 rgba(100, 116, 139, 0.35);
      }
      html[data-theme="dark"] #calcShellBox {
        background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%) !important;
        border-color: #334155 !important;
        box-shadow:
          0 16px 36px rgba(0, 0, 0, 0.45),
          inset 0 1px 0 rgba(255, 255, 255, 0.08),
          inset 0 -3px 0 rgba(0, 0, 0, 0.5) !important;
      }
      .calc-lcd-wrap {
        display: flex;
        flex-direction: column;
        background: #0b1324;
        border: 3px solid #334155;
        border-radius: 14px;
        padding: 6px;
        box-shadow: inset 0 3px 8px rgba(0, 0, 0, 0.35);
      }
      .calc-lcd-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 11px 10px;
        background: linear-gradient(135deg, #0f1c2e 0%, #112a26 100%);
        border: 1px solid rgba(52, 211, 153, 0.25);
        border-radius: 9px;
        margin-bottom: 0;
      }
      .calc-lcd-brand-row {
        display: flex;
        align-items: center;
        gap: 8px;
        width: 100%;
        justify-content: space-between;
        margin-bottom: 3px;
      }
      .calc-lcd-brand {
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 10.5px;
        font-weight: 800;
        letter-spacing: 0.1em;
        color: #94a3b8;
        text-transform: uppercase;
      }
      .calc-lcd-total {
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 14px;
        font-weight: 900;
        color: #fde047;
        background: rgba(15, 23, 42, 0.78);
        border: 1px solid rgba(250, 204, 21, 0.42);
        padding: 3px 10px;
        border-radius: 999px;
        letter-spacing: 0.03em;
        white-space: nowrap;
      }
      .quick-marks-bar {
        display: flex;
        flex-direction: column;
        gap: 10px;
        background: linear-gradient(180deg, #f8fafc 0%, #eef2f7 100%);
        border: 1.5px solid #cbd5e1;
        border-top: 3px solid #94a3b8;
        border-radius: 16px;
        padding: 12px 14px 14px;
        margin: 0;
        text-align: left;
        color: #1e293b;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 3px 8px rgba(15, 23, 42, 0.06);
      }
      html[data-theme="dark"] #calcShellBox .quick-marks-bar {
        background: linear-gradient(180deg, #162032 0%, #0f172a 100%) !important;
        border-color: #334155 !important;
        border-top-color: #475569 !important;
        color: #f8fafc !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05) !important;
      }
      /* Hide old CO pill cards (#coMarksContainer); TV screen side panel & Summary modal already display live COs */
      #coMarksContainer {
        display: none !important;
      }
      /* Separate Actions & Packet Controls Block placed right below #calcShellBox */
      .calc-controls-block {
        box-sizing: border-box;
        width: 100%;
        max-width: 100%;
        background: linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%);
        border: 2px solid #cbd5e1;
        border-radius: 18px;
        padding: 13px 14px;
        margin: 12px 0 14px;
        box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
      }
      html[data-theme="dark"] #calcControlsBlock {
        background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%) !important;
        border-color: #334155 !important;
        box-shadow: 0 10px 24px rgba(0, 0, 0, 0.4) !important;
      }
      .quick-top-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 6px;
      }
      .quick-marks-controls {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 7px;
        width: 100%;
      }
      .calc-controls-block button.quick-ctrl-btn,
      .quick-marks-bar button.quick-ctrl-btn {
        margin: 0 !important;
        padding: 8px 12px !important;
        font-size: 13.5px !important;
        font-weight: 800 !important;
        border-radius: 10px !important;
        border: 1px solid rgba(15, 23, 42, 0.14) !important;
        border-bottom: 3px solid rgba(15, 23, 42, 0.25) !important;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        transition: transform 0.1s ease, filter 0.15s ease;
        transform: none !important;
      }
      .calc-controls-block button.quick-ctrl-btn:active,
      .quick-marks-bar button.quick-ctrl-btn:active {
        transform: translateY(1.5px) !important;
        border-bottom-width: 1.5px !important;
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
        min-width: 200px;
      }
      html #calcShellBox .calc-lcd-header .quick-status-text {
        font-size: 16.5px;
        font-weight: 800;
        color: #f8fafc !important;
      }
      html #calcShellBox .calc-lcd-header .quick-status-text.warn {
        color: #fbbf24 !important;
      }
      html #calcShellBox .calc-lcd-header .quick-status-text.success {
        color: #4ade80 !important;
      }
      html #calcShellBox .calc-lcd-header .quick-hint-text {
        font-size: 12px;
        color: #94a3b8 !important;
      }
      .quick-pad-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 10px;
        padding: 10px 4px 2px;
        border-top: 1.5px dashed #cbd5e1;
      }
      html[data-theme="dark"] #calcShellBox .quick-pad-row {
        border-top-color: #334155 !important;
      }
      .calc-shell-box[data-keypad-pos="bottom"] .quick-pad-row {
        border-top: none;
        border-bottom: 1.5px dashed #cbd5e1;
        padding: 2px 4px 10px;
      }
      html[data-theme="dark"] #calcShellBox[data-keypad-pos="bottom"] .quick-pad-row {
        border-bottom-color: #334155 !important;
      }
      html[data-theme="dark"] #calcShellBox .quick-pad-label {
        color: #f8fafc !important;
      }
      html[data-theme="dark"] #calcShellBox .quick-style-picker {
        background: #0f172a !important;
        border-color: #334155 !important;
      }
      html[data-theme="dark"] #calcShellBox .quick-style-title {
        color: #94a3b8 !important;
      }
      html[data-theme="dark"] #calcShellBox button.quick-style-chip {
        color: #cbd5e1 !important;
      }
      html[data-theme="dark"] #calcShellBox button.quick-style-chip.active {
        background: #fde047 !important;
        color: #0f172a !important;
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
      .quick-pickers-wrap {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-end;
        gap: 6px;
        max-width: 100%;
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
        max-width: 100%;
      }
      .quick-style-title {
        font-size: 11.5px;
        font-weight: 700;
        color: #475569;
        padding: 0 4px;
      }
      .quick-style-select {
        margin: 0 !important;
        padding: 4px 10px !important;
        font-size: 12.5px !important;
        font-weight: 800 !important;
        border-radius: 999px !important;
        border: 1px solid #cbd5e1 !important;
        background: #ffffff !important;
        color: #0f172a !important;
        cursor: pointer;
        outline: none;
        min-height: 28px;
      }
      html[data-theme="dark"] #calcShellBox .quick-style-select {
        background: #1e293b !important;
        color: #fde047 !important;
        border-color: #475569 !important;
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
        min-width: 72px;
        padding: 15px 20px !important;
        font-size: 21px !important;
        font-weight: 800 !important;
        border-radius: 13px !important;
        border: 2px solid #cbd5e1 !important;
        background: #ffffff !important;
        color: #0f172a !important;
        cursor: pointer;
        transition: transform 0.14s ease, filter 0.14s ease, background 0.14s ease;
        transform: none !important;
        box-shadow: 0 3px 8px rgba(15, 23, 42, 0.09);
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
        width: 68px !important;
        min-width: 68px !important;
        height: 68px !important;
        padding: 0 !important;
        font-size: 20px !important;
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
        min-width: 88px;
        width: 88px;
        height: 74px;
        border-radius: 0 !important;
        overflow: visible;
      }
      html .quick-marks-bar button.quick-num-btn.style-star,
      html[data-theme="dark"] .quick-marks-bar button.quick-num-btn.style-star {
        min-width: 78px;
        width: 78px;
        height: 78px;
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
        font-size: 18px;
        font-weight: 900;
        color: #0f172a;
        line-height: 1;
        pointer-events: none;
        text-shadow: 0 1px 0 rgba(255, 255, 255, 0.65);
      }
      .quick-marks-bar button.quick-num-btn.style-star .quick-shape-val {
        left: 50%;
        top: 54%;
        font-size: 18px;
      }
      .quick-marks-bar button.quick-num-btn.is-half .quick-shape-val {
        color: #be123c;
        font-size: 16px;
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

      /* Tactile 3D key depth for calculator buttons */
      .quick-marks-bar button.quick-num-btn.style-box {
        border-bottom: 4px solid #94a3b8 !important;
      }
      .quick-marks-bar button.quick-num-btn:active {
        transform: translateY(2px) scale(0.97) !important;
      }

      /* Self-contained scrollable table screen inside calculator bezel */
      .quick-table-scroll {
        max-height: 295px;
        overflow-y: auto;
        overflow-x: auto;
        border: 2.5px solid #334155;
        border-radius: 13px;
        margin-top: 0;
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
        .container {
          box-sizing: border-box !important;
          width: 100% !important;
          max-width: 100% !important;
          padding: 8px 8px !important;
          margin: 6px auto !important;
          border-radius: 14px !important;
        }
        .calc-shell-box {
          padding: 7px;
          border-radius: 16px;
          gap: 7px;
          margin: 4px 0 8px;
        }
        .calc-lcd-wrap {
          padding: 5px;
          border-radius: 12px;
        }
        .calc-tv-screen {
          border-width: 2.5px;
          border-radius: 13px;
        }
        .calc-tv-topbar {
          padding: 5px 9px;
          gap: 6px;
        }
        .calc-tv-brand {
          font-size: 10px;
          letter-spacing: 0.05em;
        }
        .calc-view-toggle-btn {
          padding: 3px 8px !important;
          font-size: 10.5px !important;
        }
        .calc-tv-grid {
          grid-template-columns: minmax(0, 1fr) 98px;
          min-height: 118px;
        }
        .calc-tv-main {
          padding: 8px 9px 7px;
          gap: 6px;
        }
        .calc-tv-badge {
          font-size: 9.5px;
          padding: 2px 7px;
        }
        .calc-tv-main-msg {
          font-size: 17.5px;
        }
        .calc-tv-sub-msg {
          font-size: 11.5px;
        }
        .calc-tv-q-strip {
          flex-wrap: nowrap;
          overflow-x: auto;
          scrollbar-width: none;
          max-width: 100%;
          min-width: 0;
          padding-top: 6px;
          gap: 5px;
        }
        .calc-tv-q-strip::-webkit-scrollbar {
          display: none;
        }
        .calc-tv-side {
          padding: 8px 5px;
          gap: 4px;
        }
        .calc-tv-side-label {
          font-size: 9.5px;
        }
        .calc-tv-total-val {
          font-size: 22px;
        }
        .calc-tv-total-denom {
          font-size: 11px;
        }
        .calc-tv-filled-pill {
          font-size: 10px;
          padding: 2px 6px;
        }
        .calc-tv-co-mini {
          display: none;
        }
        button.calc-tv-q-pill {
          flex: 0 0 auto !important;
          flex-shrink: 0 !important;
          width: auto !important;
          white-space: nowrap !important;
          padding: 3px 7px !important;
          font-size: 10.5px !important;
        }
        .quick-pad-header {
          gap: 5px;
          margin-bottom: 2px;
        }
        .quick-pickers-wrap {
          width: 100%;
          flex-wrap: nowrap;
          justify-content: space-between;
          gap: 5px;
        }
        .quick-style-picker {
          flex: 1 1 0;
          min-width: 0;
          flex-wrap: nowrap;
          justify-content: space-between;
          padding: 3px 5px;
          gap: 3px;
        }
        .quick-style-title {
          font-size: 10px;
          padding: 0 2px;
          white-space: nowrap;
        }
        .quick-style-select {
          flex: 1;
          min-width: 0;
          font-size: 11px !important;
          padding: 3px 4px !important;
          min-height: 24px;
        }
        .calc-lcd-header {
          padding: 7px 9px;
          margin-bottom: 6px;
          gap: 4px;
        }
        .calc-lcd-total {
          font-size: 12px;
          padding: 2px 7px;
        }
        .quick-marks-bar {
          padding: 8px 8px 9px;
          gap: 7px;
          margin: 0;
          border-radius: 12px;
        }
        html #calcShellBox .calc-lcd-header .quick-status-text {
          font-size: 13.5px;
        }
        .quick-hint-text {
          display: none;
        }
        #calcControlsBlock,
        .calc-controls-block {
          padding: 9px 8px;
          border-radius: 14px;
          margin: 8px 0 10px;
        }
        #calcControlsBlock .quick-marks-controls,
        #calcShellBox .quick-marks-controls {
          display: grid !important;
          grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
          gap: 5px !important;
          width: 100% !important;
        }
        #calcControlsBlock button.quick-ctrl-btn,
        #calcControlsBlock .quick-packet-select,
        #calcShellBox .quick-marks-bar button.quick-ctrl-btn,
        #calcShellBox .quick-packet-select {
          width: 100% !important;
          min-width: 0 !important;
          justify-content: center !important;
          padding: 7px 4px !important;
          font-size: 11px !important;
          border-radius: 8px !important;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          box-sizing: border-box !important;
        }
        .quick-pad-row {
          gap: 9px;
          padding: 8px 0 4px;
        }
        .calc-shell-box[data-keypad-pos="bottom"] .quick-pad-row {
          padding: 2px 0 10px;
        }
        .quick-pad-label {
          font-size: 13.5px;
        }
        .quick-marks-bar button.quick-style-chip {
          padding: 3px 8px !important;
          font-size: 11px !important;
        }
        .quick-marks-bar button.quick-half-toggle {
          padding: 13px 16px !important;
          font-size: 17px !important;
        }
        .quick-marks-bar button.quick-num-btn.style-box {
          flex: 1 0 64px;
          max-width: 96px;
          min-width: 60px;
          padding: 14px 12px !important;
          font-size: 20px !important;
          border-radius: 13px !important;
        }
        html .quick-marks-bar button.quick-num-btn.style-duck,
        html[data-theme="dark"] .quick-marks-bar button.quick-num-btn.style-duck {
          width: 74px;
          min-width: 74px;
          height: 64px;
          padding: 0 !important;
        }
        html .quick-marks-bar button.quick-num-btn.style-coin,
        html[data-theme="dark"] .quick-marks-bar button.quick-num-btn.style-coin {
          width: 62px !important;
          min-width: 62px !important;
          height: 62px !important;
          font-size: 19px !important;
        }
        html .quick-marks-bar button.quick-num-btn.style-star,
        html[data-theme="dark"] .quick-marks-bar button.quick-num-btn.style-star {
          width: 68px;
          min-width: 68px;
          height: 68px;
          padding: 0 !important;
        }
        .quick-shape-val {
          font-size: 16px;
        }
        .quick-marks-bar button.quick-num-btn.is-half .quick-shape-val {
          font-size: 14px;
        }
        .quick-table-scroll {
          max-height: 205px;
        }
        #calcShellBox .quick-table-scroll table {
          width: 100% !important;
          table-layout: fixed !important;
        }
        #calcShellBox .quick-table-scroll th,
        #calcShellBox .quick-table-scroll td {
          padding: 6px 4px !important;
          font-size: 13px !important;
          word-wrap: break-word;
        }
        #calcShellBox .quick-table-scroll td input {
          width: 100% !important;
          min-width: 0 !important;
          max-width: 76px !important;
          padding: 4px 6px !important;
          box-sizing: border-box !important;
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
      .quick-packet-select {
        width: auto !important;
        min-width: 118px;
        margin: 0 !important;
        padding: 8px 10px !important;
        font-size: 13.5px !important;
        font-weight: 800 !important;
        border-radius: 8px !important;
        border: 1.5px solid #a5b4fc !important;
        background: #eef2ff !important;
        color: #312e81 !important;
        cursor: pointer;
      }
      html[data-theme="dark"] .quick-packet-select {
        background: #1e1b4b !important;
        color: #e0e7ff !important;
        border-color: #6366f1 !important;
      }
      .bq-filter-bar {
        padding: 10px 16px;
        background: #f8fafc;
        border-bottom: 1px solid #e2e8f0;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      html[data-theme="dark"] .bq-filter-bar {
        background: #0f172a;
        border-bottom-color: #334155;
      }
      .bq-filter-select {
        width: auto !important;
        min-width: 170px;
        margin: 0 !important;
        padding: 7px 10px !important;
        border-radius: 8px !important;
        border: 1.5px solid #cbd5e1 !important;
        font-size: 13px !important;
        font-weight: 700 !important;
        background: #ffffff !important;
        color: #0f172a !important;
      }
      html[data-theme="dark"] .bq-filter-select {
        background: #1e293b !important;
        color: #f8fafc !important;
        border-color: #475569 !important;
      }
      .bq-packet-badge {
        background: #4f46e5;
        color: #ffffff;
        font-size: 11.5px;
        font-weight: 800;
        padding: 2px 9px;
        border-radius: 999px;
      }
      .bq-sync-toggle-btn {
        margin: 0 !important;
        min-width: auto !important;
        padding: 7px 12px !important;
        font-size: 12.5px !important;
        font-weight: 700 !important;
        border-radius: 8px !important;
        border: 1.5px solid #0284c7 !important;
        background: #e0f2fe !important;
        color: #0369a1 !important;
        cursor: pointer;
        transform: none !important;
      }
      html[data-theme="dark"] .bq-sync-toggle-btn {
        background: #0c4a6e !important;
        color: #bae6fd !important;
        border-color: #38bdf8 !important;
      }
      .bq-transfer-panel {
        display: none;
        padding: 12px 16px;
        background: #f0f9ff;
        border-bottom: 1px solid #bae6fd;
        gap: 12px;
        flex-direction: column;
      }
      .bq-transfer-panel.open {
        display: flex;
      }
      html[data-theme="dark"] .bq-transfer-panel {
        background: #0f172a;
        border-bottom-color: #1e3a8a;
      }
      .bq-transfer-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
        gap: 10px;
      }
      .bq-transfer-box {
        background: #ffffff;
        border: 1.5px solid #cbd5e1;
        border-radius: 12px;
        padding: 10px 12px;
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      html[data-theme="dark"] .bq-transfer-box {
        background: #1e293b;
        border-color: #334155;
      }
      .bq-transfer-box h4 {
        margin: 0;
        font-size: 13px;
        font-weight: 800;
        color: #0f172a;
      }
      html[data-theme="dark"] .bq-transfer-box h4 {
        color: #f8fafc;
      }
      .bq-sync-code-pill {
        font-family: monospace;
        font-size: 18px;
        font-weight: 900;
        letter-spacing: 2px;
        background: #0f172a;
        color: #fde047;
        padding: 5px 12px;
        border-radius: 9px;
        text-align: center;
      }
      .bq-sync-qr {
        background: #ffffff;
        padding: 6px;
        border-radius: 9px;
        border: 1px solid #cbd5e1;
        width: 112px;
        height: 112px;
        margin: 0 auto;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .bq-sync-qr svg {
        width: 100%;
        height: 100%;
      }
      .bq-transfer-row {
        display: flex;
        gap: 6px;
        align-items: center;
        flex-wrap: wrap;
      }
      .bq-code-input {
        flex: 1;
        min-width: 110px;
        padding: 7px 9px !important;
        margin: 0 !important;
        border-radius: 8px;
        border: 1.5px solid #94a3b8;
        font-family: monospace;
        font-size: 13.5px !important;
        font-weight: 700;
        text-transform: uppercase;
      }
      .bq-tr-btn {
        margin: 0 !important;
        min-width: auto !important;
        padding: 7px 11px !important;
        border-radius: 8px !important;
        border: none !important;
        font-size: 12px !important;
        font-weight: 700 !important;
        cursor: pointer;
        transform: none !important;
        background: #0284c7 !important;
        color: #ffffff !important;
      }
      .bq-tr-btn.sec {
        background: #e2e8f0 !important;
        color: #0f172a !important;
      }
      .bq-tr-btn.grn {
        background: #16a34a !important;
        color: #ffffff !important;
      }
      html[data-theme="dark"] .bq-tr-btn.sec {
        background: #334155 !important;
        color: #f8fafc !important;
      }
      .bq-sync-msg {
        font-size: 11.5px;
        font-weight: 700;
        color: #0369a1;
      }
      html[data-theme="dark"] .bq-sync-msg {
        color: #7dd3fc;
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

  const QUEUE_PAGE_KEY =
    typeof PAGE_ID !== "undefined"
      ? String(PAGE_ID)
      : (new URLSearchParams(window.location.search).get("pageId") || location.pathname.split("/").pop());
  const QUEUE_KEY = "comaster_blind_queue_" + QUEUE_PAGE_KEY;
  const PACKET_KEY = "comaster_active_packet_" + QUEUE_PAGE_KEY;
  const MAX_PACKETS = 25;
  let queueBtn = null;
  let packetSelectEl = null;
  let queueModalEl = null;
  let modalPacketFilter = "all";

  function getActivePacket() {
    try {
      const saved = parseInt(localStorage.getItem(PACKET_KEY) || "1", 10);
      if (Number.isFinite(saved) && saved >= 1 && saved <= MAX_PACKETS) return saved;
    } catch (e) {}
    return 1;
  }

  function setActivePacket(num) {
    const p = Math.min(MAX_PACKETS, Math.max(1, parseInt(num, 10) || 1));
    try {
      localStorage.setItem(PACKET_KEY, String(p));
    } catch (e) {}
    refreshPacketAndQueueUI();
  }

  function getNextSheetNumForPacket(packetNo, queue) {
    const list = Array.isArray(queue) ? queue : loadBlindQueue();
    return (
      list
        .filter((item) => (Number(item.packetNo) || 1) === Number(packetNo))
        .reduce((m, item) => Math.max(m, Number(item.sheetNo) || 0), 0) + 1
    );
  }

  function loadBlindQueue() {
    try {
      const raw = JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch (e) {
      return [];
    }
  }

  const SYNC_CODE_KEY = "comaster_sync_code_" + QUEUE_PAGE_KEY;
  const AUTO_SYNC_KEY = "comaster_auto_sync_" + QUEUE_PAGE_KEY;
  let transferDrawerOpen = false;
  let syncStatusMessage = "";

  function getOrCreateSyncCode(forceNew) {
    try {
      if (!forceNew) {
        const saved = localStorage.getItem(SYNC_CODE_KEY);
        if (saved && /^CM-[A-Z0-9]{4,8}$/.test(saved)) return saved;
      }
      const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      let code = "CM-";
      for (let i = 0; i < 4; i++) {
        code += chars[Math.floor(Math.random() * chars.length)];
      }
      localStorage.setItem(SYNC_CODE_KEY, code);
      return code;
    } catch (e) {
      return "CM-4829";
    }
  }

  function isAutoSyncEnabled() {
    try {
      return localStorage.getItem(AUTO_SYNC_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function readBlueprintSnapshotForTransfer() {
    const pid = QUEUE_PAGE_KEY;
    try {
      if (pid === "page1" || pid === "page2") {
        return { storageMode: "bundle", bundle: JSON.parse(localStorage.getItem(pid) || "null") };
      }
      return {
        storageMode: "split",
        selectedCOs: JSON.parse(localStorage.getItem(`selectedCOs_${pid}`) || "null"),
        questionMarks: JSON.parse(localStorage.getItem(`questionMarks_${pid}`) || "null"),
        coWeights: JSON.parse(localStorage.getItem(`coWeights_${pid}`) || "null"),
        usedCOs: JSON.parse(localStorage.getItem("usedCOs") || "null")
      };
    } catch (e) {
      return null;
    }
  }

  function buildFullBackupObject() {
    return {
      version: 1,
      pageId: QUEUE_PAGE_KEY,
      activePacket: getActivePacket(),
      queue: loadBlindQueue(),
      blueprint: readBlueprintSnapshotForTransfer(),
      updatedAt: Date.now()
    };
  }

  function applyTransferData(payload) {
    if (!payload || !Array.isArray(payload.queue)) return { ok: false, hasBlueprint: false };
    const targetPid = payload.pageId || QUEUE_PAGE_KEY;
    const targetQueueKey = "comaster_blind_queue_" + targetPid;
    const targetPacketKey = "comaster_active_packet_" + targetPid;
    let appliedBlueprint = false;

    const writeSplitBlueprint = (pid, selCOs, qMarks, cWeights, usedList) => {
      localStorage.setItem(`selectedCOs_${pid}`, JSON.stringify(selCOs));
      localStorage.setItem(`questionMarks_${pid}`, JSON.stringify(qMarks));
      localStorage.setItem(`coWeights_${pid}`, JSON.stringify(cWeights));
      if (usedList) localStorage.setItem("usedCOs", JSON.stringify(usedList));
    };

    // 1. Restore from payload.blueprint if present and non-empty
    if (payload.blueprint) {
      try {
        if (payload.blueprint.storageMode === "bundle" && payload.blueprint.bundle && payload.blueprint.bundle.selectedCOs) {
          localStorage.setItem(targetPid, JSON.stringify(payload.blueprint.bundle));
          appliedBlueprint = Object.keys(payload.blueprint.bundle.selectedCOs).length > 0;
        } else if (
          payload.blueprint.storageMode === "split" &&
          payload.blueprint.selectedCOs &&
          Object.keys(payload.blueprint.selectedCOs).length > 0
        ) {
          writeSplitBlueprint(
            targetPid,
            payload.blueprint.selectedCOs,
            payload.blueprint.questionMarks || {},
            payload.blueprint.coWeights || { CO1: 0, CO2: 0, CO3: 0, CO4: 0, CO5: 0 },
            payload.blueprint.usedCOs
          );
          appliedBlueprint = true;
        }
      } catch (e) {}
    }

    // 2. Fallback: reconstruct complete COs & Max Marks directly from saved sheet qRows if blueprint was missing
    if (!appliedBlueprint && payload.queue.length > 0 && Array.isArray(payload.queue[0].qRows)) {
      try {
        const reconCOs = {};
        const reconMarks = {};
        const reconWeights = { CO1: 0, CO2: 0, CO3: 0, CO4: 0, CO5: 0 };
        const qOrder = [];
        payload.queue[0].qRows.forEach((r) => {
          if (!r || !r.q) return;
          qOrder.push(r.q);
          reconMarks[r.q] = Number(r.max) || 0;
          if (/^CO[1-5]$/i.test(String(r.co || ""))) {
            const coUpper = String(r.co).toUpperCase();
            reconCOs[r.q] = coUpper;
            reconWeights[coUpper] = (reconWeights[coUpper] || 0) + reconMarks[r.q];
          }
        });
        const usedList = Object.keys(reconWeights).filter((c) => reconWeights[c] > 0);
        if (Object.keys(reconCOs).length > 0) {
          if (targetPid === "page1" || targetPid === "page2") {
            localStorage.setItem(
              targetPid,
              JSON.stringify({
                selectedCOs: reconCOs,
                questionMarks: reconMarks,
                coWeights: reconWeights,
                questionOrder: qOrder,
                resetPressed: "false"
              })
            );
          } else {
            writeSplitBlueprint(targetPid, reconCOs, reconMarks, reconWeights, usedList);
          }
          appliedBlueprint = true;
        }
      } catch (e) {}
    }

    try {
      localStorage.setItem(targetQueueKey, JSON.stringify(payload.queue));
      if (payload.activePacket) {
        localStorage.setItem(targetPacketKey, String(payload.activePacket));
      }
      if (targetPid === QUEUE_PAGE_KEY) {
        if (payload.activePacket) setActivePacket(payload.activePacket);
        refreshPacketAndQueueUI(payload.queue);
      }
    } catch (e) {}
    return { ok: true, hasBlueprint: appliedBlueprint, targetPid };
  }

  let autoTransferTimer = null;
  function scheduleAutoTransferPush() {
    if (!isAutoSyncEnabled()) return;
    clearTimeout(autoTransferTimer);
    autoTransferTimer = setTimeout(function () {
      pushTransferToCloud(getOrCreateSyncCode(false), true);
    }, 500);
  }

  function pushTransferToCloud(code, silent) {
    const cleanCode = String(code || getOrCreateSyncCode(false)).trim().toUpperCase();
    const payload = buildFullBackupObject();
    return fetch(`${LIVE_RTDB_URL}/transfers/${encodeURIComponent(cleanCode)}.json`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then((res) => {
        if (!res.ok) throw new Error("HTTP " + res.status);
        if (!silent) {
          syncStatusMessage = `☁️ Saved ${payload.queue.length} sheet(s) & COs to Code ${cleanCode}!`;
          renderBlindQueueModal();
        }
        return true;
      })
      .catch(() => {
        if (!silent) {
          syncStatusMessage = "⚠️ Could not reach cloud sync. Try Download Backup (.json) instead.";
          renderBlindQueueModal();
        }
        return false;
      });
  }

  function getPage2UrlForPageId(pid) {
    if (pid === "WL3") return "EST_CO_Calc.html";
    if (pid === "WL1") return "MST_CO_Calc.html";
    if (pid === "page2") return "EST_CO_Calc_WL2.html?pageId=page2";
    if (pid === "page1") return "MST_CO_Calc_WL2.html?pageId=page1";
    return null;
  }

  function handleDecodedScannerText(rawText) {
    const txt = String(rawText || "").trim();
    if (!txt) return;
    try {
      if (txt.includes("?") && (txt.includes("live=") || txt.includes("bp="))) {
        window.location.href = txt;
        return;
      }
      if (txt.includes("sync=")) {
        const u = new URL(txt, window.location.href);
        const sc = (u.searchParams.get("sync") || "").trim().toUpperCase();
        if (sc) {
          pullTransferFromCloud(sc, true);
          return;
        }
      }
    } catch (e) {}
    const codeMatch = txt.toUpperCase().match(/CM-[A-Z0-9]{4,8}/);
    if (codeMatch) {
      pullTransferFromCloud(codeMatch[0], true);
      return;
    }
    syncStatusMessage = "❌ Unrecognized QR code. Scan a CO-MASTER Blueprint or Sync QR.";
    if (queueModalEl && queueModalEl.classList.contains("open")) renderBlindQueueModal();
  }

  function pullTransferFromCloud(codeInput) {
    const cleanCode = String(codeInput || "").trim().toUpperCase();
    if (!cleanCode) return Promise.resolve(false);
    return fetch(`${LIVE_RTDB_URL}/transfers/${encodeURIComponent(cleanCode)}.json?t=${Date.now()}`, {
      cache: "no-store"
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || !Array.isArray(data.queue)) {
          syncStatusMessage = `❌ No data found for Sync Code "${cleanCode}".`;
          if (queueModalEl && queueModalEl.classList.contains("open")) renderBlindQueueModal();
          return false;
        }
        const res = applyTransferData(data);
        const destPid = res.targetPid || QUEUE_PAGE_KEY;
        try {
          localStorage.setItem("comaster_sync_code_" + destPid, cleanCode);
          sessionStorage.setItem(
            "comaster_sync_toast_" + destPid,
            `☁️ Loaded ${data.queue.length} sheet(s) & all COs from ${cleanCode}!`
          );
        } catch (e) {}

        // Rebuild Page 2 table & CO cards immediately so all COs and Max Marks take effect
        if (destPid !== QUEUE_PAGE_KEY) {
          const destUrl = getPage2UrlForPageId(destPid);
          if (destUrl) {
            window.location.href = destUrl;
            return true;
          }
        }
        if (res.hasBlueprint) {
          window.location.reload();
          return true;
        }
        syncStatusMessage = `✔ Loaded ${data.queue.length} sheet(s) from ${cleanCode}!`;
        if (queueModalEl && queueModalEl.classList.contains("open")) {
          renderBlindQueueModal();
        }
        setStatus(syncStatusMessage, "success");
        return true;
      })
      .catch(() => {
        syncStatusMessage = "⚠️ Network error loading Sync Code.";
        if (queueModalEl && queueModalEl.classList.contains("open")) renderBlindQueueModal();
        return false;
      });
  }

  function checkUrlSyncParamOnStartup() {
    try {
      const params = new URLSearchParams(window.location.search);
      const syncCode = (params.get("sync") || "").trim().toUpperCase();
      if (!syncCode) return;
      params.delete("sync");
      const qs = params.toString();
      const cleanUrl = window.location.pathname + (qs ? "?" + qs : "") + window.location.hash;
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", cleanUrl);
      }
      pullTransferFromCloud(syncCode);
    } catch (e) {}
  }

  function saveBlindQueue(list) {
    try {
      localStorage.setItem(QUEUE_KEY, JSON.stringify(list));
    } catch (e) {}
    refreshPacketAndQueueUI(list);
    scheduleAutoTransferPush();
  }

  function refreshPacketAndQueueUI(listOverride) {
    const list = Array.isArray(listOverride) ? listOverride : loadBlindQueue();
    const activeP = getActivePacket();
    const counts = {};
    list.forEach((item) => {
      const pNo = Number(item.packetNo) || 1;
      counts[pNo] = (counts[pNo] || 0) + 1;
    });
    const activeCount = counts[activeP] || 0;

    if (packetSelectEl) {
      Array.from(packetSelectEl.options).forEach((opt) => {
        const pNum = Number(opt.value);
        const c = counts[pNum] || 0;
        opt.textContent = c > 0 ? `📦 Pkt ${pNum} (${c})` : `📦 Pkt ${pNum}`;
      });
      packetSelectEl.value = String(activeP);
    }
    if (queueBtn) {
      queueBtn.innerHTML = `📑 P${activeP}: ${activeCount} • All (${list.length})`;
    }
  }

  function updateQueueButtonLabel(countOverride) {
    refreshPacketAndQueueUI(typeof countOverride === "number" ? undefined : undefined);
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
    const packetNo = getActivePacket();
    const nextSheetNo = getNextSheetNumForPacket(packetNo, queue);
    const entry = {
      id: Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      packetNo,
      sheetNo: nextSheetNo,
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
    if (entry.packetNo) {
      setActivePacket(entry.packetNo);
    }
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
    promptForCurrentRow(`Loaded Packet ${entry.packetNo || 1} Sheet #${entry.sheetNo}`, true);
  }

  function buildQueueCsvAndTsv(queue) {
    const qNames = [];
    const coNames = ["CO1", "CO2", "CO3", "CO4", "CO5"];
    queue.forEach((entry) => {
      (entry.qRows || []).forEach((r) => {
        if (!qNames.includes(r.q)) qNames.push(r.q);
      });
    });
    const usedCOs = coNames.filter((co) => queue.some((item) => item.coSummary && item.coSummary[co]));
    const headers = [
      "Packet No",
      "Sheet #",
      "UID / Roll No",
      "Obtained",
      "Max Marks",
      "Percentage (%)",
      ...usedCOs,
      ...qNames
    ];

    const sorted = [...queue].sort((a, b) => {
      const pa = Number(a.packetNo) || 1;
      const pb = Number(b.packetNo) || 1;
      if (pa !== pb) return pa - pb;
      return (Number(a.sheetNo) || 0) - (Number(b.sheetNo) || 0);
    });

    const rows = sorted.map((item) => {
      const qMap = {};
      (item.qRows || []).forEach((r) => {
        qMap[r.q] = r.val === "" ? "" : r.val;
      });
      return [
        `Packet ${Number(item.packetNo) || 1}`,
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

    const fullQueue = loadBlindQueue();
    const packetCounts = {};
    fullQueue.forEach((item) => {
      const pNo = Number(item.packetNo) || 1;
      packetCounts[pNo] = (packetCounts[pNo] || 0) + 1;
    });

    const filteredQueue =
      modalPacketFilter === "all"
        ? fullQueue
        : fullQueue.filter((item) => String(Number(item.packetNo) || 1) === String(modalPacketFilter));

    const matchedCount = filteredQueue.filter((q) => (q.uid || "").trim() !== "").length;

    let filterOptsHtml = `<option value="all" ${modalPacketFilter === "all" ? "selected" : ""}>All Packets (${fullQueue.length})</option>`;
    for (let p = 1; p <= MAX_PACKETS; p++) {
      const c = packetCounts[p] || 0;
      filterOptsHtml += `<option value="${p}" ${String(modalPacketFilter) === String(p) ? "selected" : ""}>Packet ${p} (${c} sheets)</option>`;
    }

    const itemsHtml =
      filteredQueue.length === 0
        ? '<div class="bq-empty">No sheets saved for this selection yet.<br/>Select a Packet (1–25), check a paper, and tap <b>📑 Save &amp; Next</b> (or <b>💾 Save Sheet</b>).</div>'
        : filteredQueue
            .map((item) => {
              const pNo = Number(item.packetNo) || 1;
              const coLine = Object.keys(item.coSummary || {})
                .map((co) => `${co}: ${item.coSummary[co].obtained}/${item.coSummary[co].max}`)
                .join("  |  ");
              const uidVal = (item.uid || "").replace(/"/g, "&quot;");
              const isMatched = uidVal.trim() !== "";
              return `
                <div class="bq-item" data-qid="${item.id}">
                  <div class="bq-item-info">
                    <div class="bq-item-top">
                      <span class="bq-packet-badge">Packet ${pNo}</span>
                      <span class="bq-sheet-badge">Sheet #${item.sheetNo}</span>
                      <span class="bq-score-text">${item.totalText} (${item.pct}%)</span>
                    </div>
                    <div class="bq-co-line">${coLine || "No CO breakdown"}</div>
                  </div>
                  <div class="bq-item-right">
                    <input type="text" class="bq-uid-input ${isMatched ? "matched" : ""}" data-uid-id="${item.id}" value="${uidVal}" placeholder="Enter UID / Roll No..." />
                    <button type="button" class="bq-mini-btn bq-mini-load" data-load-id="${item.id}" title="Load into table">✏️ Load</button>
                    <button type="button" class="bq-mini-btn bq-mini-del" data-del-id="${item.id}" title="Remove sheet">🗑️</button>
                  </div>
                </div>
              `;
            })
            .join("");

    const syncCode = getOrCreateSyncCode(false);
    const autoSyncChecked = isAutoSyncEnabled() ? "checked" : "";
    const syncBaseUrl =
      window.location.protocol === "http:" || window.location.protocol === "https:"
        ? `${window.location.origin}${window.location.pathname}`
        : `https://co-calc.onrender.com/${window.location.pathname.split("/").pop() || "EST_CO_Calc.html"}`;
    const syncShareUrl = `${syncBaseUrl}?sync=${encodeURIComponent(syncCode)}`;

    queueModalEl.innerHTML = `
      <div class="bq-card">
        <div class="bq-head">
          <div>
            <h3>📑 Blind Checked Sheets (${filteredQueue.length})</h3>
            <div class="bq-head-sub" id="bqMatchedStats">${matchedCount} of ${filteredQueue.length} UIDs matched • Stored on this device</div>
          </div>
          <button type="button" class="bq-close-btn" id="bqCloseBtn">✕</button>
        </div>
        <div class="bq-filter-bar">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span style="font-size:12.5px;font-weight:700;">Packet:</span>
            <select class="bq-filter-select" id="bqPacketFilterSelect">${filterOptsHtml}</select>
          </div>
          <button type="button" class="bq-sync-toggle-btn" id="bqToggleTransferBtn">☁️ Move PC / Backup</button>
        </div>
        <div class="bq-transfer-panel ${transferDrawerOpen ? "open" : ""}" id="bqTransferPanel">
          <div class="bq-transfer-grid">
            <div class="bq-transfer-box">
              <h4>📤 Send to Another PC / Phone (No Login)</h4>
              <div class="bq-sync-code-pill" id="bqSyncCodePill">${syncCode}</div>
              <div class="bq-sync-qr" id="bqSyncQrBox"></div>
              <div class="bq-transfer-row">
                <button type="button" class="bq-tr-btn" id="bqUploadSyncBtn">☁️ Save to Code</button>
                <button type="button" class="bq-tr-btn sec" id="bqCopySyncLinkBtn">🔗 Copy Link</button>
                <button type="button" class="bq-tr-btn sec" id="bqNewCodeBtn">🔄 New</button>
              </div>
              <label style="font-size:11.5px;font-weight:600;display:flex;align-items:center;gap:6px;cursor:pointer;">
                <input type="checkbox" id="bqAutoSyncChk" ${autoSyncChecked} style="width:auto;margin:0;" />
                Auto-sync updates to ${syncCode}
              </label>
            </div>
            <div class="bq-transfer-box">
              <h4>📥 Load on New PC / Offline Backup</h4>
              <div class="bq-transfer-row">
                <input type="text" class="bq-code-input" id="bqPullCodeInput" placeholder="Enter Code (e.g. CM-4829)" />
                <button type="button" class="bq-tr-btn grn" id="bqPullCodeBtn">Load</button>
                <button type="button" class="bq-tr-btn" id="bqScanQrBtn" title="Open Mobile Camera QR Scanner">📷 Scan QR</button>
              </div>
              <div class="bq-transfer-row" style="margin-top:4px;padding-top:6px;border-top:1px dashed #cbd5e1;">
                <button type="button" class="bq-tr-btn sec" id="bqDownloadJsonBtn">💾 Backup (.json)</button>
                <button type="button" class="bq-tr-btn sec" id="bqRestoreJsonBtn">📂 Restore (.json)</button>
                <input type="file" id="bqRestoreFileInput" accept=".json,application/json" style="display:none;" />
              </div>
              ${syncStatusMessage ? `<div class="bq-sync-msg" id="bqSyncStatusMsg">${syncStatusMessage}</div>` : `<div class="bq-sync-msg" id="bqSyncStatusMsg">No password needed • Works on any PC or phone</div>`}
            </div>
          </div>
        </div>
        <div class="bq-list">${itemsHtml}</div>
        <div class="bq-foot">
          <button type="button" class="bq-foot-btn bq-clear-btn" id="bqClearAllBtn">🗑️ Clear ${modalPacketFilter === "all" ? "All" : "Packet " + modalPacketFilter}</button>
          <div class="bq-foot-actions">
            <button type="button" class="bq-foot-btn bq-copy-btn" id="bqCopyTsvBtn">📋 Copy for Excel</button>
            <button type="button" class="bq-foot-btn bq-csv-btn" id="bqDownloadCsvBtn">📥 Download CSV</button>
          </div>
        </div>
      </div>
    `;

    const qrBox = document.getElementById("bqSyncQrBox");
    if (qrBox && typeof window.__coMasterQr === "function") {
      try {
        const qr = window.__coMasterQr(0, "M");
        qr.addData(syncShareUrl);
        qr.make();
        qrBox.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 1, scalable: true });
      } catch (e) {}
    } else if (qrBox) {
      qrBox.textContent = syncCode;
    }

    document.getElementById("bqToggleTransferBtn").onclick = function () {
      transferDrawerOpen = !transferDrawerOpen;
      const panel = document.getElementById("bqTransferPanel");
      if (panel) panel.classList.toggle("open", transferDrawerOpen);
    };

    document.getElementById("bqUploadSyncBtn").onclick = function () {
      const btn = document.getElementById("bqUploadSyncBtn");
      btn.textContent = "Saving...";
      pushTransferToCloud(syncCode, false);
    };

    document.getElementById("bqCopySyncLinkBtn").onclick = function () {
      const btn = document.getElementById("bqCopySyncLinkBtn");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(syncShareUrl).then(() => {
          btn.textContent = "✔ Copied!";
          setTimeout(() => { btn.textContent = "🔗 Copy Link"; }, 1600);
        }).catch(() => {});
      }
    };

    document.getElementById("bqNewCodeBtn").onclick = function () {
      getOrCreateSyncCode(true);
      syncStatusMessage = "Generated new Transfer Code — click Save to Code to upload.";
      renderBlindQueueModal();
    };

    document.getElementById("bqAutoSyncChk").onchange = function (e) {
      try {
        if (e.target.checked) {
          localStorage.setItem(AUTO_SYNC_KEY, "1");
          pushTransferToCloud(syncCode, false);
        } else {
          localStorage.removeItem(AUTO_SYNC_KEY);
          syncStatusMessage = "Auto-sync paused.";
        }
      } catch (err) {}
    };

    document.getElementById("bqPullCodeBtn").onclick = function () {
      const codeVal = document.getElementById("bqPullCodeInput").value;
      pullTransferFromCloud(codeVal);
    };

    const scanQrBtn = document.getElementById("bqScanQrBtn");
    if (scanQrBtn) {
      scanQrBtn.onclick = function () {
        if (typeof window.openCoMasterQrScanner === "function") {
          window.openCoMasterQrScanner(handleDecodedScannerText);
        } else {
          alert("QR Scanner is loading — please refresh and try again.");
        }
      };
    }

    document.getElementById("bqDownloadJsonBtn").onclick = function () {
      const obj = buildFullBackupObject();
      const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `CO-MASTER_Backup_${QUEUE_PAGE_KEY}_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      syncStatusMessage = `💾 Saved backup file (${obj.queue.length} sheet(s)).`;
      const msgEl = document.getElementById("bqSyncStatusMsg");
      if (msgEl) msgEl.textContent = syncStatusMessage;
    };

    const fileInput = document.getElementById("bqRestoreFileInput");
    document.getElementById("bqRestoreJsonBtn").onclick = () => fileInput.click();
    fileInput.onchange = function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const parsed = JSON.parse(String(reader.result || ""));
          const res = applyTransferData(parsed);
          if (res && res.ok) {
            try {
              sessionStorage.setItem(
                "comaster_sync_toast_" + (res.targetPid || QUEUE_PAGE_KEY),
                `✔ Restored ${parsed.queue.length} sheet(s) & COs from backup file!`
              );
            } catch (err) {}
            if (res.hasBlueprint) {
              window.location.reload();
              return;
            }
            syncStatusMessage = `✔ Restored ${parsed.queue.length} sheet(s) from backup file!`;
            renderBlindQueueModal();
          } else {
            syncStatusMessage = "❌ Invalid backup JSON file.";
            const msgEl = document.getElementById("bqSyncStatusMsg");
            if (msgEl) msgEl.textContent = syncStatusMessage;
          }
        } catch (err) {
          syncStatusMessage = "❌ Could not parse backup JSON file.";
          const msgEl = document.getElementById("bqSyncStatusMsg");
          if (msgEl) msgEl.textContent = syncStatusMessage;
        }
      };
      reader.readAsText(file);
    };

    document.getElementById("bqCloseBtn").onclick = () => queueModalEl.classList.remove("open");

    const filterSel = document.getElementById("bqPacketFilterSelect");
    filterSel.onchange = function () {
      modalPacketFilter = filterSel.value;
      renderBlindQueueModal();
    };

    const uidInputs = Array.from(queueModalEl.querySelectorAll(".bq-uid-input"));
    uidInputs.forEach((inp, visIdx) => {
      inp.addEventListener("input", function () {
        const entryId = inp.getAttribute("data-uid-id");
        const qList = loadBlindQueue();
        const target = qList.find((x) => x.id === entryId);
        if (target) {
          target.uid = inp.value;
          saveBlindQueue(qList);
          inp.classList.toggle("matched", inp.value.trim() !== "");
          const statsEl = document.getElementById("bqMatchedStats");
          if (statsEl) {
            const visibleSubset =
              modalPacketFilter === "all"
                ? qList
                : qList.filter((item) => String(Number(item.packetNo) || 1) === String(modalPacketFilter));
            const mCount = visibleSubset.filter((x) => (x.uid || "").trim() !== "").length;
            statsEl.textContent = `${mCount} of ${visibleSubset.length} UIDs matched • Stored on this device`;
          }
        }
      });
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          if (uidInputs[visIdx + 1]) uidInputs[visIdx + 1].focus();
        }
      });
    });

    queueModalEl.querySelectorAll(".bq-mini-load").forEach((btn) => {
      btn.onclick = function () {
        const entryId = btn.getAttribute("data-load-id");
        const qList = loadBlindQueue();
        const target = qList.find((x) => x.id === entryId);
        if (target) {
          loadQueueEntryIntoTable(target);
          queueModalEl.classList.remove("open");
        }
      };
    });

    queueModalEl.querySelectorAll(".bq-mini-del").forEach((btn) => {
      btn.onclick = function () {
        const entryId = btn.getAttribute("data-del-id");
        const qList = loadBlindQueue().filter((x) => x.id !== entryId);
        saveBlindQueue(qList);
        renderBlindQueueModal();
      };
    });

    document.getElementById("bqClearAllBtn").onclick = function () {
      const qList = loadBlindQueue();
      if (filteredQueue.length === 0) return;
      const scopeLabel = modalPacketFilter === "all" ? `all ${qList.length} queued sheets` : `Packet ${modalPacketFilter} (${filteredQueue.length} sheets)`;
      if (confirm(`Clear ${scopeLabel}? Make sure you have exported CSV/Excel first.`)) {
        const nextList =
          modalPacketFilter === "all"
            ? []
            : qList.filter((item) => String(Number(item.packetNo) || 1) !== String(modalPacketFilter));
        saveBlindQueue(nextList);
        renderBlindQueueModal();
      }
    };

    const getLatestFiltered = () => {
      const fresh = loadBlindQueue();
      return modalPacketFilter === "all"
        ? fresh
        : fresh.filter((item) => String(Number(item.packetNo) || 1) === String(modalPacketFilter));
    };

    document.getElementById("bqCopyTsvBtn").onclick = function () {
      const latestFiltered = getLatestFiltered();
      if (latestFiltered.length === 0) return;
      const { tsv } = buildQueueCsvAndTsv(latestFiltered);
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
      const latestFiltered = getLatestFiltered();
      if (latestFiltered.length === 0) return;
      const { csv } = buildQueueCsvAndTsv(latestFiltered);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const pSuffix = modalPacketFilter === "all" ? "All_Packets" : `Packet_${modalPacketFilter}`;
      a.download = `CO-MASTER_${pSuffix}_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
  }

  function openBlindQueueModal() {
    modalPacketFilter = "all";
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
    const activePacketNo = getActivePacket();
    const nextSheetNum = getNextSheetNumForPacket(activePacketNo);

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
                : `<button type="button" class="big-eval-btn-save" id="bigEvalQueueSaveBtn">📑 Save P${activePacketNo} Sheet #${nextSheetNum} &amp; Next</button>`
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
          foldPageSummaryAndReset(`📖 Saved Packet ${entry.packetNo} • Sheet #${entry.sheetNo}`);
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

    const pickersWrap = document.createElement("div");
    pickersWrap.className = "quick-pickers-wrap";

    const posPicker = document.createElement("label");
    posPicker.className = "quick-style-picker quick-pos-picker";
    posPicker.setAttribute("for", "quickKeypadPosSelect");
    const posTitle = document.createElement("span");
    posTitle.className = "quick-style-title";
    posTitle.textContent = "Keypad:";
    posPicker.appendChild(posTitle);

    const posSelect = document.createElement("select");
    posSelect.id = "quickKeypadPosSelect";
    posSelect.className = "quick-style-select";
    posSelect.title = "Choose Keypad Position (Lower, Top, or Middle)";
    KEYPAD_POSITIONS.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = `${p.icon} ${p.label}`;
      if (currentKeypadPos === p.id) opt.selected = true;
      posSelect.appendChild(opt);
    });
    posSelect.onchange = function () {
      applyKeypadPosition(posSelect.value);
      renderQuickPad();
    };
    posPicker.appendChild(posSelect);
    pickersWrap.appendChild(posPicker);

    const stylePicker = document.createElement("label");
    stylePicker.className = "quick-style-picker";
    stylePicker.setAttribute("for", "quickPadStyleSelect");
    const styleTitle = document.createElement("span");
    styleTitle.className = "quick-style-title";
    styleTitle.textContent = "Button:";
    stylePicker.appendChild(styleTitle);

    const styleSelect = document.createElement("select");
    styleSelect.id = "quickPadStyleSelect";
    styleSelect.className = "quick-style-select";
    styleSelect.title = "Choose Mark Button Style";
    PAD_STYLES.forEach((st) => {
      const opt = document.createElement("option");
      opt.value = st.id;
      opt.textContent = `${st.icon} ${st.label}`;
      if (currentPadStyle === st.id) opt.selected = true;
      styleSelect.appendChild(opt);
    });
    styleSelect.onchange = function () {
      currentPadStyle = styleSelect.value;
      savePadStyle(styleSelect.value);
      renderQuickPad();
    };
    stylePicker.appendChild(styleSelect);
    pickersWrap.appendChild(stylePicker);
    padHeader.appendChild(pickersWrap);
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

  function renderTvQStrip() {
    if (!tvQStripEl) return;
    tvQStripEl.innerHTML = "";
    const inputs = getEditableInputs();
    inputs.forEach((inp, idx) => {
      const { qName } = getRowLabel(inp);
      const valStr = inp.value !== "" ? inp.value : "";
      const pill = document.createElement("button");
      pill.type = "button";
      pill.className =
        "calc-tv-q-pill" +
        (valStr !== "" ? " is-filled" : "") +
        (idx === activeIndex ? " is-active" : "");
      pill.textContent = valStr !== "" ? `${qName}:${valStr}` : qName;
      pill.title = `Jump to ${qName}`;
      pill.onclick = function () {
        activeIndex = idx;
        lastAddedEntry = null;
        promptForCurrentRow(null, true);
      };
      tvQStripEl.appendChild(pill);
    });
    const activePill = tvQStripEl.querySelector(".calc-tv-q-pill.is-active");
    if (activePill && tvQStripEl.scrollWidth > tvQStripEl.clientWidth) {
      tvQStripEl.scrollLeft = Math.max(
        0,
        activePill.offsetLeft - tvQStripEl.clientWidth / 2 + activePill.offsetWidth / 2
      );
    }
  }

  function updateTvDisplay(warningText) {
    if (!tvScreenEl) return;

    const data = getEvaluationData();
    if (tvTotalValEl && tvTotalDenomEl) {
      if (!data) {
        tvTotalValEl.textContent = "0";
        tvTotalDenomEl.textContent = "";
      } else {
        const parts = String(data.totalText || "").split("/");
        tvTotalValEl.textContent = parts[0] ? parts[0].trim() : formatMark(data.computedObtained);
        tvTotalDenomEl.textContent = parts[1] ? `/ ${parts[1].trim()}` : "";
        if (tvFilledPillEl) {
          tvFilledPillEl.textContent = `${data.filledCount} / ${data.editableCount} Qs`;
        }
        if (tvCoListEl) {
          tvCoListEl.innerHTML = data.coList
            .map((c) => `<span class="calc-tv-co-tag">${c.co}: ${formatMark(c.obtained)}/${formatMark(c.max)}</span>`)
            .join("");
        }
      }
    }

    const inputs = getEditableInputs();
    const curInp = inputs[activeIndex];
    const curLabel = curInp ? getRowLabel(curInp) : { qName: "Q1", maxMarks: "", coName: "" };
    const nextMeta = [curLabel.maxMarks ? `Max: ${curLabel.maxMarks}` : "", curLabel.coName || ""]
      .filter(Boolean)
      .join(" • ");

    if (warningText) {
      tvBadgeEl.className = "calc-tv-badge tone-warn";
      tvBadgeEl.textContent = "⚠ CHECK MARKS";
      tvMainMsgEl.className = "calc-tv-main-msg tone-warn tv-pop";
      tvMainMsgEl.textContent = warningText;
      tvSubMsgEl.textContent = `Current: ${curLabel.qName}${nextMeta ? " (" + nextMeta + ")" : ""}`;
    } else if (lastAddedEntry && lastAddedEntry.customMain) {
      tvBadgeEl.className = "calc-tv-badge " + (lastAddedEntry.tone === "warn" ? "tone-warn" : "tone-success");
      tvBadgeEl.textContent = lastAddedEntry.customBadge || "✔ UPDATED";
      tvMainMsgEl.className = "calc-tv-main-msg " + (lastAddedEntry.tone === "warn" ? "tone-warn" : "tone-success");
      tvMainMsgEl.textContent = lastAddedEntry.customMain;
      tvSubMsgEl.textContent = lastAddedEntry.customSub || `Ready: ${curLabel.qName}${nextMeta ? " (" + nextMeta + ")" : ""}`;
    } else if (lastAddedEntry && lastAddedEntry.qName) {
      const denomPart = lastAddedEntry.maxMarks ? ` / ${lastAddedEntry.maxMarks}` : "";
      const coTag = lastAddedEntry.coName ? ` • ${lastAddedEntry.coName}` : "";
      tvBadgeEl.className = "calc-tv-badge tone-success";
      tvBadgeEl.textContent = `✔ ${lastAddedEntry.qName}${coTag} SAVED`;
      tvMainMsgEl.className = "calc-tv-main-msg tone-success";
      // Restart pop animation smoothly on every added question mark
      void tvMainMsgEl.offsetWidth;
      tvMainMsgEl.classList.add("tv-pop");
      tvMainMsgEl.textContent = `${lastAddedEntry.qName} Marks: ${lastAddedEntry.val}${denomPart} Added`;

      if (data && data.filledCount >= Math.min(12, data.editableCount) && lastAddedEntry.atEnd) {
        tvSubMsgEl.textContent = "🎉 All rows filled! Tap Save Sheet or Summary.";
      } else {
        tvSubMsgEl.textContent = `Next → ${curLabel.qName}${nextMeta ? " (" + nextMeta + ")" : ""}`;
      }
    } else {
      tvBadgeEl.className = "calc-tv-badge";
      tvBadgeEl.textContent = "⌨ READY TO ENTER";
      tvMainMsgEl.className = "calc-tv-main-msg";
      tvMainMsgEl.textContent = `${curLabel.qName}${nextMeta ? " • " + nextMeta : ""}`;
      tvSubMsgEl.textContent = `Tap marks below to fill ${curLabel.qName}`;
    }

    renderTvQStrip();
  }

  function updateCalcLcdTotal() {
    if (lcdTotalEl) {
      const data = getEvaluationData();
      if (!data) {
        lcdTotalEl.textContent = "Σ 0";
      } else {
        lcdTotalEl.textContent = `Σ ${data.totalText}`;
      }
    }
    updateTvDisplay();
  }

  function setStatus(text, tone) {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.className = "quick-status-text" + (tone ? " " + tone : "");
    updateCalcLcdTotal();
    if (tone === "warn") {
      updateTvDisplay(text);
    }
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
    const { qName, maxMarks, coName } = getRowLabel(input);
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

    lastAddedEntry = {
      qName,
      val: value,
      maxMarks,
      coName,
      atEnd: activeIndex >= inputs.length - 1
    };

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
    lastAddedEntry = null;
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
      updateTvDisplay();
      return;
    }
    if (activeIndex < 0 || activeIndex >= inputs.length) {
      activeIndex = 0;
    }
    promptForCurrentRow(null, false);
  }

  function applyViewMode(mode) {
    if (mode !== "tv" && mode !== "table") {
      mode = "tv";
    }
    currentViewMode = mode;
    saveViewMode(mode);
    if (shellEl) {
      shellEl.setAttribute("data-view-mode", mode);
    }
    updateTvDisplay();
  }

  function applyKeypadPosition(pos) {
    if (!KEYPAD_POSITIONS.some((p) => p.id === pos)) {
      pos = "bottom";
    }
    currentKeypadPos = pos;
    saveKeypadPos(pos);
    if (!shellEl || !lcdWrapEl || !screenSlotEl || !barEl) return;

    shellEl.setAttribute("data-keypad-pos", pos);
    if (pos === "top") {
      shellEl.appendChild(barEl);
      shellEl.appendChild(lcdWrapEl);
      shellEl.appendChild(screenSlotEl);
    } else if (pos === "middle") {
      shellEl.appendChild(lcdWrapEl);
      shellEl.appendChild(barEl);
      shellEl.appendChild(screenSlotEl);
    } else {
      shellEl.appendChild(lcdWrapEl);
      shellEl.appendChild(screenSlotEl);
      shellEl.appendChild(barEl);
    }
  }

  function createQuickMarksBar() {
    const tbody = document.getElementById("coTableBody");
    if (!tbody || document.getElementById("quickMarksBar")) return;

    const table = tbody.closest("table");
    if (!table) return;

    injectStyles();

    shellEl = document.createElement("div");
    shellEl.id = "calcShellBox";
    shellEl.className = "calc-shell-box";

    lcdWrapEl = document.createElement("div");
    lcdWrapEl.className = "calc-lcd-wrap";

    const lcdHeader = document.createElement("div");
    lcdHeader.className = "calc-lcd-header";

    const lcdBrandRow = document.createElement("div");
    lcdBrandRow.className = "calc-lcd-brand-row";

    const lcdBrand = document.createElement("span");
    lcdBrand.className = "calc-lcd-brand";
    lcdBrand.textContent = "CO-MASTER • TABLE DISPLAY";

    const lcdRight = document.createElement("div");
    lcdRight.style.cssText = "display:inline-flex;align-items:center;gap:6px;";

    const tableToTvBtn = document.createElement("button");
    tableToTvBtn.type = "button";
    tableToTvBtn.id = "calcTableToTvBtn";
    tableToTvBtn.className = "calc-view-toggle-btn";
    tableToTvBtn.textContent = "📺 TV Screen";
    tableToTvBtn.title = "Switch to Live TV Screen Display";
    tableToTvBtn.onclick = function () {
      applyViewMode("tv");
    };

    lcdTotalEl = document.createElement("span");
    lcdTotalEl.id = "calcLcdTotalBadge";
    lcdTotalEl.className = "calc-lcd-total";
    lcdTotalEl.textContent = "Σ 0";

    lcdRight.appendChild(tableToTvBtn);
    lcdRight.appendChild(lcdTotalEl);

    lcdBrandRow.appendChild(lcdBrand);
    lcdBrandRow.appendChild(lcdRight);

    barEl = document.createElement("div");
    barEl.id = "quickMarksBar";
    barEl.className = "quick-marks-bar";

    const topRow = document.createElement("div");
    topRow.className = "quick-top-row";
    topRowEl = topRow;

    const info = document.createElement("div");
    info.className = "quick-marks-info";

    statusEl = document.createElement("div");
    statusEl.className = "quick-status-text";
    statusEl.textContent = "1-Tap Quick-Marks: tap a number below to fill & jump to next row.";

    hintEl = document.createElement("div");
    hintEl.className = "quick-hint-text";
    hintEl.textContent = "Tap any row in table or use keypad controls (Top / Middle / Lower).";

    info.appendChild(statusEl);
    info.appendChild(hintEl);

    lcdHeader.appendChild(lcdBrandRow);
    lcdHeader.appendChild(info);

    const controls = document.createElement("div");
    controls.className = "quick-marks-controls";

    backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "quick-ctrl-btn quick-btn-nav";
    backBtn.innerHTML = "⏮ Back";
    backBtn.onclick = function () {
      if (activeIndex > 0) {
        activeIndex--;
        lastAddedEntry = null;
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
        lastAddedEntry = null;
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
        const { qName, maxMarks, coName } = getRowLabel(inputs[activeIndex]);
        inputs[activeIndex].value = "";
        inputs[activeIndex].dispatchEvent(new Event("input", { bubbles: true }));
        lastAddedEntry = {
          customBadge: "🧹 ROW CLEARED",
          customMain: `${qName} Cleared`,
          customSub: `Ready for ${qName}${maxMarks ? " (Max: " + maxMarks + (coName ? " • " + coName : "") + ")" : ""}`,
          tone: "warn"
        };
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
      packetSelectEl = document.createElement("select");
      packetSelectEl.id = "quickPacketSelect";
      packetSelectEl.className = "quick-packet-select";
      packetSelectEl.title = "Select Answer Sheet Packet (1 to 25)";
      for (let p = 1; p <= MAX_PACKETS; p++) {
        const opt = document.createElement("option");
        opt.value = String(p);
        opt.textContent = `📦 Pkt ${p}`;
        packetSelectEl.appendChild(opt);
      }
      packetSelectEl.onchange = function () {
        setActivePacket(packetSelectEl.value);
        const nextNum = getNextSheetNumForPacket(getActivePacket());
        setStatus(`Selected Packet ${getActivePacket()} (Next: Sheet #${nextNum})`, "success");
      };
      controls.appendChild(packetSelectEl);

      const quickSaveSheetBtn = document.createElement("button");
      quickSaveSheetBtn.type = "button";
      quickSaveSheetBtn.id = "quickSaveSheetBtn";
      quickSaveSheetBtn.className = "quick-ctrl-btn quick-btn-submit";
      quickSaveSheetBtn.innerHTML = "💾 Save Sheet";
      quickSaveSheetBtn.title = "Save current sheet into selected Packet & reset for next paper";
      quickSaveSheetBtn.onclick = function () {
        const entry = captureCurrentSheetToQueue();
        if (entry) {
          resetAllMarksInBar();
          setStatus(`Saved Packet ${entry.packetNo} Sheet #${entry.sheetNo}! Next ready.`, "success");
        }
      };
      controls.appendChild(quickSaveSheetBtn);

      queueBtn = document.createElement("button");
      queueBtn.type = "button";
      queueBtn.id = "quickQueueBtn";
      queueBtn.className = "quick-ctrl-btn quick-btn-queue";
      queueBtn.title = "View Blind Checked Sheets by Packet, enter UIDs & export CSV/Excel";
      queueBtn.onclick = openBlindQueueModal;
      refreshPacketAndQueueUI();
      controls.appendChild(queueBtn);
    }

    topRow.appendChild(controls);

    quickPadEl = document.createElement("div");
    quickPadEl.id = "quickMarksPad";
    quickPadEl.className = "quick-pad-row";

    const controlsBlockEl = document.createElement("div");
    controlsBlockEl.id = "calcControlsBlock";
    controlsBlockEl.className = "calc-controls-block";
    controlsBlockEl.appendChild(topRow);

    barEl.appendChild(quickPadEl);

    // Ensure table sits inside the screen slot alongside the Live TV Screen
    if (table.parentElement && table.parentElement.style.overflowX === "auto") {
      scrollBoxEl = table.parentElement;
      scrollBoxEl.classList.add("quick-table-scroll");
    } else {
      scrollBoxEl = document.createElement("div");
      scrollBoxEl.className = "quick-table-scroll";
      table.parentNode.insertBefore(scrollBoxEl, table);
      scrollBoxEl.appendChild(table);
    }

    screenSlotEl = document.createElement("div");
    screenSlotEl.className = "calc-screen-slot";

    tvScreenEl = document.createElement("div");
    tvScreenEl.id = "calcTvScreen";
    tvScreenEl.className = "calc-tv-screen";
    tvScreenEl.innerHTML = `
      <div class="calc-tv-topbar">
        <div class="calc-tv-brand">
          <span class="calc-tv-live-dot"></span>
          <span>CO-MASTER • TV DISPLAY</span>
          <span id="calcTvRoomSlot"></span>
        </div>
        <button type="button" class="calc-view-toggle-btn" id="calcViewToggleBtn" title="Switch to Full Table View">📋 Table View</button>
      </div>
      <div class="calc-tv-grid">
        <div class="calc-tv-main">
          <div style="display:flex;flex-direction:column;gap:6px;">
            <span class="calc-tv-badge" id="calcTvBadge">⌨ READY TO ENTER</span>
            <div class="calc-tv-main-msg" id="calcTvMainMsg">Q1</div>
            <div class="calc-tv-sub-msg" id="calcTvSubMsg">Tap marks below</div>
          </div>
          <div class="calc-tv-q-strip" id="calcTvQStrip"></div>
        </div>
        <div class="calc-tv-side">
          <span class="calc-tv-side-label">TOTAL MARKS</span>
          <div class="calc-tv-total-box">
            <span class="calc-tv-total-val" id="calcTvTotalVal">0</span>
            <span class="calc-tv-total-denom" id="calcTvTotalDenom"></span>
          </div>
          <span class="calc-tv-filled-pill" id="calcTvFilledPill">0 / 0 Qs</span>
          <div class="calc-tv-co-mini" id="calcTvCoList"></div>
        </div>
      </div>
    `;

    tvBadgeEl = tvScreenEl.querySelector("#calcTvBadge");
    tvMainMsgEl = tvScreenEl.querySelector("#calcTvMainMsg");
    tvSubMsgEl = tvScreenEl.querySelector("#calcTvSubMsg");
    tvQStripEl = tvScreenEl.querySelector("#calcTvQStrip");
    tvTotalValEl = tvScreenEl.querySelector("#calcTvTotalVal");
    tvTotalDenomEl = tvScreenEl.querySelector("#calcTvTotalDenom");
    tvFilledPillEl = tvScreenEl.querySelector("#calcTvFilledPill");
    tvCoListEl = tvScreenEl.querySelector("#calcTvCoList");
    tvRoomChipSlot = tvScreenEl.querySelector("#calcTvRoomSlot");

    tvScreenEl.querySelector("#calcViewToggleBtn").onclick = function () {
      applyViewMode("table");
    };

    const hostParent = scrollBoxEl.parentNode;
    const hostNext = scrollBoxEl.nextSibling;
    lcdWrapEl.appendChild(lcdHeader);
    screenSlotEl.appendChild(tvScreenEl);
    screenSlotEl.appendChild(scrollBoxEl);
    hostParent.insertBefore(shellEl, hostNext);
    hostParent.insertBefore(controlsBlockEl, shellEl.nextSibling);
    applyViewMode(currentViewMode);
    applyKeypadPosition(currentKeypadPos);

    tbody.addEventListener("input", function (e) {
      if (e.isTrusted && e.target && e.target.matches('input[type="number"]')) {
        const { qName, maxMarks, coName } = getRowLabel(e.target);
        if (e.target.value !== "") {
          lastAddedEntry = { qName, val: e.target.value, maxMarks, coName, atEnd: false };
        }
      }
      setTimeout(updateCalcLcdTotal, 0);
    });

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
              lastAddedEntry = null;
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
    checkUrlSyncParamOnStartup();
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
    try {
      const syncToast = sessionStorage.getItem("comaster_sync_toast_" + pid);
      if (syncToast) {
        sessionStorage.removeItem("comaster_sync_toast_" + pid);
        setStatus(syncToast, "success");
      }
    } catch (e) {}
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
    const anchorEl = shellEl && shellEl.parentNode ? shellEl : barEl;
    const parentTarget = anchorEl && anchorEl.parentNode ? anchorEl.parentNode : document.body;
    let alertBox = document.getElementById("bpPage2UpdateBanner");
    if (!alertBox) {
      alertBox = document.createElement("div");
      alertBox.id = "bpPage2UpdateBanner";
      alertBox.className = "bp-p2-alert";
      if (anchorEl && anchorEl.parentNode) {
        anchorEl.parentNode.insertBefore(alertBox, anchorEl);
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
      const tvChip = document.getElementById("bpP2RoomChipTv");
      if (tvChip) tvChip.remove();
      alertBox.remove();
    };
  }

  function initPage2LiveBlueprintSync() {
    const sess = readP2ViewerSession();
    if (!sess) return; // General users & Host never subscribe or see alerts here

    // Show subtle indicator chip inside calculator LCD header info area
    const chipHost = shellEl || barEl;
    if (chipHost && !document.getElementById("bpP2RoomChip")) {
      const chip = document.createElement("div");
      chip.id = "bpP2RoomChip";
      chip.className = "bp-p2-room-chip";
      chip.textContent = `🔵 Live Shared Room: ${sess.roomId} • Watching for Host changes`;
      const infoBox = chipHost.querySelector(".quick-marks-info");
      if (infoBox) infoBox.appendChild(chip);
      if (tvRoomChipSlot && !document.getElementById("bpP2RoomChipTv")) {
        const tvChip = chip.cloneNode(true);
        tvChip.id = "bpP2RoomChipTv";
        tvChip.style.margin = "0";
        tvRoomChipSlot.appendChild(tvChip);
      }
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

/* Embedded MIT qrcode-generator@1.4.4 for offline Transfer Sync QR */
(function(){ if(window.__coMasterQr) return;
var qrcode=function(){var t=function(t,r){var e=t,n=g[r],o=null,i=0,a=null,u=[],f={},c=function(t,r){o=function(t){for(var r=new Array(t),e=0;e<t;e+=1){r[e]=new Array(t);for(var n=0;n<t;n+=1)r[e][n]=null}return r}(i=4*e+17),l(0,0),l(i-7,0),l(0,i-7),s(),h(),d(t,r),e>=7&&v(t),null==a&&(a=p(e,n,u)),w(a,r)},l=function(t,r){for(var e=-1;e<=7;e+=1)if(!(t+e<=-1||i<=t+e))for(var n=-1;n<=7;n+=1)r+n<=-1||i<=r+n||(o[t+e][r+n]=0<=e&&e<=6&&(0==n||6==n)||0<=n&&n<=6&&(0==e||6==e)||2<=e&&e<=4&&2<=n&&n<=4)},h=function(){for(var t=8;t<i-8;t+=1)null==o[t][6]&&(o[t][6]=t%2==0);for(var r=8;r<i-8;r+=1)null==o[6][r]&&(o[6][r]=r%2==0)},s=function(){for(var t=B.getPatternPosition(e),r=0;r<t.length;r+=1)for(var n=0;n<t.length;n+=1){var i=t[r],a=t[n];if(null==o[i][a])for(var u=-2;u<=2;u+=1)for(var f=-2;f<=2;f+=1)o[i+u][a+f]=-2==u||2==u||-2==f||2==f||0==u&&0==f}},v=function(t){for(var r=B.getBCHTypeNumber(e),n=0;n<18;n+=1){var a=!t&&1==(r>>n&1);o[Math.floor(n/3)][n%3+i-8-3]=a}for(n=0;n<18;n+=1){a=!t&&1==(r>>n&1);o[n%3+i-8-3][Math.floor(n/3)]=a}},d=function(t,r){for(var e=n<<3|r,a=B.getBCHTypeInfo(e),u=0;u<15;u+=1){var f=!t&&1==(a>>u&1);u<6?o[u][8]=f:u<8?o[u+1][8]=f:o[i-15+u][8]=f}for(u=0;u<15;u+=1){f=!t&&1==(a>>u&1);u<8?o[8][i-u-1]=f:u<9?o[8][15-u-1+1]=f:o[8][15-u-1]=f}o[i-8][8]=!t},w=function(t,r){for(var e=-1,n=i-1,a=7,u=0,f=B.getMaskFunction(r),c=i-1;c>0;c-=2)for(6==c&&(c-=1);;){for(var g=0;g<2;g+=1)if(null==o[n][c-g]){var l=!1;u<t.length&&(l=1==(t[u]>>>a&1)),f(n,c-g)&&(l=!l),o[n][c-g]=l,-1==(a-=1)&&(u+=1,a=7)}if((n+=e)<0||i<=n){n-=e,e=-e;break}}},p=function(t,r,e){for(var n=A.getRSBlocks(t,r),o=b(),i=0;i<e.length;i+=1){var a=e[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var u=0;for(i=0;i<n.length;i+=1)u+=n[i].dataCount;if(o.getLengthInBits()>8*u)throw"code length overflow. ("+o.getLengthInBits()+">"+8*u+")";for(o.getLengthInBits()+4<=8*u&&o.put(0,4);o.getLengthInBits()%8!=0;)o.putBit(!1);for(;!(o.getLengthInBits()>=8*u||(o.put(236,8),o.getLengthInBits()>=8*u));)o.put(17,8);return function(t,r){for(var e=0,n=0,o=0,i=new Array(r.length),a=new Array(r.length),u=0;u<r.length;u+=1){var f=r[u].dataCount,c=r[u].totalCount-f;n=Math.max(n,f),o=Math.max(o,c),i[u]=new Array(f);for(var g=0;g<i[u].length;g+=1)i[u][g]=255&t.getBuffer()[g+e];e+=f;var l=B.getErrorCorrectPolynomial(c),h=k(i[u],l.getLength()-1).mod(l);for(a[u]=new Array(l.getLength()-1),g=0;g<a[u].length;g+=1){var s=g+h.getLength()-a[u].length;a[u][g]=s>=0?h.getAt(s):0}}var v=0;for(g=0;g<r.length;g+=1)v+=r[g].totalCount;var d=new Array(v),w=0;for(g=0;g<n;g+=1)for(u=0;u<r.length;u+=1)g<i[u].length&&(d[w]=i[u][g],w+=1);for(g=0;g<o;g+=1)for(u=0;u<r.length;u+=1)g<a[u].length&&(d[w]=a[u][g],w+=1);return d}(o,n)};f.addData=function(t,r){var e=null;switch(r=r||"Byte"){case"Numeric":e=M(t);break;case"Alphanumeric":e=x(t);break;case"Byte":e=m(t);break;case"Kanji":e=L(t);break;default:throw"mode:"+r}u.push(e),a=null},f.isDark=function(t,r){if(t<0||i<=t||r<0||i<=r)throw t+","+r;return o[t][r]},f.getModuleCount=function(){return i},f.make=function(){if(e<1){for(var t=1;t<40;t++){for(var r=A.getRSBlocks(t,n),o=b(),i=0;i<u.length;i++){var a=u[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var g=0;for(i=0;i<r.length;i++)g+=r[i].dataCount;if(o.getLengthInBits()<=8*g)break}e=t}c(!1,function(){for(var t=0,r=0,e=0;e<8;e+=1){c(!0,e);var n=B.getLostPoint(f);(0==e||t>n)&&(t=n,r=e)}return r}())},f.createTableTag=function(t,r){t=t||2;var e="";e+='<table style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: "+(r=void 0===r?4*t:r)+"px;",e+='">',e+="<tbody>";for(var n=0;n<f.getModuleCount();n+=1){e+="<tr>";for(var o=0;o<f.getModuleCount();o+=1)e+='<td style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: 0px;",e+=" width: "+t+"px;",e+=" height: "+t+"px;",e+=" background-color: ",e+=f.isDark(n,o)?"#000000":"#ffffff",e+=";",e+='"/>';e+="</tr>"}return e+="</tbody>",e+="</table>"},f.createSvgTag=function(t,r,e,n){var o={};"object"==typeof arguments[0]&&(t=(o=arguments[0]).cellSize,r=o.margin,e=o.alt,n=o.title),t=t||2,r=void 0===r?4*t:r,(e="string"==typeof e?{text:e}:e||{}).text=e.text||null,e.id=e.text?e.id||"qrcode-description":null,(n="string"==typeof n?{text:n}:n||{}).text=n.text||null,n.id=n.text?n.id||"qrcode-title":null;var i,a,u,c,g=f.getModuleCount()*t+2*r,l="";for(c="l"+t+",0 0,"+t+" -"+t+",0 0,-"+t+"z ",l+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',l+=o.scalable?"":' width="'+g+'px" height="'+g+'px"',l+=' viewBox="0 0 '+g+" "+g+'" ',l+=' preserveAspectRatio="xMinYMin meet"',l+=n.text||e.text?' role="img" aria-labelledby="'+y([n.id,e.id].join(" ").trim())+'"':"",l+=">",l+=n.text?'<title id="'+y(n.id)+'">'+y(n.text)+"</title>":"",l+=e.text?'<description id="'+y(e.id)+'">'+y(e.text)+"</description>":"",l+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',l+='<path d="',a=0;a<f.getModuleCount();a+=1)for(u=a*t+r,i=0;i<f.getModuleCount();i+=1)f.isDark(a,i)&&(l+="M"+(i*t+r)+","+u+c);return l+='" stroke="transparent" fill="black"/>',l+="</svg>"},f.createDataURL=function(t,r){t=t||2,r=void 0===r?4*t:r;var e=f.getModuleCount()*t+2*r,n=r,o=e-r;return I(e,e,(function(r,e){if(n<=r&&r<o&&n<=e&&e<o){var i=Math.floor((r-n)/t),a=Math.floor((e-n)/t);return f.isDark(a,i)?0:1}return 1}))},f.createImgTag=function(t,r,e){t=t||2,r=void 0===r?4*t:r;var n=f.getModuleCount()*t+2*r,o="";return o+="<img",o+=' src="',o+=f.createDataURL(t,r),o+='"',o+=' width="',o+=n,o+='"',o+=' height="',o+=n,o+='"',e&&(o+=' alt="',o+=y(e),o+='"'),o+="/>"};var y=function(t){for(var r="",e=0;e<t.length;e+=1){var n=t.charAt(e);switch(n){case"<":r+="&lt;";break;case">":r+="&gt;";break;case"&":r+="&amp;";break;case'"':r+="&quot;";break;default:r+=n}}return r};return f.createASCII=function(t,r){if((t=t||1)<2)return function(t){t=void 0===t?2:t;var r,e,n,o,i,a=1*f.getModuleCount()+2*t,u=t,c=a-t,g={"██":"█","█ ":"▀"," █":"▄","  ":" "},l={"██":"▀","█ ":"▀"," █":" ","  ":" "},h="";for(r=0;r<a;r+=2){for(n=Math.floor((r-u)/1),o=Math.floor((r+1-u)/1),e=0;e<a;e+=1)i="█",u<=e&&e<c&&u<=r&&r<c&&f.isDark(n,Math.floor((e-u)/1))&&(i=" "),u<=e&&e<c&&u<=r+1&&r+1<c&&f.isDark(o,Math.floor((e-u)/1))?i+=" ":i+="█",h+=t<1&&r+1>=c?l[i]:g[i];h+="\n"}return a%2&&t>0?h.substring(0,h.length-a-1)+Array(a+1).join("▀"):h.substring(0,h.length-1)}(r);t-=1,r=void 0===r?2*t:r;var e,n,o,i,a=f.getModuleCount()*t+2*r,u=r,c=a-r,g=Array(t+1).join("██"),l=Array(t+1).join("  "),h="",s="";for(e=0;e<a;e+=1){for(o=Math.floor((e-u)/t),s="",n=0;n<a;n+=1)i=1,u<=n&&n<c&&u<=e&&e<c&&f.isDark(o,Math.floor((n-u)/t))&&(i=0),s+=i?g:l;for(o=0;o<t;o+=1)h+=s+"\n"}return h.substring(0,h.length-1)},f.renderTo2dContext=function(t,r){r=r||2;for(var e=f.getModuleCount(),n=0;n<e;n++)for(var o=0;o<e;o++)t.fillStyle=f.isDark(n,o)?"black":"white",t.fillRect(n*r,o*r,r,r)},f};t.stringToBytes=(t.stringToBytesFuncs={default:function(t){for(var r=[],e=0;e<t.length;e+=1){var n=t.charCodeAt(e);r.push(255&n)}return r}}).default,t.createStringToBytes=function(t,r){var e=function(){for(var e=S(t),n=function(){var t=e.read();if(-1==t)throw"eof";return t},o=0,i={};;){var a=e.read();if(-1==a)break;var u=n(),f=n()<<8|n();i[String.fromCharCode(a<<8|u)]=f,o+=1}if(o!=r)throw o+" != "+r;return i}(),n="?".charCodeAt(0);return function(t){for(var r=[],o=0;o<t.length;o+=1){var i=t.charCodeAt(o);if(i<128)r.push(i);else{var a=e[t.charAt(o)];"number"==typeof a?(255&a)==a?r.push(a):(r.push(a>>>8),r.push(255&a)):r.push(n)}}return r}};var r,e,n,o,i,a=1,u=2,f=4,c=8,g={L:1,M:0,Q:3,H:2},l=0,h=1,s=2,v=3,d=4,w=5,p=6,y=7,B=(r=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],e=1335,n=7973,i=function(t){for(var r=0;0!=t;)r+=1,t>>>=1;return r},(o={}).getBCHTypeInfo=function(t){for(var r=t<<10;i(r)-i(e)>=0;)r^=e<<i(r)-i(e);return 21522^(t<<10|r)},o.getBCHTypeNumber=function(t){for(var r=t<<12;i(r)-i(n)>=0;)r^=n<<i(r)-i(n);return t<<12|r},o.getPatternPosition=function(t){return r[t-1]},o.getMaskFunction=function(t){switch(t){case l:return function(t,r){return(t+r)%2==0};case h:return function(t,r){return t%2==0};case s:return function(t,r){return r%3==0};case v:return function(t,r){return(t+r)%3==0};case d:return function(t,r){return(Math.floor(t/2)+Math.floor(r/3))%2==0};case w:return function(t,r){return t*r%2+t*r%3==0};case p:return function(t,r){return(t*r%2+t*r%3)%2==0};case y:return function(t,r){return(t*r%3+(t+r)%2)%2==0};default:throw"bad maskPattern:"+t}},o.getErrorCorrectPolynomial=function(t){for(var r=k([1],0),e=0;e<t;e+=1)r=r.multiply(k([1,C.gexp(e)],0));return r},o.getLengthInBits=function(t,r){if(1<=r&&r<10)switch(t){case a:return 10;case u:return 9;case f:case c:return 8;default:throw"mode:"+t}else if(r<27)switch(t){case a:return 12;case u:return 11;case f:return 16;case c:return 10;default:throw"mode:"+t}else{if(!(r<41))throw"type:"+r;switch(t){case a:return 14;case u:return 13;case f:return 16;case c:return 12;default:throw"mode:"+t}}},o.getLostPoint=function(t){for(var r=t.getModuleCount(),e=0,n=0;n<r;n+=1)for(var o=0;o<r;o+=1){for(var i=0,a=t.isDark(n,o),u=-1;u<=1;u+=1)if(!(n+u<0||r<=n+u))for(var f=-1;f<=1;f+=1)o+f<0||r<=o+f||0==u&&0==f||a==t.isDark(n+u,o+f)&&(i+=1);i>5&&(e+=3+i-5)}for(n=0;n<r-1;n+=1)for(o=0;o<r-1;o+=1){var c=0;t.isDark(n,o)&&(c+=1),t.isDark(n+1,o)&&(c+=1),t.isDark(n,o+1)&&(c+=1),t.isDark(n+1,o+1)&&(c+=1),0!=c&&4!=c||(e+=3)}for(n=0;n<r;n+=1)for(o=0;o<r-6;o+=1)t.isDark(n,o)&&!t.isDark(n,o+1)&&t.isDark(n,o+2)&&t.isDark(n,o+3)&&t.isDark(n,o+4)&&!t.isDark(n,o+5)&&t.isDark(n,o+6)&&(e+=40);for(o=0;o<r;o+=1)for(n=0;n<r-6;n+=1)t.isDark(n,o)&&!t.isDark(n+1,o)&&t.isDark(n+2,o)&&t.isDark(n+3,o)&&t.isDark(n+4,o)&&!t.isDark(n+5,o)&&t.isDark(n+6,o)&&(e+=40);var g=0;for(o=0;o<r;o+=1)for(n=0;n<r;n+=1)t.isDark(n,o)&&(g+=1);return e+=Math.abs(100*g/r/r-50)/5*10},o),C=function(){for(var t=new Array(256),r=new Array(256),e=0;e<8;e+=1)t[e]=1<<e;for(e=8;e<256;e+=1)t[e]=t[e-4]^t[e-5]^t[e-6]^t[e-8];for(e=0;e<255;e+=1)r[t[e]]=e;var n={glog:function(t){if(t<1)throw"glog("+t+")";return r[t]},gexp:function(r){for(;r<0;)r+=255;for(;r>=256;)r-=255;return t[r]}};return n}();function k(t,r){if(void 0===t.length)throw t.length+"/"+r;var e=function(){for(var e=0;e<t.length&&0==t[e];)e+=1;for(var n=new Array(t.length-e+r),o=0;o<t.length-e;o+=1)n[o]=t[o+e];return n}(),n={getAt:function(t){return e[t]},getLength:function(){return e.length},multiply:function(t){for(var r=new Array(n.getLength()+t.getLength()-1),e=0;e<n.getLength();e+=1)for(var o=0;o<t.getLength();o+=1)r[e+o]^=C.gexp(C.glog(n.getAt(e))+C.glog(t.getAt(o)));return k(r,0)},mod:function(t){if(n.getLength()-t.getLength()<0)return n;for(var r=C.glog(n.getAt(0))-C.glog(t.getAt(0)),e=new Array(n.getLength()),o=0;o<n.getLength();o+=1)e[o]=n.getAt(o);for(o=0;o<t.getLength();o+=1)e[o]^=C.gexp(C.glog(t.getAt(o))+r);return k(e,0).mod(t)}};return n}var A=function(){var t=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],r=function(t,r){var e={};return e.totalCount=t,e.dataCount=r,e},e={};return e.getRSBlocks=function(e,n){var o=function(r,e){switch(e){case g.L:return t[4*(r-1)+0];case g.M:return t[4*(r-1)+1];case g.Q:return t[4*(r-1)+2];case g.H:return t[4*(r-1)+3];default:return}}(e,n);if(void 0===o)throw"bad rs block @ typeNumber:"+e+"/errorCorrectionLevel:"+n;for(var i=o.length/3,a=[],u=0;u<i;u+=1)for(var f=o[3*u+0],c=o[3*u+1],l=o[3*u+2],h=0;h<f;h+=1)a.push(r(c,l));return a},e}(),b=function(){var t=[],r=0,e={getBuffer:function(){return t},getAt:function(r){var e=Math.floor(r/8);return 1==(t[e]>>>7-r%8&1)},put:function(t,r){for(var n=0;n<r;n+=1)e.putBit(1==(t>>>r-n-1&1))},getLengthInBits:function(){return r},putBit:function(e){var n=Math.floor(r/8);t.length<=n&&t.push(0),e&&(t[n]|=128>>>r%8),r+=1}};return e},M=function(t){var r=a,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+2<r.length;)t.put(o(r.substring(n,n+3)),10),n+=3;n<r.length&&(r.length-n==1?t.put(o(r.substring(n,n+1)),4):r.length-n==2&&t.put(o(r.substring(n,n+2)),7))}},o=function(t){for(var r=0,e=0;e<t.length;e+=1)r=10*r+i(t.charAt(e));return r},i=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);throw"illegal char :"+t};return n},x=function(t){var r=u,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+1<r.length;)t.put(45*o(r.charAt(n))+o(r.charAt(n+1)),11),n+=2;n<r.length&&t.put(o(r.charAt(n)),6)}},o=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);if("A"<=t&&t<="Z")return t.charCodeAt(0)-"A".charCodeAt(0)+10;switch(t){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+t}};return n},m=function(r){var e=f,n=t.stringToBytes(r),o={getMode:function(){return e},getLength:function(t){return n.length},write:function(t){for(var r=0;r<n.length;r+=1)t.put(n[r],8)}};return o},L=function(r){var e=c,n=t.stringToBytesFuncs.SJIS;if(!n)throw"sjis not supported.";!function(){var t=n("友");if(2!=t.length||38726!=(t[0]<<8|t[1]))throw"sjis not supported."}();var o=n(r),i={getMode:function(){return e},getLength:function(t){return~~(o.length/2)},write:function(t){for(var r=o,e=0;e+1<r.length;){var n=(255&r[e])<<8|255&r[e+1];if(33088<=n&&n<=40956)n-=33088;else{if(!(57408<=n&&n<=60351))throw"illegal char at "+(e+1)+"/"+n;n-=49472}n=192*(n>>>8&255)+(255&n),t.put(n,13),e+=2}if(e<r.length)throw"illegal char at "+(e+1)}};return i},D=function(){var t=[],r={writeByte:function(r){t.push(255&r)},writeShort:function(t){r.writeByte(t),r.writeByte(t>>>8)},writeBytes:function(t,e,n){e=e||0,n=n||t.length;for(var o=0;o<n;o+=1)r.writeByte(t[o+e])},writeString:function(t){for(var e=0;e<t.length;e+=1)r.writeByte(t.charCodeAt(e))},toByteArray:function(){return t},toString:function(){var r="";r+="[";for(var e=0;e<t.length;e+=1)e>0&&(r+=","),r+=t[e];return r+="]"}};return r},S=function(t){var r=t,e=0,n=0,o=0,i={read:function(){for(;o<8;){if(e>=r.length){if(0==o)return-1;throw"unexpected end of file./"+o}var t=r.charAt(e);if(e+=1,"="==t)return o=0,-1;t.match(/^\s$/)||(n=n<<6|a(t.charCodeAt(0)),o+=6)}var i=n>>>o-8&255;return o-=8,i}},a=function(t){if(65<=t&&t<=90)return t-65;if(97<=t&&t<=122)return t-97+26;if(48<=t&&t<=57)return t-48+52;if(43==t)return 62;if(47==t)return 63;throw"c:"+t};return i},I=function(t,r,e){for(var n=function(t,r){var e=t,n=r,o=new Array(t*r),i={setPixel:function(t,r,n){o[r*e+t]=n},write:function(t){t.writeString("GIF87a"),t.writeShort(e),t.writeShort(n),t.writeByte(128),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(255),t.writeByte(255),t.writeByte(255),t.writeString(","),t.writeShort(0),t.writeShort(0),t.writeShort(e),t.writeShort(n),t.writeByte(0);var r=a(2);t.writeByte(2);for(var o=0;r.length-o>255;)t.writeByte(255),t.writeBytes(r,o,255),o+=255;t.writeByte(r.length-o),t.writeBytes(r,o,r.length-o),t.writeByte(0),t.writeString(";")}},a=function(t){for(var r=1<<t,e=1+(1<<t),n=t+1,i=u(),a=0;a<r;a+=1)i.add(String.fromCharCode(a));i.add(String.fromCharCode(r)),i.add(String.fromCharCode(e));var f,c,g,l=D(),h=(f=l,c=0,g=0,{write:function(t,r){if(t>>>r!=0)throw"length over";for(;c+r>=8;)f.writeByte(255&(t<<c|g)),r-=8-c,t>>>=8-c,g=0,c=0;g|=t<<c,c+=r},flush:function(){c>0&&f.writeByte(g)}});h.write(r,n);var s=0,v=String.fromCharCode(o[s]);for(s+=1;s<o.length;){var d=String.fromCharCode(o[s]);s+=1,i.contains(v+d)?v+=d:(h.write(i.indexOf(v),n),i.size()<4095&&(i.size()==1<<n&&(n+=1),i.add(v+d)),v=d)}return h.write(i.indexOf(v),n),h.write(e,n),h.flush(),l.toByteArray()},u=function(){var t={},r=0,e={add:function(n){if(e.contains(n))throw"dup key:"+n;t[n]=r,r+=1},size:function(){return r},indexOf:function(r){return t[r]},contains:function(r){return void 0!==t[r]}};return e};return i}(t,r),o=0;o<r;o+=1)for(var i=0;i<t;i+=1)n.setPixel(i,o,e(i,o));var a=D();n.write(a);for(var u=function(){var t=0,r=0,e=0,n="",o={},i=function(t){n+=String.fromCharCode(a(63&t))},a=function(t){if(t<0);else{if(t<26)return 65+t;if(t<52)return t-26+97;if(t<62)return t-52+48;if(62==t)return 43;if(63==t)return 47}throw"n:"+t};return o.writeByte=function(n){for(t=t<<8|255&n,r+=8,e+=1;r>=6;)i(t>>>r-6),r-=6},o.flush=function(){if(r>0&&(i(t<<6-r),t=0,r=0),e%3!=0)for(var o=3-e%3,a=0;a<o;a+=1)n+="="},o.toString=function(){return n},o}(),f=a.toByteArray(),c=0;c<f.length;c+=1)u.writeByte(f[c]);return u.flush(),"data:image/gif;base64,"+u};return t}();qrcode.stringToBytesFuncs["UTF-8"]=function(t){return function(t){for(var r=[],e=0;e<t.length;e++){var n=t.charCodeAt(e);n<128?r.push(n):n<2048?r.push(192|n>>6,128|63&n):n<55296||n>=57344?r.push(224|n>>12,128|n>>6&63,128|63&n):(e++,n=65536+((1023&n)<<10|1023&t.charCodeAt(e)),r.push(240|n>>18,128|n>>12&63,128|n>>6&63,128|63&n))}return r}(t)};
window.__coMasterQr = qrcode;
})();
