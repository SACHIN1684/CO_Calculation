import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const wwwDir = path.join(__dirname, "www");

const staticFiles = [
  "index.html",
  "EST_CO_Calc_WOL.html",
  "EST_CO_Calc.html",
  "EST_CO_Calc_WL.html",
  "EST_CO_Calc_WL2.html",
  "MST_CO_Calc_WoL.html",
  "MST_CO_Calc.html",
  "MST_CO_Calc_WL.html",
  "MST_CO_Calc_WL2.html",
  "Contact.html",
  "blueprint-ui.css",
  "blueprint-ui.js",
  "voice-marks.js",
  "pwa-register.js",
  "jsQR.min.js",
  "co-master-logo.png",
  "Logo.png",
  "logo2.png",
  "CO-MASTER_User_Guidelines.pdf",
  "manifest.webmanifest",
  "app-status.json"
];

fs.rmSync(wwwDir, { recursive: true, force: true });
fs.mkdirSync(wwwDir, { recursive: true });

for (const file of staticFiles) {
  const src = path.join(rootDir, file);
  const dest = path.join(wwwDir, file);
  if (!fs.existsSync(src)) {
    console.warn("Skipping missing file:", file);
    continue;
  }
  if (file.endsWith(".html")) {
    let html = fs.readFileSync(src, "utf8");
    if (!html.includes("capacitor-compat.js")) {
      html = html.replace(
        /<\/head>/i,
        '  <script src="capacitor-compat.js" defer></script>\n</head>'
      );
    }
    fs.writeFileSync(dest, html, "utf8");
  } else {
    fs.copyFileSync(src, dest);
  }
}

// Copy PWA icons folder if present
const iconsSrc = path.join(rootDir, "icons");
const iconsDest = path.join(wwwDir, "icons");
if (fs.existsSync(iconsSrc)) {
  fs.cpSync(iconsSrc, iconsDest, { recursive: true });
}

// Copy capacitor-compat.js into www/
fs.copyFileSync(
  path.join(__dirname, "capacitor-compat.js"),
  path.join(wwwDir, "capacitor-compat.js")
);

console.log("Synced portal files into mobile-app/www");
