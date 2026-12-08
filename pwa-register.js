(function () {
  var isCapacitorApp = !!(
    window.AndroidBridge ||
    (window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform())
  );
  var isStandalone =
    isCapacitorApp ||
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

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
