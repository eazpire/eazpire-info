import {
  ideasBoard,
  designsGallery,
  blankProducts,
  designedProducts,
  worldFlags,
  marketplaces,
  contentCreations,
  socialChannels,
  heroFlow,
} from "./visuals.js";

const CATEGORIES = [
  { id: "research", label: "Research" },
  { id: "design", label: "Design" },
  { id: "products", label: "Products" },
  { id: "worldwide", label: "Languages" },
  { id: "marketplaces", label: "Marketplaces" },
  { id: "marketing", label: "Marketing" },
];

/** Visual journey steps (illustrative, not text cards). */
const STEPS = [
  {
    kind: "hero",
    categoryId: null,
    eyebrow: "Creator overview",
    title: "From one idea<br />to a world of products",
    body: "A single creator flow — from the first spark to social content on marketplaces worldwide.",
    hint: true,
    visual: heroFlow,
    layout: "hero",
  },
  {
    kind: "category",
    categoryId: "research",
    eyebrow: "01 · Research",
    title: "Design ideas",
    body: "Mood, trends, and sparks — the starting board before you create.",
    visual: ideasBoard,
  },
  {
    kind: "feature",
    categoryId: "research",
    eyebrow: "Research",
    title: "Inspiration tiles",
    body: "Collect references and directions that feed the next design.",
    visual: ideasBoard,
  },
  {
    kind: "category",
    categoryId: "design",
    eyebrow: "02 · Design",
    title: "Your designs",
    body: "Artwork ready to place — marks, typography, and motifs.",
    visual: designsGallery,
  },
  {
    kind: "feature",
    categoryId: "design",
    eyebrow: "Design",
    title: "Design gallery",
    body: "Iterate versions until the look feels unmistakably yours.",
    visual: designsGallery,
  },
  {
    kind: "category",
    categoryId: "products",
    eyebrow: "03 · Products",
    title: "Blank products",
    body: "A catalog of goods waiting for your artwork.",
    visual: blankProducts,
  },
  {
    kind: "feature",
    categoryId: "products",
    eyebrow: "Products",
    title: "Products with designs",
    body: "One artwork mapped onto tees, hoodies, mugs, totes — preview-ready.",
    visual: designedProducts,
  },
  {
    kind: "category",
    categoryId: "worldwide",
    eyebrow: "04 · Languages",
    title: "Every language",
    body: "The platform is available in all languages — storefront and creator flow, wherever your audience is.",
    visual: worldFlags,
  },
  {
    kind: "feature",
    categoryId: "worldwide",
    eyebrow: "Languages",
    title: "Speak every locale",
    body: "Creators and shoppers use the platform in their language — flags mark the locales, not country limits.",
    visual: worldFlags,
  },
  {
    kind: "category",
    categoryId: "marketplaces",
    eyebrow: "05 · Marketplaces",
    title: "Marketplaces",
    body: "Publish once — meet shoppers where they already buy.",
    visual: marketplaces,
  },
  {
    kind: "feature",
    categoryId: "marketplaces",
    eyebrow: "Marketplaces",
    title: "Channel grid",
    body: "Shopify today, more storefronts in the journey ahead.",
    visual: marketplaces,
  },
  {
    kind: "category",
    categoryId: "marketing",
    eyebrow: "06 · Marketing",
    title: "Content creations",
    body: "Videos, stories, and hero images born from your products.",
    visual: contentCreations,
  },
  {
    kind: "feature",
    categoryId: "marketing",
    eyebrow: "Marketing",
    title: "Social channels",
    body: "Ship content to Instagram, TikTok, YouTube, and more.",
    visual: socialChannels,
  },
  {
    kind: "cta",
    categoryId: "marketing",
    eyebrow: "Kickstarter-ready story",
    title: "One click. Global reach.",
    body: "Idea → design → products → every language → markets → marketing — one creator flow.",
    cta: true,
    visual: heroFlow,
  },
];

const tabsEl = document.getElementById("tabs");
const carouselEl = document.getElementById("carousel");
const stageFrame = document.getElementById("stageFrame");
const progressBar = document.getElementById("progressBar");
const stepLabel = document.getElementById("stepLabel");
const carouselPrev = document.getElementById("carouselPrev");
const carouselNext = document.getElementById("carouselNext");
const jumpCta = document.getElementById("jumpCta");

/** @type {{ kind: string, categoryId: string|null, html: string }[]} */
const scenes = [];

