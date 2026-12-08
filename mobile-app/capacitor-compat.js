(function () {
  if (!window.AndroidBridge) return;

  function arrayBufferToBase64(buffer) {
    var binary = "";
    var bytes = new Uint8Array(buffer);
    var chunkSize = 0x8000;
    for (var i = 0; i < bytes.length; i += chunkSize) {
      var chunk = bytes.subarray(i, i + chunkSize);
      binary += String.fromCharCode.apply(null, chunk);
    }
    return btoa(binary);
  }

  function guessMime(filename) {
    var lower = String(filename || "").toLowerCase();
    if (lower.endsWith(".csv")) return "text/csv";
    if (lower.endsWith(".xlsx")) return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    if (lower.endsWith(".xls")) return "application/vnd.ms-excel";
    if (lower.endsWith(".pdf")) return "application/pdf";
    return "application/octet-stream";
  }

  function saveUrlViaBridge(url, filename) {
    fetch(url)
      .then(function (res) {
        return res.arrayBuffer().then(function (buf) {
          var mime = res.headers.get("content-type") || guessMime(filename);
          var b64 = arrayBufferToBase64(buf);
          window.AndroidBridge.saveAndOpenFile(b64, filename, mime);
        });
      })
      .catch(function (err) {
        alert("Unable to export file on device: " + (err && err.message ? err.message : err));
      });
  }

  // Hook programmatic anchor clicks used by CSV / SheetJS Excel / PDF exports
  var origAnchorClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    var href = this.getAttribute("href") || this.href || "";
    var downloadName = this.getAttribute("download") || "";

    if (href.startsWith("blob:") || href.startsWith("data:")) {
      var finalName = downloadName || "CO_MASTER_Export.csv";
      saveUrlViaBridge(this.href || href, finalName);
      return;
    }

    return origAnchorClick.apply(this, arguments);
  };

  // Intercept user taps on PDF or external Staff Portal / mailto links
  document.addEventListener(
    "click",
    function (e) {
      var anchor = e.target && e.target.closest ? e.target.closest("a") : null;
      if (!anchor) return;
      var href = anchor.getAttribute("href") || "";
      if (!href) return;

      if (href.toLowerCase().endsWith(".pdf")) {
        e.preventDefault();
        var pdfName = href.split("/").pop().split("?")[0] || "CO-MASTER_User_Guidelines.pdf";
        saveUrlViaBridge(anchor.href, pdfName);
        return;
      }

      if (/^https?:\/\//i.test(href) && anchor.origin !== window.location.origin) {
        e.preventDefault();
        window.AndroidBridge.openExternalUrl(anchor.href);
        return;
      }

      if (/^(mailto:|tel:)/i.test(href)) {
        e.preventDefault();
        window.AndroidBridge.openExternalUrl(href);
      }
    },
    true
  );

  // In-App Update Modal UI (like Play Store / standard Android apps)
  function showUpdateModal(info) {
    if (!info || !info.hasUpdate || !info.apkUrl) return;
    if (document.getElementById("coUpdateModal")) return;

    var overlay = document.createElement("div");
    overlay.id = "coUpdateModal";
    overlay.style.cssText =
      "position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.68);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:18px;font-family:'Poppins',Arial,sans-serif;";

    var card = document.createElement("div");
    card.style.cssText =
      "background:#ffffff;color:#1e293b;border-radius:16px;max-width:410px;width:100%;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.35);text-align:left;";

    var header = document.createElement("div");
    header.style.cssText =
      "background:linear-gradient(120deg,#dc2626,#7c3aed);color:#ffffff;padding:16px 20px;";
    header.innerHTML =
      "<div style='font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;opacity:0.9;'>App Update Available</div>" +
      "<div style='font-size:19px;font-weight:800;margin-top:2px;'>CO-MASTER v" +
      String(info.versionName || "New") +
      "</div>";

    var body = document.createElement("div");
    body.style.cssText = "padding:16px 20px;font-size:14px;line-height:1.5;";

    var noteEl = document.createElement("div");
    noteEl.style.cssText =
      "background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;margin-bottom:10px;font-size:13.5px;color:#334155;";
    noteEl.textContent = info.notes || "Latest portal features and fixes are ready.";

    var safeTip = document.createElement("div");
    safeTip.style.cssText = "font-size:12.5px;color:#64748b;margin-bottom:12px;";
    safeTip.textContent = "Your saved marks and uploaded student lists stay safe when updating.";

    var progressWrap = document.createElement("div");
    progressWrap.id = "coUpdateProgressWrap";
    progressWrap.style.cssText = "display:none;margin-bottom:12px;";
    progressWrap.innerHTML =
      "<div id='coUpdateProgressText' style='font-size:13px;font-weight:700;color:#4f46e5;margin-bottom:6px;'>Downloading update... 0%</div>" +
      "<div style='width:100%;height:8px;background:#e2e8f0;border-radius:999px;overflow:hidden;'>" +
      "<div id='coUpdateProgressBar' style='width:0%;height:100%;background:linear-gradient(90deg,#dc2626,#7c3aed);transition:width 0.15s;'></div>" +
      "</div>";

    var actions = document.createElement("div");
    actions.style.cssText = "display:flex;gap:10px;justify-content:flex-end;";

    var laterBtn = document.createElement("button");
    laterBtn.type = "button";
    laterBtn.textContent = "Later";
    laterBtn.style.cssText =
      "padding:10px 16px;border-radius:10px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;font-weight:700;font-size:14px;cursor:pointer;";
    laterBtn.onclick = function () {
      try {
        sessionStorage.setItem("comaster_update_dismissed", String(info.versionCode || "1"));
      } catch (e) {}
      overlay.remove();
    };

    var updateBtn = document.createElement("button");
    updateBtn.type = "button";
    updateBtn.textContent = "Update Now";
    updateBtn.style.cssText =
      "padding:10px 18px;border-radius:10px;border:none;background:#16a34a;color:#ffffff;font-weight:700;font-size:14px;cursor:pointer;";
    updateBtn.onclick = function () {
      updateBtn.disabled = true;
      updateBtn.textContent = "Downloading...";
      updateBtn.style.opacity = "0.75";
      progressWrap.style.display = "block";
      window.AndroidBridge.downloadAndInstallUpdate(info.apkUrl);
    };

    window.__onCoMasterUpdateProgress = function (pct) {
      var text = document.getElementById("coUpdateProgressText");
      var bar = document.getElementById("coUpdateProgressBar");
      if (text) text.textContent = pct >= 100 ? "Download complete! Opening installer..." : "Downloading update... " + pct + "%";
      if (bar) bar.style.width = Math.max(0, Math.min(100, pct)) + "%";
      if (pct >= 100 && updateBtn) {
        updateBtn.disabled = false;
        updateBtn.style.opacity = "1";
        updateBtn.textContent = "Install Update";
      }
    };

    window.__onCoMasterUpdateError = function (err) {
      updateBtn.disabled = false;
      updateBtn.style.opacity = "1";
      updateBtn.textContent = "Retry Update";
      var text = document.getElementById("coUpdateProgressText");
      if (text) {
        text.style.color = "#b91c1c";
        text.textContent =
          err === "permission_required"
            ? "Please allow 'Install unknown apps' in Settings, then tap Retry Update."
            : "Update error: " + err;
      }
    };

    actions.appendChild(laterBtn);
    actions.appendChild(updateBtn);
    body.appendChild(noteEl);
    body.appendChild(safeTip);
    body.appendChild(progressWrap);
    body.appendChild(actions);
    card.appendChild(header);
    card.appendChild(body);
    overlay.appendChild(card);
    document.body.appendChild(overlay);
  }

  window.__onCoMasterUpdateCheck = function (info) {
    if (!info || !info.hasUpdate) return;
    try {
      if (sessionStorage.getItem("comaster_update_dismissed") === String(info.versionCode || "")) {
        return;
      }
    } catch (e) {}
    showUpdateModal(info);
  };

  function triggerUpdateCheck() {
    if (typeof window.AndroidBridge.checkForUpdate === "function") {
      setTimeout(function () {
        window.AndroidBridge.checkForUpdate();
      }, 900);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", triggerUpdateCheck);
  } else {
    triggerUpdateCheck();
  }
})();
