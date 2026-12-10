(function () {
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