let index = 0;
let busy = false;
let queuedDelta = 0;
let touchStartY = null;
let wheelPixels = 0;
let wheelFlushTimer = null;
const WHEEL_FLUSH_MS = 48;
const MAX_JUMP = 8;

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function buildScenes() {
  scenes.length = 0;

  for (const step of STEPS) {
    const visualHtml = step.visual ? step.visual() : "";
    const hint = step.hint
      ? `<div class="hero-hint"><span class="scroll-dot"></span>Scroll harder to jump further</div>`
      : "";
    const cta = step.cta
      ? `<div class="cta-row">
          <a class="btn primary" href="#">Reserve early access</a>
          <a class="btn ghost" href="../.." title="Repo root (local only)">Back to repo</a>
        </div>
        <p class="proto-note">Local prototype · IDEA-061 · visual stage</p>`
      : "";

    const titleTag = step.kind === "hero" ? "h1" : "h2";

    scenes.push({
      kind: step.kind,
      categoryId: step.categoryId,
      layoutClass: step.layout === "hero" ? " slide--hero" : "",
      html: `
        <div class="slide-copy">
          <p class="eyebrow">${escapeHtml(step.eyebrow)}</p>
          <${titleTag}>${step.title}</${titleTag}>
          <p class="slide-body">${escapeHtml(step.body)}</p>
          ${hint}
          ${cta}
        </div>
        ${visualHtml}
      `,
    });
  }
}

function renderNav() {
  tabsEl.innerHTML = CATEGORIES.map(
    (c) =>
      `<button type="button" class="tab" data-id="${c.id}">${escapeHtml(c.label)}</button>`
  ).join("");

  carouselEl.innerHTML = CATEGORIES.map(
    (c) =>
      `<button type="button" class="carousel-chip" data-id="${c.id}">${escapeHtml(c.label)}</button>`
  ).join("");
}

