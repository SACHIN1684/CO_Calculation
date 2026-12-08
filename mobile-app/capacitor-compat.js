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
})();
