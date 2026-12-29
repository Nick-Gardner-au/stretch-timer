// Copies the web app (the repository root, minus the desktop folder and tests) into desktop/web so it
// can be bundled into the desktop app. Run automatically by `npm start` and the build scripts.

const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..", "..");
const DEST = path.resolve(__dirname, "..", "web");
const INCLUDE = ["index.html", "timer.html", "styles.css", "manifest.webmanifest", "sw.js", "js", "fonts", "icons", "img", "pilates", "mobility", "flexibility"];
const SKIP = new Set(["tests.html"]);

function copy(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const name of fs.readdirSync(src)) if (!SKIP.has(name)) copy(path.join(src, name), path.join(dest, name));
  } else fs.copyFileSync(src, dest);
}

fs.rmSync(DEST, { recursive: true, force: true });
fs.mkdirSync(DEST, { recursive: true });
for (const item of INCLUDE) copy(path.join(ROOT, item), path.join(DEST, item));
// STANDALONE=1: a build without sync between devices. js/sync.js becomes a stub that does nothing and the
// home screen's sync panel is removed, so the app never contacts GitHub.
if (process.env.STANDALONE) {
  fs.copyFileSync(path.join(__dirname, "sync-stub.js"), path.join(DEST, "js", "sync.js"));
  const page = path.join(DEST, "index.html");
  let html = fs.readFileSync(page, "utf8");
  const panel = '<section id="sync" class="sync-panel"></section>';
  const note = "Each app keeps its own settings on this device. With sync on, Pilates, Mobility and Flexibility progress is shared between your devices.";
  if (!html.includes(panel) || !html.includes(note)) throw new Error("index.html changed: update the standalone patch in copy-web.js");
  html = html.replace(panel, '<section id="sync" hidden></section>').replace(note, "Each app keeps its own settings and progress on this device only.");
  fs.writeFileSync(page, html);
  console.log("Standalone build: sync removed");
}
console.log(`Copied web app to ${path.relative(process.cwd(), DEST) || DEST}`);
