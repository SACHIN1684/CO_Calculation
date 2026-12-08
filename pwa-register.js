(function () {
  var isCapacitorApp = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform());
  var isStandalone =
    isCapacitorApp ||
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  if (!isCapacitorApp && "serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js").catch(function () {
        // Ignore registration issues on unsupported local origins
      });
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
