(function () {
  var THEME_KEY = "comaster_theme";

  function getSavedTheme() {
    try {
      return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
    } catch (e) {
      return "light";
    }
  }

  function applyTheme(theme) {
    var mode = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", mode);
    try {
      localStorage.setItem(THEME_KEY, mode);
    } catch (e) {}
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", mode === "dark" ? "#0f172a" : "#c01520");
    }
    var toggleBtn = document.getElementById("coThemeToggleBtn");
    if (toggleBtn) {
      toggleBtn.innerHTML = mode === "dark" ? "☀️ Light" : "🌙 Dark";
      toggleBtn.setAttribute(
        "aria-label",
        mode === "dark" ? "Switch to Light Theme" : "Switch to Dark Theme"
      );
      toggleBtn.title = mode === "dark" ? "Switch to Light Theme" : "Switch to Dark Theme";
    }
  }

  function injectThemeStyles() {
    if (document.getElementById("coThemeStyles")) return;
    var style = document.createElement("style");
    style.id = "coThemeStyles";
    style.textContent = `
      #coThemeToggleBtn {
        position: fixed;
        right: 14px;
        bottom: calc(14px + env(safe-area-inset-bottom, 0px));
        z-index: 9990;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 9px 14px;
        border-radius: 999px;
        border: 1.5px solid rgba(15, 23, 42, 0.16);
        background: rgba(255, 255, 255, 0.94);
        color: #0f172a;
        font-family: 'Poppins', 'Segoe UI', Arial, sans-serif;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        box-shadow: 0 8px 24px rgba(15, 23, 42, 0.22);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        transition: transform 0.16s ease, background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
        margin: 0 !important;
        min-width: auto !important;
      }
      #coThemeToggleBtn:hover {
        transform: translateY(-2px) !important;
      }
      html[data-theme="dark"] #coThemeToggleBtn {
        background: rgba(15, 23, 42, 0.92) !important;
        color: #fde047 !important;
        border-color: rgba(148, 163, 184, 0.35) !important;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5) !important;
      }

      /* Blueprint CSS variable overrides (keep --white as #ffffff so text on colored buttons/headers stays white) */
      html[data-theme="dark"] {
        --bg-page: #0b1120;
        --card-bg: #111827;
        --text-dark: #f1f5f9;
        --text-muted: #94a3b8;
        --border: #334155;
        --secondary: #1e293b;
        --text: #f1f5f9;
        --text-light: #cbd5e1;
      }

      /* Keep white text crisp inside red/colored headers and action buttons */
      html[data-theme="dark"] .card-header,
      html[data-theme="dark"] .card-header h2,
      html[data-theme="dark"] .card-header .icon,
      html[data-theme="dark"] .btn-primary,
      html[data-theme="dark"] .btn-staff,
      html[data-theme="dark"] .btn-guide,
      html[data-theme="dark"] .btn-install,
      html[data-theme="dark"] .btn-contact,
      html[data-theme="dark"] .submit-btn {
        color: #ffffff !important;
      }

      /* Global body & shared headers in Dark Mode */
      html[data-theme="dark"] body {
        background: linear-gradient(160deg, #090d16 0%, #0f172a 55%, #17153b 100%) !important;
        color: #f1f5f9 !important;
      }
      html[data-theme="dark"] .header,
      html[data-theme="dark"] .weather,
      html[data-theme="dark"] .hero-bar {
        background: linear-gradient(120deg, #991b1b 0%, #581c87 58%, #312e81 100%) !important;
        color: #ffffff !important;
      }

      /* Home & Contact pages */
      html[data-theme="dark"] .designed-by,
      html[data-theme="dark"] .card,
      html[data-theme="dark"] .contact-container {
        background: #111827 !important;
        color: #f1f5f9 !important;
        border: 1px solid #334155 !important;
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.45) !important;
      }
      html[data-theme="dark"] .contact-card {
        background: #1e293b !important;
        color: #f1f5f9 !important;
        border: 1px solid #334155 !important;
      }
      html[data-theme="dark"] .designed-by h3 {
        color: #f8fafc !important;
      }
      html[data-theme="dark"] .designed-by p,
      html[data-theme="dark"] .card-body p,
      html[data-theme="dark"] .contact-card p {
        color: #cbd5e1 !important;
      }
      html[data-theme="dark"] .designed-by .designed-label {
        background: #450a0a !important;
        color: #fecaca !important;
      }
      html[data-theme="dark"] .designed-by a {
        color: #fda4af !important;
      }
      html[data-theme="dark"] .btn-secondary {
        background: #1e293b !important;
        color: #f8fafc !important;
        border: 1px solid #475569 !important;
      }
      html[data-theme="dark"] .btn-secondary:hover {
        background: #334155 !important;
      }
      html[data-theme="dark"] .form-group input,
      html[data-theme="dark"] .form-group textarea {
        background: #0f172a !important;
        color: #f8fafc !important;
        border-color: #475569 !important;
      }

      /* Page 1 Blueprint UI (EST & MST) */
      html[data-theme="dark"] .dash-btn {
        background: #1e293b !important;
        color: #f8fafc !important;
        border: 1px solid #475569 !important;
      }
      html[data-theme="dark"] .dash-btn:hover {
        background: #334155 !important;
      }
      html[data-theme="dark"] .panel,
      html[data-theme="dark"] table.co-matrix {
        background: #111827 !important;
        border-color: #334155 !important;
      }
      html[data-theme="dark"] .progress-track {
        background: #1e293b !important;
      }
      html[data-theme="dark"] .progress-count {
        color: #a5b4fc !important;
      }
      html[data-theme="dark"] .progress-count.ready {
        color: #4ade80 !important;
      }
      html[data-theme="dark"] .stat-chip {
        background: #1e293b !important;
        border-color: #334155 !important;
        color: #cbd5e1 !important;
      }
      html[data-theme="dark"] .stat-chip strong,
      html[data-theme="dark"] .q-cell,
      html[data-theme="dark"] .weight-header h3,
      html[data-theme="dark"] .cw-marks {
        color: #f8fafc !important;
      }
      html[data-theme="dark"] tr.section-divider td {
        background: #1e293b !important;
        color: #cbd5e1 !important;
        border-color: #334155 !important;
      }
      html[data-theme="dark"] tr.q-row {
        background: #111827 !important;
        border-bottom-color: #1e293b !important;
      }
      html[data-theme="dark"] tr.q-row:hover {
        background: #1e293b !important;
      }
      html[data-theme="dark"] .q-or-tag {
        background: #451a03 !important;
        color: #fcd34d !important;
        border-color: #d97706 !important;
      }
      html[data-theme="dark"] select.marks-select,
      html[data-theme="dark"] .co-pill-label {
        background: #1e293b !important;
        color: #e2e8f0 !important;
        border-color: #475569 !important;
      }
      html[data-theme="dark"] .co-pill-label.co-1.checked { background: #dc2626 !important; border-color: #ef4444 !important; color: #ffffff !important; }
      html[data-theme="dark"] .co-pill-label.co-2.checked { background: #2563eb !important; border-color: #3b82f6 !important; color: #ffffff !important; }
      html[data-theme="dark"] .co-pill-label.co-3.checked { background: #059669 !important; border-color: #10b981 !important; color: #ffffff !important; }
      html[data-theme="dark"] .co-pill-label.co-4.checked { background: #7c3aed !important; border-color: #8b5cf6 !important; color: #ffffff !important; }
      html[data-theme="dark"] .co-pill-label.co-5.checked { background: #d97706 !important; border-color: #f59e0b !important; color: #ffffff !important; }
      html[data-theme="dark"] tr.q-row.or-mismatch {
        background: #450a0a !important;
      }
      html[data-theme="dark"] tr.q-row.or-mismatch td.q-cell {
        color: #fca5a5 !important;
      }
      html[data-theme="dark"] .or-mismatch-banner {
        background: #450a0a !important;
        border-color: #b91c1c !important;
        color: #fecaca !important;
      }
      html[data-theme="dark"] .co-weight-card {
        background: #1e293b !important;
        border-color: #334155 !important;
      }
      html[data-theme="dark"] .co-weight-card.c-1.has-marks { background: #3b1219 !important; border-color: #dc2626 !important; }
      html[data-theme="dark"] .co-weight-card.c-2.has-marks { background: #172554 !important; border-color: #2563eb !important; }
      html[data-theme="dark"] .co-weight-card.c-3.has-marks { background: #064e3b !important; border-color: #059669 !important; }
      html[data-theme="dark"] .co-weight-card.c-4.has-marks { background: #2e1065 !important; border-color: #7c3aed !important; }
      html[data-theme="dark"] .co-weight-card.c-5.has-marks { background: #451a03 !important; border-color: #d97706 !important; }
      html[data-theme="dark"] .cw-bar {
        background: rgba(255, 255, 255, 0.12) !important;
      }
      html[data-theme="dark"] .btn-reset-all {
        background: #450a0a !important;
        color: #fecaca !important;
      }
      html[data-theme="dark"] .btn-reset-all:hover {
        background: #7f1d1d !important;
      }

      /* Page 2 Calculators (EST & MST WOL/WL) */
      html[data-theme="dark"] .container {
        background: #111827 !important;
        color: #f1f5f9 !important;
        border: 1px solid #334155 !important;
        box-shadow: 0 12px 34px rgba(0, 0, 0, 0.48) !important;
      }
      html[data-theme="dark"] .container th {
        background-color: #991b1b !important;
        color: #ffffff !important;
        border-color: #334155 !important;
      }
      html[data-theme="dark"] .container td {
        background-color: #0f172a;
        color: #f1f5f9;
        border-color: #334155 !important;
      }
      html[data-theme="dark"] .summary-box,
      html[data-theme="dark"] .co-marks-box,
      html[data-theme="dark"] .progress-summary,
      html[data-theme="dark"] .download-section,
      html[data-theme="dark"] .upload-section,
      html[data-theme="dark"] .selection-section,
      html[data-theme="dark"] .marks-upload-section,
      html[data-theme="dark"] .modal-content {
        background: #1e293b !important;
        color: #f1f5f9 !important;
        border-color: #334155 !important;
      }
      html[data-theme="dark"] .student-list,
      html[data-theme="dark"] .pending-students {
        background: #0f172a !important;
        color: #e2e8f0 !important;
        border-color: #334155 !important;
      }
      html[data-theme="dark"] .student-item,
      html[data-theme="dark"] .learner-item,
      html[data-theme="dark"] .pending-student {
        border-bottom-color: #334155 !important;
      }
      html[data-theme="dark"] .student-item:hover,
      html[data-theme="dark"] .learner-item:hover {
        background-color: #1e293b !important;
      }
      html[data-theme="dark"] .co-cards {
        background: #1e1b4b !important;
        border: 1px solid #312e81 !important;
      }
      html[data-theme="dark"] .co-card {
        background: #1e293b !important;
        color: #f8fafc !important;
        border: 1px solid #334155 !important;
      }
      html[data-theme="dark"] .co-card h4 {
        color: #f8fafc !important;
      }
      html[data-theme="dark"] .co-progress,
      html[data-theme="dark"] .progress-bar {
        background: #334155 !important;
      }
      html[data-theme="dark"] .red-bold {
        color: #f87171 !important;
      }
      html[data-theme="dark"] .green-bold {
        color: #4ade80 !important;
      }
      html[data-theme="dark"] .container input,
      html[data-theme="dark"] .container select,
      html[data-theme="dark"] .container textarea {
        background: #0f172a !important;
        color: #f8fafc !important;
        border: 1px solid #475569 !important;
      }

      /* Quick-Marks Pad & Big Evaluation Summary Modal in Dark Mode */
      html[data-theme="dark"] .quick-marks-bar {
        background: #1e293b !important;
        border-color: #334155 !important;
      }
      html[data-theme="dark"] .quick-status-text,
      html[data-theme="dark"] .quick-pad-label {
        color: #f8fafc !important;
      }
      html[data-theme="dark"] .quick-status-text.warn {
        color: #fbbf24 !important;
      }
      html[data-theme="dark"] .quick-status-text.success {
        color: #4ade80 !important;
      }
      html[data-theme="dark"] .quick-hint-text {
        color: #94a3b8 !important;
      }
      html[data-theme="dark"] .quick-pad-row {
        border-top-color: #475569 !important;
      }
      html[data-theme="dark"] .quick-btn-nav {
        background: #334155 !important;
        color: #f1f5f9 !important;
      }
      html[data-theme="dark"] .quick-btn-reset {
        background: #450a0a !important;
        color: #fecaca !important;
      }
      html[data-theme="dark"] .quick-btn-view {
        background: #312e81 !important;
        color: #e0e7ff !important;
      }
      html[data-theme="dark"] .quick-marks-bar button.quick-num-btn {
        background: #0f172a !important;
        color: #f8fafc !important;
        border-color: #475569 !important;
      }
      html[data-theme="dark"] .quick-marks-bar button.quick-num-btn.is-half {
        background: #3b1219 !important;
        border-color: #be123c !important;
        color: #fda4af !important;
      }
      html[data-theme="dark"] .quick-marks-bar button.quick-half-toggle {
        background: #451a03 !important;
        color: #fcd34d !important;
        border-color: #d97706 !important;
      }
      html[data-theme="dark"] .quick-table-scroll {
        background: #0f172a !important;
        border-color: #334155 !important;
      }
      html[data-theme="dark"] tr.quick-active-row td {
        background-color: #422006 !important;
        color: #fef08a !important;
      }
      html[data-theme="dark"] tr.quick-saved-flash td {
        background-color: #052e16 !important;
      }
      html[data-theme="dark"] .big-eval-card {
        background: #111827 !important;
        color: #f8fafc !important;
        border: 1px solid #334155 !important;
      }
      html[data-theme="dark"] .big-eval-co-card.co-1 { background: #3b1219 !important; border-color: #ef4444 !important; color: #fecaca !important; }
      html[data-theme="dark"] .big-eval-co-card.co-2 { background: #172554 !important; border-color: #3b82f6 !important; color: #bfdbfe !important; }
      html[data-theme="dark"] .big-eval-co-card.co-3 { background: #064e3b !important; border-color: #10b981 !important; color: #a7f3d0 !important; }
      html[data-theme="dark"] .big-eval-co-card.co-4 { background: #2e1065 !important; border-color: #8b5cf6 !important; color: #ddd6fe !important; }
      html[data-theme="dark"] .big-eval-co-card.co-5 { background: #451a03 !important; border-color: #f59e0b !important; color: #fde68a !important; }
      html[data-theme="dark"] .big-eval-co-bar {
        background: rgba(255, 255, 255, 0.14) !important;
      }
      html[data-theme="dark"] .big-eval-btn-edit {
        background: #334155 !important;
        color: #f8fafc !important;
      }
      html[data-theme="dark"] .page-fold-front {
        background: #111827 !important;
      }
      html[data-theme="dark"] .page-fold-next {
        background:
          linear-gradient(90deg, rgba(0, 0, 0, 0.28) 0%, rgba(15, 23, 42, 0) 8%),
          repeating-linear-gradient(to bottom, #111827 0px, #111827 27px, #1e293b 28px) !important;
        border-color: #334155 !important;
      }
      html[data-theme="dark"] .page-fold-next-title {
        color: #f8fafc !important;
      }
      html[data-theme="dark"] .page-fold-next-sub {
        color: #94a3b8 !important;
      }
      html[data-theme="dark"] .page-fold-back {
        background:
          repeating-linear-gradient(to bottom, transparent 0px, transparent 27px, rgba(71, 85, 105, 0.35) 28px),
          linear-gradient(90deg, #0f172a 0%, #1e293b 16%, #111827 85%, #0f172a 100%) !important;
        border-color: #334155 !important;
      }

      @media (max-width: 640px) {
        #coThemeToggleBtn {
          right: 10px;
          bottom: calc(10px + env(safe-area-inset-bottom, 0px));
          padding: 7px 12px;
          font-size: 12px;
        }
      }

      /* Built-in Mobile & PC Camera QR Scanner Modal */
      .co-qr-scan-backdrop {
        position: fixed;
        inset: 0;
        z-index: 10040;
        background: rgba(15, 23, 42, 0.82);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 14px;
      }
      .co-qr-scan-backdrop.open {
        display: flex;
      }
      .co-qr-scan-card {
        width: 100%;
        max-width: 410px;
        background: #ffffff;
        color: #0f172a;
        border-radius: 20px;
        overflow: hidden;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5);
        font-family: 'Poppins', 'Segoe UI', Arial, sans-serif;
        text-align: center;
      }
      html[data-theme="dark"] .co-qr-scan-card {
        background: #111827;
        color: #f8fafc;
        border: 1px solid #334155;
      }
      .co-qr-scan-head {
        background: linear-gradient(120deg, #0284c7 0%, #4f46e5 100%);
        color: #ffffff;
        padding: 14px 18px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .co-qr-scan-head h3 {
        margin: 0;
        font-size: 16px;
        font-weight: 800;
      }
      .co-qr-scan-close {
        margin: 0 !important;
        min-width: auto !important;
        background: rgba(255, 255, 255, 0.22) !important;
        color: #ffffff !important;
        border: none !important;
        border-radius: 8px !important;
        padding: 4px 10px !important;
        font-size: 17px !important;
        cursor: pointer;
      }
      .co-qr-scan-body {
        padding: 16px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
      }
      .co-qr-viewfinder {
        position: relative;
        width: 100%;
        max-width: 300px;
        aspect-ratio: 1 / 1;
        background: #0f172a;
        border-radius: 14px;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .co-qr-viewfinder video {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .co-qr-aim {
        position: absolute;
        inset: 18%;
        border: 2.5px solid #4ade80;
        border-radius: 14px;
        box-shadow: 0 0 0 9999px rgba(15, 23, 42, 0.35);
        pointer-events: none;
      }
      .co-qr-scan-status {
        font-size: 13px;
        font-weight: 700;
        color: #334155;
        line-height: 1.4;
      }
      html[data-theme="dark"] .co-qr-scan-status {
        color: #cbd5e1;
      }
      .co-qr-photo-btn {
        margin: 0 !important;
        min-width: auto !important;
        width: 100%;
        background: #16a34a !important;
        color: #ffffff !important;
        border: none !important;
        border-radius: 11px !important;
        padding: 11px 16px !important;
        font-size: 14px !important;
        font-weight: 700 !important;
        cursor: pointer;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function setupThemeToggle() {
    injectThemeStyles();
    applyTheme(getSavedTheme());
    if (!document.body || document.getElementById("coThemeToggleBtn")) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "coThemeToggleBtn";
    btn.onclick = function () {
      var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
    };
    document.body.appendChild(btn);
    applyTheme(getSavedTheme());
  }

  applyTheme(getSavedTheme());
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupThemeToggle);
  } else {
    setupThemeToggle();
  }

  var isCapacitorApp = !!(
    window.AndroidBridge ||
    (window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform())
  );
  var isStandalone =
    isCapacitorApp ||
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  var PAUSE_FLAG_KEY = "comaster_remote_paused";
  var PAUSE_MSG_KEY = "comaster_pause_message";
  var PAUSE_TS_KEY = "comaster_pause_updated_at";
  var API_STATUS_URL = "https://api.github.com/repos/SACHIN1684/CO_Calculation/contents/app-status.json?ref=main";
  var RAW_STATUS_URL = "https://raw.githubusercontent.com/SACHIN1684/CO_Calculation/main/app-status.json";

  function showPauseOverlay(message) {
    if (!document.body) {
      document.addEventListener("DOMContentLoaded", function () {
        showPauseOverlay(message);
      });
      return;
    }
    var overlay = document.getElementById("coPauseOverlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "coPauseOverlay";
      overlay.style.cssText =
        "position:fixed;inset:0;z-index:999999;background:linear-gradient(155deg,#0f172a 0%,#1e1b4b 50%,#3b0764 100%);display:flex;align-items:center;justify-content:center;padding:20px;font-family:'Poppins','Segoe UI',Arial,sans-serif;";
      overlay.innerHTML =
        "<div style='background:#ffffff;color:#0f172a;border-radius:20px;max-width:420px;width:100%;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.45);text-align:center;'>" +
        "<div style='background:linear-gradient(120deg,#dc2626,#7c3aed);color:#ffffff;padding:20px;'>" +
        "<img src='co-master-logo.png' alt='CO-MASTER' style='width:58px;height:58px;background:#ffffff;border-radius:14px;padding:4px;object-fit:contain;margin-bottom:8px;box-shadow:0 4px 12px rgba(0,0,0,0.2);' />" +
        "<div style='font-size:20px;font-weight:800;'>Portal Temporarily Paused</div>" +
        "</div>" +
        "<div style='padding:20px;'>" +
        "<p id='coPauseMsgText' style='font-size:14.5px;line-height:1.55;color:#334155;margin-bottom:16px;'></p>" +
        "<button type='button' id='coPauseRetryBtn' style='background:linear-gradient(135deg,#dc2626,#7c3aed);color:#ffffff;border:none;border-radius:10px;padding:11px 22px;font-size:14px;font-weight:700;cursor:pointer;'>Check Again</button>" +
        "</div></div>";
      document.body.appendChild(overlay);
      var retryBtn = document.getElementById("coPauseRetryBtn");
      if (retryBtn) {
        retryBtn.onclick = function () {
          retryBtn.textContent = "Checking...";
          retryBtn.disabled = true;
          checkAppPauseStatus().finally(function () {
            if (document.getElementById("coPauseRetryBtn")) {
              retryBtn.textContent = "Check Again";
              retryBtn.disabled = false;
            }
          });
        };
      }
    }
    var msgEl = document.getElementById("coPauseMsgText");
    if (msgEl) {
      msgEl.textContent =
        message || "CO-MASTER is temporarily paused by Admin for maintenance. Please check back shortly.";
    }
  }

  function hidePauseOverlay() {
    var overlay = document.getElementById("coPauseOverlay");
    if (overlay) overlay.remove();
  }

  function applyPauseState(data) {
    if (!data || typeof data.active !== "boolean") return;
    var remoteTs = Date.parse(data.updatedAt || "") || 0;
    var prevTs = Number(localStorage.getItem(PAUSE_TS_KEY) || "0");
    if (remoteTs > 0 && prevTs > 0 && remoteTs < prevTs) {
      return;
    }
    if (remoteTs > 0) {
      try {
        localStorage.setItem(PAUSE_TS_KEY, String(remoteTs));
      } catch (e) {}
    }

    if (data.active === false) {
      var msg = data.message || "CO-MASTER is temporarily paused by Admin.";
      try {
        localStorage.setItem(PAUSE_FLAG_KEY, "1");
        localStorage.setItem(PAUSE_MSG_KEY, msg);
      } catch (e) {}
      showPauseOverlay(msg);
    } else {
      try {
        localStorage.removeItem(PAUSE_FLAG_KEY);
        localStorage.removeItem(PAUSE_MSG_KEY);
      } catch (e) {}
      hidePauseOverlay();
    }
  }

  function fetchJsonNoStore(url, headers) {
    return fetch(url, { cache: "no-store", headers: headers || {} }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    });
  }

  function checkAppPauseStatus() {
    if (location.pathname.endsWith("/admin.html")) {
      return Promise.resolve();
    }

    var isLocalBrowser =
      !isCapacitorApp && (location.hostname === "localhost" || location.hostname === "127.0.0.1");

    if (isLocalBrowser) {
      return fetchJsonNoStore("./app-status.json?t=" + Date.now())
        .then(applyPauseState)
        .catch(function () {});
    }

    var bust = Date.now() + "-" + Math.random().toString(36).slice(2, 6);
    var checks = [
      fetchJsonNoStore(API_STATUS_URL + "&t=" + bust, { Accept: "application/vnd.github.raw+json" }),
      fetchJsonNoStore(RAW_STATUS_URL + "?t=" + bust)
    ];
    if (!isCapacitorApp) {
      checks.push(fetchJsonNoStore("./app-status.json?t=" + bust));
    }

    return Promise.allSettled(checks).then(function (results) {
      var valid = results
        .filter(function (r) {
          return r.status === "fulfilled" && r.value && typeof r.value.active === "boolean";
        })
        .map(function (r) {
          return r.value;
        });

      if (valid.length === 0) return;
      valid.sort(function (a, b) {
        return (Date.parse(b.updatedAt || "") || 0) - (Date.parse(a.updatedAt || "") || 0);
      });
      applyPauseState(valid[0]);
    });
  }

  // Apply persisted pause immediately before network check returns
  try {
    if (!location.pathname.endsWith("/admin.html") && localStorage.getItem(PAUSE_FLAG_KEY) === "1") {
      showPauseOverlay(localStorage.getItem(PAUSE_MSG_KEY));
    }
  } catch (e) {}

  checkAppPauseStatus();
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) checkAppPauseStatus();
  });

  function showPwaUpdateBanner() {
    if (document.getElementById("pwaUpdateBanner")) return;
    var bar = document.createElement("div");
    bar.id = "pwaUpdateBanner";
    bar.style.cssText =
      "position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:99998;background:#0f172a;color:#ffffff;padding:10px 14px;border-radius:12px;box-shadow:0 10px 28px rgba(0,0,0,0.3);display:flex;align-items:center;gap:10px;font-family:'Poppins',Arial,sans-serif;font-size:13.5px;max-width:92vw;";
    var txt = document.createElement("span");
    txt.textContent = "New CO-MASTER update ready!";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Refresh";
    btn.style.cssText =
      "background:#16a34a;color:#ffffff;border:none;border-radius:8px;padding:6px 12px;font-weight:700;cursor:pointer;";
    btn.onclick = function () {
      window.location.reload();
    };
    bar.appendChild(txt);
    bar.appendChild(btn);
    document.body.appendChild(bar);
  }

  if (!isCapacitorApp && "serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker
        .register("./sw.js")
        .then(function (reg) {
          reg.addEventListener("updatefound", function () {
            var newWorker = reg.installing;
            if (!newWorker) return;
            newWorker.addEventListener("statechange", function () {
              if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                showPwaUpdateBanner();
              }
            });
          });
        })
        .catch(function () {});
    });
  }

  var deferredPrompt = null;

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredPrompt = e;
    var btn = document.getElementById("installAppBtn");
    if (btn && !isStandalone) {
      btn.style.display = "inline-block";
    }
  });

  window.addEventListener("appinstalled", function () {
    deferredPrompt = null;
    var btn = document.getElementById("installAppBtn");
    if (btn) btn.style.display = "none";
  });

  function setupInstallButton() {
    var btn = document.getElementById("installAppBtn");
    if (!btn) return;
    if (isStandalone) {
      btn.style.display = "none";
      return;
    }
    btn.addEventListener("click", function () {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.finally(function () {
          deferredPrompt = null;
        });
      } else {
        alert(
          "To install CO-MASTER as a Mobile App:\n\n" +
            "• Android (Chrome): Tap the ⋮ menu (top-right) → 'Add to Home screen' / 'Install app'.\n" +
            "• iPhone/iPad (Safari): Tap Share (□↑) → 'Add to Home Screen'."
        );
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupInstallButton);
  } else {
    setupInstallButton();
  }

  /* Shared Camera & Photo QR Scanner for Blueprint + Sync Codes */
  function loadJsQrLib() {
    if (typeof window.jsQR === "function") return Promise.resolve(true);
    return new Promise(function (resolve) {
      var s = document.createElement("script");
      s.src = "./jsQR.min.js";
      s.onload = function () {
        resolve(typeof window.jsQR === "function");
      };
      s.onerror = function () {
        resolve(false);
      };
      document.head.appendChild(s);
    });
  }

  function decodeCanvasQr(canvas, ctx, detector) {
    var w = canvas.width;
    var h = canvas.height;
    if (!w || !h) return Promise.resolve("");

    if (typeof window.jsQR === "function") {
      try {
        var imgData = ctx.getImageData(0, 0, w, h);
        var hit = window.jsQR(imgData.data, w, h, { inversionAttempts: "attemptBoth" });
        if (hit && hit.data) return Promise.resolve(String(hit.data));
      } catch (e) {}
    }

    if (detector) {
      return detector
        .detect(canvas)
        .then(function (codes) {
          return codes && codes[0] && codes[0].rawValue ? String(codes[0].rawValue) : "";
        })
        .catch(function () {
          return "";
        });
    }
    return Promise.resolve("");
  }

  window.openCoMasterQrScanner = function (onDecoded) {
    injectThemeStyles();
    var activeStream = null;
    var scanTimer = null;
    var closed = false;

    var modal = document.getElementById("coQrScannerModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "coQrScannerModal";
      modal.className = "co-qr-scan-backdrop";
      document.body.appendChild(modal);
    }

    modal.innerHTML =
      '<div class="co-qr-scan-card">' +
      '  <div class="co-qr-scan-head">' +
      '    <h3>📷 Scan CO-MASTER QR</h3>' +
      '    <button type="button" class="co-qr-scan-close" id="coQrCloseBtn">✕</button>' +
      "  </div>" +
      '  <div class="co-qr-scan-body">' +
      '    <div class="co-qr-viewfinder" id="coQrViewfinder">' +
      '      <video id="coQrVideo" playsinline muted autoplay></video>' +
      '      <div class="co-qr-aim"></div>' +
      "    </div>" +
      '    <div class="co-qr-scan-status" id="coQrScanStatus">Opening mobile camera... Point at QR code</div>' +
      '    <button type="button" class="co-qr-photo-btn" id="coQrPhotoBtn">📸 Use Phone Camera / Pick QR Image</button>' +
      '    <input type="file" id="coQrFileInput" accept="image/*" capture="environment" style="display:none;" />' +
      "  </div>" +
      "</div>";

    var video = document.getElementById("coQrVideo");
    var statusEl = document.getElementById("coQrScanStatus");
    var fileInp = document.getElementById("coQrFileInput");
    var canvas = document.createElement("canvas");
    var ctx = canvas.getContext("2d", { willReadFrequently: true });
    var detector =
      typeof window.BarcodeDetector === "function"
        ? (function () {
            try {
              return new window.BarcodeDetector({ formats: ["qr_code"] });
            } catch (e) {
              return null;
            }
          })()
        : null;

    function stopScanner() {
      closed = true;
      if (scanTimer) {
        clearInterval(scanTimer);
        scanTimer = null;
      }
      if (activeStream) {
        try {
          activeStream.getTracks().forEach(function (t) {
            t.stop();
          });
        } catch (e) {}
        activeStream = null;
      }
      modal.classList.remove("open");
    }

    function handleDetected(text) {
      if (!text || closed) return;
      stopScanner();
      if (typeof onDecoded === "function") {
        onDecoded(text);
      }
    }

    modal.onclick = function (e) {
      if (e.target === modal) stopScanner();
    };
    document.getElementById("coQrCloseBtn").onclick = stopScanner;

    document.getElementById("coQrPhotoBtn").onclick = function () {
      fileInp.click();
    };

    fileInp.onchange = function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      statusEl.textContent = "Reading QR from image...";
      loadJsQrLib().then(function () {
        var img = new Image();
        var url = URL.createObjectURL(file);
        img.onload = function () {
          var scale = Math.min(1, 900 / Math.max(img.width, img.height));
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(url);
          decodeCanvasQr(canvas, ctx, detector).then(function (txt) {
            if (txt) {
              handleDetected(txt);
            } else {
              statusEl.textContent = "❌ No QR code detected in image. Try closer/clearer photo.";
            }
          });
        };
        img.onerror = function () {
          URL.revokeObjectURL(url);
          statusEl.textContent = "❌ Could not open image.";
        };
        img.src = url;
      });
    };

    modal.classList.add("open");

    loadJsQrLib().then(function () {
      if (closed) return;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        statusEl.textContent = "Live camera not available here — tap the green button below to snap/pick QR!";
        return;
      }
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false })
        .then(function (stream) {
          if (closed) {
            stream.getTracks().forEach(function (t) { t.stop(); });
            return;
          }
          activeStream = stream;
          video.srcObject = stream;
          video.play().catch(function () {});
          statusEl.textContent = "Point camera at CO-MASTER QR Code...";

          scanTimer = setInterval(function () {
            if (closed || video.readyState < 2 || !video.videoWidth) return;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            decodeCanvasQr(canvas, ctx, detector).then(function (txt) {
              if (txt) handleDetected(txt);
            });
          }, 220);
        })
        .catch(function () {
          if (!closed) {
            statusEl.textContent = "Camera access blocked/unavailable — tap the green button below to open Camera Photo!";
          }
        });
    });
  };
})();
