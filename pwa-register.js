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
})();
