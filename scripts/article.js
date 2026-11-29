// Shared behaviour for the minimal article pages: theme switch, section rail, back-to-top,
// code copy buttons and MCQ answer reveal. Markdown pages are rendered by modules/markdown.js.
import { initMarkdownPage } from "./modules/markdown.js";
import { initPwa } from "./modules/ui/pwa.js";

const GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';

function initTheme() {
  const box = document.createElement("div");
  box.className = "a-settings";
  box.innerHTML = `
    <div class="a-panel" id="a-theme-panel" role="radiogroup" aria-label="Theme">
      <button class="a-theme-opt" role="radio" data-theme="system"><span class="sw sys"></span>System<span class="ck">✓</span></button>
      <button class="a-theme-opt" role="radio" data-theme="light"><span class="sw lt"></span>Light<span class="ck">✓</span></button>
      <button class="a-theme-opt" role="radio" data-theme="dark"><span class="sw dk"></span>Dark<span class="ck">✓</span></button>
    </div>
    <button class="a-gear" aria-label="Theme" aria-expanded="false" aria-controls="a-theme-panel">${GEAR}</button>`;
  document.body.append(box);
  const gear = box.querySelector(".a-gear");
  const root = document.documentElement;
  const opts = [...box.querySelectorAll(".a-theme-opt")];
  const mark = () => {
    const current = root.getAttribute("data-theme") || "system";
    opts.forEach((o) => o.setAttribute("aria-checked", String(o.dataset.theme === current)));
  };
  const apply = (theme) => {
    if (theme === "system") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", theme);
    try {
      if (theme === "system") localStorage.removeItem("theme");
      else localStorage.setItem("theme", theme);
    } catch {}
    mark();
  };
  const toggle = (open) => {
    box.classList.toggle("open", open);
    gear.setAttribute("aria-expanded", String(open));
  };
  gear.addEventListener("click", (e) => { e.stopPropagation(); toggle(!box.classList.contains("open")); });
  opts.forEach((o) => o.addEventListener("click", (e) => { e.stopPropagation(); apply(o.dataset.theme); }));
  document.addEventListener("click", (e) => { if (!box.contains(e.target)) toggle(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") toggle(false); });
  mark();
}

function initToTop() {
  const btn = document.createElement("button");
  btn.className = "a-totop";
  btn.setAttribute("aria-label", "Back to top");
  btn.innerHTML = `Top<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3.5M3.5 7.5L8 3l4.5 4.5"/></svg>`;
  document.body.append(btn);
  addEventListener("scroll", () => btn.classList.toggle("show", document.documentElement.scrollTop > 600), { passive: true });
  btn.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
}

// Floating rail: one bar per h2, the active section's h3s unfold beneath it.
function initRail(scope) {
  const old = document.querySelector(".a-rail");
  if (old) old.remove();
  const headings = [...scope.querySelectorAll("h2")].filter((h) => h.closest("[id]"));
  if (headings.length < 2) return;
  const rail = document.createElement("nav");
  rail.className = "a-rail";
  rail.setAttribute("aria-label", "Sections");
  const all = [];
  const makeLink = (id, text) => {
    const a = document.createElement("a");
    a.href = `#${id}`;
    a.innerHTML = '<span class="lbl"></span><span class="bar"></span>';
    a.querySelector(".lbl").textContent = text;
    return a;
  };
  headings.forEach((h2) => {
    const host = h2.id ? h2 : h2.closest("[id]");
    const sec = document.createElement("div");
    sec.className = "sec";
    const label = h2.textContent.replace(/^\s*\d+[.)]?\s*/, "").trim();
    const a = makeLink(host.id, label.length > 28 ? `${label.slice(0, 27)}…` : label);
    sec.append(a);
    const subs = document.createElement("div");
    subs.className = "subs";
    const container = host === h2 ? null : host;
    const h3s = container ? [...container.querySelectorAll("h3")] : [];
    h3s.forEach((h3, i) => {
      if (!h3.id) h3.id = `${host.id}-${i + 1}`;
      const text = h3.textContent.trim();
      const sa = makeLink(h3.id, text.length > 30 ? `${text.slice(0, 29)}…` : text);
      subs.append(sa);
      all.push({ el: h3, link: sa, sec, sub: true });
    });
    if (subs.children.length) sec.append(subs);
    rail.append(sec);
    all.push({ el: host, link: a, sec, sub: false });
  });
  document.body.append(rail);
  const order = all.slice().sort((x, y) => x.el.getBoundingClientRect().top - y.el.getBoundingClientRect().top);
  let ticking = false;
  const update = () => {
    ticking = false;
    const line = innerHeight * 0.35;
    let cur = null;
    for (const it of order) {
      if (it.el.getBoundingClientRect().top <= line) cur = it;
      else break;
    }
    rail.querySelectorAll(".sec.active").forEach((e) => e.classList.remove("active"));
    rail.querySelectorAll("a.on").forEach((e) => e.classList.remove("on"));
    if (!cur) { rail.style.opacity = 0.6; return; }
    rail.style.opacity = 1;
    cur.sec.classList.add("active");
    if (cur.sub) cur.link.classList.add("on");
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", update);
  update();
}

// "1. Foundations" under a "01" label reads twice, and "2.1 Definition" numbering on sub-headings
// is replaced by the accent rule; drop the leading number from the text.
const LEADING_NUMBER = /^\s*(?:\d+(?:\.\d+)+\.?|\d+[.)])\s+/;
function stripLeadingNumber(el) {
  const node = [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
  if (node && LEADING_NUMBER.test(node.textContent)) node.textContent = node.textContent.replace(LEADING_NUMBER, "");
}

function enhanceContent(scope) {
  scope.querySelectorAll(".study-markdown__section-header h2, .study-outline__link span:last-child, .study-markdown h3").forEach(stripLeadingNumber);
  scope.querySelectorAll("pre").forEach((pre) => {
    const host = pre.closest(".study-code") || pre.parentElement;
    if (host.querySelector(":scope > .a-copy")) return;
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    const b = document.createElement("button");
    b.className = "a-copy";
    b.textContent = "Copy";
    b.addEventListener("click", () => {
      navigator.clipboard.writeText(pre.innerText).then(() => {
        b.textContent = "Copied";
        setTimeout(() => { b.textContent = "Copy"; }, 1500);
      }).catch(() => { b.textContent = "Select & copy"; });
    });
    host.append(b);
  });
  // MCQ answers stay hidden until asked for.
  scope.querySelectorAll(".study-mcq__feedback").forEach((fb) => {
    if (fb.parentElement.tagName === "DETAILS") return;
    const d = document.createElement("details");
    const s = document.createElement("summary");
    s.textContent = "Show answer";
    fb.before(d);
    d.append(s, fb);
  });
}

export function initArticle(scope = document.querySelector(".a-main") || document.body) {
  initTheme();
  initToTop();
  enhanceContent(scope);
  initRail(scope);
}

window.addEventListener("DOMContentLoaded", () => {
  initPwa();
  const scope = document.querySelector(".a-main") || document.body;
  initArticle(scope);
  window.addEventListener("tutor:page-content-ready", () => {
    enhanceContent(scope);
    initRail(scope);
  });
  initMarkdownPage();
});
