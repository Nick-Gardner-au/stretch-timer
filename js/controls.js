// Pieces shared by the three apps: the Sound section of Settings and the "up next" instructions
// shown during a transition.

function el(tag, attrs = {}, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") e.className = v;
    else e.setAttribute(k, v);
  }
  e.append(...children);
  return e;
}

// Heading and three switches. Changes apply at once (also during a workout); onChange(key, on).
export function soundSection(cfg, onChange, player = null) {
  const row = (key, label) => {
    const box = el("input", { type: "checkbox" });
    box.checked = Boolean(cfg[key]);
    box.addEventListener("change", () => onChange(key, box.checked));
    return el("label", { class: "form-row" }, el("span", {}, label), box);
  };
  const items = [
    el("h2", {}, "SOUND"),
    row("sound", "Sound"),
    row("voice", "Voice (counts and exercise names)"),
    row("ticks", "Tick every second"),
  ];
  if (player) {
    const status = el("p", { class: "hint" }, "Voice needs Sound and Voice on, and a voice installed on the device.");
    const btn = el("button", { class: "btn" }, "Test voice");
    btn.addEventListener("click", async () => {
      player.unlock();
      status.textContent = "Testing…";
      status.textContent = await player.testVoice();
    });
    items.push(el("div", { class: "row-btns" }, btn), status);
  }
  return items;
}

// Fills the "up next" panel: numbered steps, or a single line when there is only a cue.
// The text shrinks (down to 11px) until every step fits the panel.
export function fillNextSteps(box, steps) {
  const list = (steps || []).filter(Boolean);
  if (list.length > 1) box.replaceChildren(el("ol", {}, ...list.map((s) => el("li", {}, s))));
  else box.replaceChildren(el("p", {}, list[0] || ""));
  box.style.fontSize = "";
  requestAnimationFrame(() => {
    let size = parseFloat(getComputedStyle(box).fontSize);
    while (box.scrollHeight > box.clientHeight + 1 && size > 11) {
      size -= 1;
      box.style.fontSize = `${size}px`;
    }
  });
}

// Photo credit line for a Wikimedia Commons picture: "Photo: artist · licence · Wikimedia Commons".
export function photoCredit(p) {
  if (p.supplied) return el("p", { class: "credit" }, p.source ? `Image: ${p.source} (supplied)` : "Image: supplied");
  const link = (href, text) => {
    const a = el("a", { href, target: "_blank", rel: "noopener" }, text);
    return a;
  };
  const parts = ["Photo: ", p.artist || "unknown", " · ",
    p.licenseUrl ? link(p.licenseUrl, p.license) : p.license, " · ", link(p.page, "Wikimedia Commons"),
    p.cropped ? " (cropped, resized)" : " (resized)"];
  return el("p", { class: "credit" }, ...parts);
}

// Large picture with its credit, for exercise pages.
export function photoFigure(src, p, alt) {
  const img = el("img", { class: "ex-photo-large", src, alt: alt || "", loading: "lazy", decoding: "async" });
  return el("figure", { class: "photo-figure" }, img, photoCredit(p));
}