function setActiveCategory(categoryId) {
  document.querySelectorAll(".tab, .carousel-chip").forEach((el) => {
    const on = Boolean(categoryId) && el.dataset.id === categoryId;
    el.classList.toggle("is-active", on);
    if (on) el.setAttribute("aria-current", "true");
    else el.removeAttribute("aria-current");
  });

  if (categoryId) {
    const chip = carouselEl.querySelector(`[data-id="${categoryId}"]`);
    if (chip) {
      chip.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }
}

function updateChrome() {
  const total = scenes.length;
  const current = index + 1;
  stepLabel.textContent = `${String(current).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
  progressBar.style.width = `${(current / total) * 100}%`;
  setActiveCategory(scenes[index]?.categoryId ?? null);
}

function getDurationMs() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--duration").trim();
  if (raw.endsWith("ms")) return Number.parseFloat(raw) || 620;
  if (raw.endsWith("s")) return (Number.parseFloat(raw) || 0.62) * 1000;
  return 620;
}

function showScene(nextIndex, direction) {
  if (busy) return;
  if (nextIndex < 0 || nextIndex >= scenes.length) return;
  if (nextIndex === index && stageFrame.querySelector(".slide.is-active")) {
    updateChrome();
    return;
  }

  busy = true;
  const incoming = scenes[nextIndex];
  const outgoing = stageFrame.querySelector(".slide.is-active");

  const enterClass = direction > 0 ? "from-down" : "from-up";
  const leaveClass = direction > 0 ? "to-up" : "to-down";

  const nextEl = document.createElement("div");
  const layoutClass = incoming.layoutClass || "";
  nextEl.className = `slide is-active ${enterClass}${layoutClass}`.trim();
  nextEl.innerHTML = incoming.html;
  stageFrame.appendChild(nextEl);

  if (outgoing) {
    outgoing.classList.remove("is-active", "from-down", "from-up");
    outgoing.classList.add(leaveClass);
  }

  index = nextIndex;
  updateChrome();

  const ms = getDurationMs();
  window.setTimeout(() => {
    if (outgoing?.parentNode) outgoing.remove();
    nextEl.classList.remove("from-down", "from-up");
    busy = false;
    if (queuedDelta) {
      const q = queuedDelta;
      queuedDelta = 0;
      go(q);
    }
  }, ms + 20);
}

function stepsFromIntensity(magnitude) {
  const m = Math.abs(magnitude);
  if (m < 18) return 0;
  if (m < 70) return 1;
  if (m < 140) return 2;
  if (m < 220) return 3;
  if (m < 320) return 4;
  if (m < 450) return 5;
  if (m < 600) return 6;
  if (m < 800) return 7;
  return MAX_JUMP;
}

function normalizeWheelDelta(event) {
  let dy = event.deltaY;
  if (event.deltaMode === 1) dy *= 16;
  else if (event.deltaMode === 2) dy *= 900;
  return dy;
}

function go(delta) {
  if (!delta) return;

  if (busy) {
    queuedDelta += delta;
    queuedDelta = Math.max(-MAX_JUMP * 2, Math.min(MAX_JUMP * 2, queuedDelta));
    return;
  }

  const next = Math.max(0, Math.min(scenes.length - 1, index + delta));
  if (next === index) return;
  showScene(next, delta > 0 ? 1 : -1);
}

function flushWheel() {
  wheelFlushTimer = null;
  const pixels = wheelPixels;
  wheelPixels = 0;
  const steps = stepsFromIntensity(pixels);
  if (!steps) return;
  go(pixels > 0 ? steps : -steps);
}

function jumpToCategory(categoryId) {
  const target = scenes.findIndex((s) => s.categoryId === categoryId && s.kind === "category");
  if (target < 0) return;
  const direction = target >= index ? 1 : -1;
  showScene(target, direction || 1);
}

function jumpToCta() {
  const target = scenes.findIndex((s) => s.kind === "cta");
  if (target < 0) return;
  showScene(target, target >= index ? 1 : -1);
}

function stepCategory(dir) {
  const order = CATEGORIES.map((c) => c.id);
  const currentId = scenes[index]?.categoryId;
  let pos = order.indexOf(currentId);
  if (pos < 0) pos = dir > 0 ? -1 : 0;
  const nextId = order[pos + dir];
  if (!nextId) {
    if (dir > 0) jumpToCta();
    else showScene(0, -1);
    return;
  }
  jumpToCategory(nextId);
}

function bindControls() {
  document.querySelectorAll(".tab, .carousel-chip").forEach((el) => {
    el.addEventListener("click", () => jumpToCategory(el.dataset.id));
  });

  carouselPrev.addEventListener("click", () => stepCategory(-1));
  carouselNext.addEventListener("click", () => stepCategory(1));
  jumpCta.addEventListener("click", jumpToCta);

  window.addEventListener(
    "wheel",
    (event) => {
      if (event.target.closest?.(".carousel")) return;
      event.preventDefault();
      const dy = normalizeWheelDelta(event);
      if (Math.abs(dy) < 1) return;

      if (wheelPixels !== 0 && Math.sign(wheelPixels) !== Math.sign(dy)) {
        flushWheel();
      }

      wheelPixels += dy;

      if (Math.abs(wheelPixels) >= 140) {
        if (wheelFlushTimer) {
          clearTimeout(wheelFlushTimer);
          wheelFlushTimer = null;
        }
        flushWheel();
        return;
      }

      if (wheelFlushTimer) clearTimeout(wheelFlushTimer);
      wheelFlushTimer = window.setTimeout(flushWheel, WHEEL_FLUSH_MS);
    },
    { passive: false }
  );

  window.addEventListener(
    "touchstart",
    (event) => {
      if (event.target.closest?.(".site-header")) {
        touchStartY = null;
        return;
      }
      touchStartY = event.changedTouches[0]?.clientY ?? null;
    },
    { passive: true }
  );

  window.addEventListener(
    "touchend",
    (event) => {
      if (touchStartY == null) return;
      const endY = event.changedTouches[0]?.clientY ?? touchStartY;
      const dy = touchStartY - endY;
      touchStartY = null;
      const steps = stepsFromIntensity(dy * 1.35);
      if (!steps) return;
      go(dy > 0 ? steps : -steps);
    },
    { passive: true }
  );

  window.addEventListener("keydown", (event) => {
    if (event.defaultPrevented) return;
    const tag = event.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || event.target?.isContentEditable) return;

    if (event.key === "ArrowDown" || event.key === " " || event.key === "Spacebar") {
      event.preventDefault();
      go(1);
    } else if (event.key === "PageDown") {
      event.preventDefault();
      go(3);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      go(-1);
    } else if (event.key === "PageUp") {
      event.preventDefault();
      go(-3);
    } else if (event.key === "Home") {
      event.preventDefault();
      showScene(0, -1);
    } else if (event.key === "End") {
      event.preventDefault();
      jumpToCta();
    }
  });
}

function init() {
  buildScenes();
  renderNav();
  bindControls();

  const first = document.createElement("div");
  first.className = `slide is-active${scenes[0].layoutClass || ""}`.trim();
  first.innerHTML = scenes[0].html;
  stageFrame.appendChild(first);
  updateChrome();

  window.__universe = { go, jumpToCategory, get index() { return index; }, scenes };
}

init();
