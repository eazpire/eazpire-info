/**
 * Pure HTML builders for illustrative Universe scenes.
 * Flags use the same shop method as theme locale UI:
 * flagcdn.com PNG as CSS background-image (see eaz-locale-loader / eaz-topbar).
 */

/** ISO 3166-1 alpha-2 → flagcdn PNG URL (shop: eaz-locale-loader getFlagUrl). */
function flagUrl(code) {
  const c = String(code || "")
    .trim()
    .toLowerCase();
  if (!/^[a-z]{2}$/.test(c)) return "";
  return `https://flagcdn.com/w80/${c}.png`;
}

/** Circular flag span — same markup pattern as .eaz-country-modal__flag / .topbar-flag. */
function flagSpan(code, className = "uni-flag") {
  const url = flagUrl(code);
  if (!url) return `<span class="${className} ${className}--empty" aria-hidden="true"></span>`;
  return `<span class="${className}" style="background-image:url(${url})" aria-hidden="true"></span>`;
}

export function ideasBoard() {
  const ideas = [
    { t: "Neon dragon", c: "idea-a" },
    { t: "Retro wave", c: "idea-b" },
    { t: "Minimal mark", c: "idea-c" },
    { t: "Street typo", c: "idea-d" },
    { t: "Botanic", c: "idea-e" },
    { t: "Cosmic", c: "idea-f" },
  ];
  return `
    <div class="viz viz-ideas" aria-hidden="true">
      ${ideas
        .map(
          (i, n) => `
        <div class="idea-tile ${i.c}" style="--i:${n}">
          <div class="idea-art"></div>
          <span>${i.t}</span>
        </div>`
        )
        .join("")}
    </div>
  `;
}

export function designsGallery() {
  const designs = [
    { name: "Orbit Mark", c: "des-a" },
    { name: "Flux Type", c: "des-b" },
    { name: "Aura Crest", c: "des-c" },
    { name: "Signal Grid", c: "des-d" },
  ];
  return `
    <div class="viz viz-designs" aria-hidden="true">
      ${designs
        .map(
          (d) => `
        <figure class="design-card ${d.c}">
          <div class="design-canvas"><div class="design-motif"></div></div>
          <figcaption>${d.name}</figcaption>
        </figure>`
        )
        .join("")}
    </div>
  `;
}

function productSvg(kind, withDesign = false) {
  const gid = `pg-${kind}-${withDesign ? "d" : "b"}`;
  const art = withDesign
    ? `<g class="print">
        <circle cx="50" cy="48" r="14" fill="url(#${gid})" opacity="0.95"/>
        <path d="M42 48h16M50 40v16" stroke="#fff" stroke-width="2" opacity="0.85"/>
      </g>`
    : `<rect class="blank" x="38" y="38" width="24" height="24" rx="4" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.15)" stroke-dasharray="3 3"/>`;

  const defs = withDesign
    ? `<defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ff7a3d"/>
          <stop offset="100%" stop-color="#5f8fb8"/>
        </linearGradient>
      </defs>`
    : "";

  if (kind === "tee") {
    return `
      <svg viewBox="0 0 100 110" class="prod-svg">
        ${defs}
        <path class="garment" d="M22 28 L38 18 L50 24 L62 18 L78 28 L70 38 L70 96 L30 96 L30 38 Z" />
        ${art}
      </svg>`;
  }
  if (kind === "hoodie") {
    return `
      <svg viewBox="0 0 100 110" class="prod-svg">
        ${defs}
        <path class="garment" d="M24 34 L36 20 Q50 12 64 20 L76 34 L68 42 L68 98 L32 98 L32 42 Z" />
        <path class="hood" d="M36 28 Q50 18 64 28 Q50 36 36 28" fill="rgba(0,0,0,0.18)"/>
        ${art}
      </svg>`;
  }
  if (kind === "mug") {
    return `
      <svg viewBox="0 0 100 110" class="prod-svg">
        ${defs}
        <rect class="garment" x="28" y="28" width="40" height="54" rx="6"/>
        <path d="M68 40 h10 a10 10 0 0 1 0 28 h-10" fill="none" stroke="currentColor" stroke-width="5" opacity="0.45"/>
        ${withDesign ? `<g class="print" transform="translate(0,4)"><circle cx="48" cy="52" r="11" fill="url(#${gid})"/></g>` : art}
      </svg>`;
  }
  return `
    <svg viewBox="0 0 100 110" class="prod-svg">
      ${defs}
      <path class="garment" d="M30 36 h40 l6 58 H24 Z"/>
      <path d="M36 36 V28 a14 10 0 0 1 28 0 v8" fill="none" stroke="currentColor" stroke-width="4" opacity="0.4"/>
      ${art}
    </svg>`;
}

export function blankProducts() {
  const items = [
    { k: "tee", l: "T-Shirt" },
    { k: "hoodie", l: "Hoodie" },
    { k: "mug", l: "Mug" },
    { k: "tote", l: "Tote" },
  ];
  return `
    <div class="viz viz-products" aria-hidden="true">
      ${items
        .map(
          (p) => `
        <div class="product-tile">
          ${productSvg(p.k, false)}
          <span>${p.l}</span>
        </div>`
        )
        .join("")}
    </div>
  `;
}

