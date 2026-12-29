// Connects the Flexibility page (a plain script) to the shared Training modules: the app switcher,
// sync between devices and offline support.
import { switcherItems, rememberApp } from "../../js/apps.js";
import { autoSync, syncSoon, watchVisibility } from "../../js/sync.js";

rememberApp("flexibility");
window.flexBridge = { switcherItems, syncSoon };
window.addEventListener("training-sync", (e) => {
  if (e.detail && e.detail.localChanged && window.flexReload) window.flexReload();
});
watchVisibility();
autoSync();

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