export function designedProducts() {
  const items = [
    { k: "tee", l: "Tee + print" },
    { k: "hoodie", l: "Hoodie + print" },
    { k: "mug", l: "Mug + print" },
    { k: "tote", l: "Tote + print" },
  ];
  return `
    <div class="viz viz-products designed" aria-hidden="true">
      ${items
        .map(
          (p) => `
        <div class="product-tile live">
          ${productSvg(p.k, true)}
          <span>${p.l}</span>
        </div>`
        )
        .join("")}
    </div>
  `;
}

export function worldFlags() {
  // Language locales → country flags (shop LANGUAGE_TO_COUNTRY_FALLBACK style). No codes/labels under flags.
  const flags = ["de", "us", "gb", "fr", "jp", "au", "ca", "es", "it", "nl", "br", "kr"];
  return `
    <div class="viz viz-flags" aria-hidden="true">
      ${flags
        .map(
          (code, i) => `
        <div class="flag-tile" style="--i:${i}">
          ${flagSpan(code, "uni-flag uni-flag--lg")}
        </div>`
        )
        .join("")}
    </div>
  `;
}

export function marketplaces() {
  const shops = [
    { name: "Shopify", tone: "mp-shopify" },
    { name: "Amazon", tone: "mp-amazon" },
    { name: "Etsy", tone: "mp-etsy" },
    { name: "eBay", tone: "mp-ebay" },
    { name: "TikTok Shop", tone: "mp-tiktok" },
    { name: "Own Store", tone: "mp-own" },
  ];
  return `
    <div class="viz viz-markets" aria-hidden="true">
      ${shops
        .map(
          (s) => `
        <div class="market-tile ${s.tone}">
          <span class="market-mark">${s.name.slice(0, 1)}</span>
          <span class="market-name">${s.name}</span>
        </div>`
        )
        .join("")}
    </div>
  `;
}

export function contentCreations() {
  return `
    <div class="viz viz-content" aria-hidden="true">
      <div class="content-card video">
        <div class="content-screen">
          <span class="play"></span>
        </div>
        <span>Product video</span>
      </div>
      <div class="content-card story">
        <div class="content-screen tall">
          <div class="story-bars"></div>
        </div>
        <span>Story / Reel</span>
      </div>
      <div class="content-card hero">
        <div class="content-screen wide">
          <div class="hero-mock"></div>
        </div>
        <span>Hero image</span>
      </div>
    </div>
  `;
}

export function socialChannels() {
  const channels = [
    { name: "Instagram", s: "ig" },
    { name: "TikTok", s: "tt" },
    { name: "YouTube", s: "yt" },
    { name: "Facebook", s: "fb" },
    { name: "X", s: "x" },
    { name: "Pinterest", s: "pin" },
  ];
  return `
    <div class="viz viz-social" aria-hidden="true">
      ${channels
        .map(
          (c) => `
        <div class="social-tile ${c.s}">
          <span class="social-icon">${c.name.slice(0, 1)}</span>
          <span>${c.name}</span>
        </div>`
        )
        .join("")}
    </div>
  `;
}

export function heroFlow() {
  const nodes = [
    {
      id: "idea",
      label: "Idea",
      icon: `<span class="flow-art idea-art-mini"></span>`,
    },
    {
      id: "design",
      label: "Design",
      icon: `<span class="flow-art design-art-mini"><i></i></span>`,
    },
    {
      id: "product",
      label: "Product",
      icon: `<svg viewBox="0 0 64 64" class="flow-svg"><path d="M14 20 L24 12 L32 16 L40 12 L50 20 L44 28 V56 H20 V28 Z" fill="currentColor"/></svg>`,
    },
    {
      id: "world",
      label: "Languages",
      icon: `<span class="flow-flags">${flagSpan("de", "uni-flag uni-flag--sm")}${flagSpan("us", "uni-flag uni-flag--sm")}${flagSpan("jp", "uni-flag uni-flag--sm")}</span>`,
    },
    {
      id: "market",
      label: "Marketplaces",
      icon: `<span class="flow-market-stack"><b>S</b><b>A</b><b>E</b></span>`,
    },
    {
      id: "content",
      label: "Content",
      icon: `<span class="flow-content"><i class="play"></i></span>`,
    },
    {
      id: "social",
      label: "Social",
      icon: `<span class="flow-social-dots"><i class="ig"></i><i class="tt"></i><i class="yt"></i></span>`,
    },
  ];

  const parts = nodes
    .map((n, i) => {
      const connector =
        i < nodes.length - 1
          ? `<div class="flow-connector" aria-hidden="true">
              <span class="flow-line"></span>
              <span class="flow-pulse"></span>
            </div>`
          : "";
      return `
        <div class="flow-node flow-${n.id}">
          <div class="flow-icon">${n.icon}</div>
          <span class="flow-label">${n.label}</span>
        </div>
        ${connector}`;
    })
    .join("");

  return `
    <div class="viz viz-hero-flow" aria-hidden="true">
      <div class="flow-track">
        ${parts}
      </div>
      <div class="flow-caption">
        <span class="flow-click">1 click</span>
        <span class="flow-caption-text">Idea → content → social · every language</span>
      </div>
    </div>
  `;
}

