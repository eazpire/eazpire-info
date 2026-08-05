/**
 * Host-based static serving for Universe + Roadmap info portals.
 *
 * Production:
 *   universe.eazpire.com/* → info-static/universe/
 *   roadmap.eazpire.com/*  → info-static/roadmap/
 *
 * Local / workers.dev fallback:
 *   /universe/* · /roadmap/*
 *   / → small public hub linking both portals
 */

import { withAdminCursorAgentInjection } from "../../utils/adminCursorAgentInject.js";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".map": "application/json; charset=utf-8",
};

let INFO_STATIC_BUNDLE = null;

async function loadBundle() {
  if (INFO_STATIC_BUNDLE) return INFO_STATIC_BUNDLE;
  try {
    const mod = await import("./infoStaticBundle.js");
    INFO_STATIC_BUNDLE = mod.INFO_STATIC_BUNDLE || {};
  } catch {
    INFO_STATIC_BUNDLE = {};
  }
  return INFO_STATIC_BUNDLE;
}

export function isUniverseHost(hostname) {
  return hostname === "universe.eazpire.com" || hostname === "universe.local.eazpire.com";
}

export function isRoadmapHost(hostname) {
  return hostname === "roadmap.eazpire.com" || hostname === "roadmap.local.eazpire.com";
}

export function isInfoPortalHost(hostname) {
  return isUniverseHost(hostname) || isRoadmapHost(hostname);
}

/**
 * Resolve portal id + pathname relative to that portal root.
 * @returns {{ portal: 'universe' | 'roadmap' | 'hub', relPath: string } | null}
 */
export function resolveInfoPortal(hostname, pathname) {
  const path = pathname || "/";

  if (isUniverseHost(hostname)) {
    return { portal: "universe", relPath: path };
  }
  if (isRoadmapHost(hostname)) {
    return { portal: "roadmap", relPath: path };
  }

  // Path-based fallback for workers.dev / localhost
  if (path === "/universe" || path.startsWith("/universe/")) {
    const rest = path === "/universe" ? "/" : path.slice("/universe".length) || "/";
    return { portal: "universe", relPath: rest };
  }
  if (path === "/roadmap" || path.startsWith("/roadmap/")) {
    const rest = path === "/roadmap" ? "/" : path.slice("/roadmap".length) || "/";
    return { portal: "roadmap", relPath: rest };
  }

  if (path === "/" || path === "") {
    return { portal: "hub", relPath: "/" };
  }

  return null;
}

function assetKeyForPortal(portal, relPath) {
  let p = relPath || "/";
  if (p === "/" || p === "") return `${portal}/index.html`;
  if (p.startsWith("/")) p = p.slice(1);
  // SPA-style: extensionless paths → index.html
  if (!p.includes(".")) return `${portal}/index.html`;
  return `${portal}/${p}`;
}

async function serveAsset(env, key) {
  if (env.INFO_ASSETS?.fetch) {
    try {
      const assetReq = new Request(`https://info-assets.local/${key}`);
      const res = await env.INFO_ASSETS.fetch(assetReq);
      if (res.ok) {
        const headers = new Headers(res.headers);
        const ext = key.slice(key.lastIndexOf("."));
        if (MIME[ext]) headers.set("content-type", MIME[ext]);
        if (key.endsWith(".html") || key.endsWith(".js") || key.endsWith(".css")) {
          headers.set("cache-control", "no-cache");
        } else {
          headers.set("cache-control", "public, max-age=300");
        }
        return new Response(res.body, { status: res.status, headers });
      }
    } catch (err) {
      console.warn("[info-portal] INFO_ASSETS fetch failed", key, err?.message);
    }
  }

  const bundle = await loadBundle();
  if (bundle[key]) {
    return new Response(bundle[key].body, {
      status: 200,
      headers: {
        "content-type": bundle[key].contentType || "application/octet-stream",
        "cache-control":
          key.endsWith(".html") || key.endsWith(".js") || key.endsWith(".css")
            ? "no-cache"
            : "public, max-age=300",
      },
    });
  }

  return null;
}

function hubHtml(env) {
  const universeUrl = env.UNIVERSE_PORTAL_URL || "https://universe.eazpire.com";
  const roadmapUrl = env.ROADMAP_PORTAL_URL || "https://roadmap.eazpire.com";
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>eazpire Info Portals</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@500;700&family=Syne:wght@700;800&display=swap" rel="stylesheet" />
  <style>
    :root { --bg:#0b0d12; --ink:#f4efe6; --muted:rgba(244,239,230,.68); --accent:#ff7a3d; --line:rgba(244,239,230,.12); }
    * { box-sizing: border-box; }
    body { margin:0; min-height:100vh; display:grid; place-items:center; font-family:"Outfit",system-ui,sans-serif; color:var(--ink); background:linear-gradient(180deg,#0b0d12,#10141d 45%,#0b0d12); padding:24px; }
    .wrap { width:min(520px,100%); }
    h1 { font-family:"Syne","Outfit",system-ui,sans-serif; font-size:clamp(1.8rem,4vw,2.4rem); margin:0 0 8px; }
    p { margin:0 0 28px; color:var(--muted); line-height:1.55; }
    a.card { display:block; text-decoration:none; color:inherit; border:1px solid var(--line); border-radius:18px; padding:20px 22px; margin-bottom:14px; background:rgba(18,22,31,.78); transition:border-color .2s, transform .2s; }
    a.card:hover { border-color:rgba(255,122,61,.55); transform:translateY(-2px); }
    a.card strong { display:block; font-size:1.15rem; margin-bottom:6px; }
    a.card span { color:var(--muted); font-size:.95rem; line-height:1.45; }
    .mark { color:var(--accent); }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>eazpire <span class="mark">Info</span></h1>
    <p>Public marketing portals — Creator Universe journey and system Roadmap.</p>
    <a class="card" href="${universeUrl}"><strong>Universe</strong><span>Scroll-driven Creator overview — from idea to global products.</span></a>
    <a class="card" href="${roadmapUrl}"><strong>Roadmap</strong><span>Skill-tree view of what is live, in progress, and planned.</span></a>
    <p style="font-size:.85rem;margin-top:8px">Local paths: <a href="/universe/" style="color:var(--accent)">/universe/</a> · <a href="/roadmap/" style="color:var(--accent)">/roadmap/</a></p>
  </div>
</body>
</html>`;
}

export async function handleInfoPortalRequest(request, env) {
  const url = new URL(request.url);
  if (url.searchParams.get("op")) return null;

  const resolved = resolveInfoPortal(url.hostname, url.pathname);
  if (!resolved) return null;

  if (resolved.portal === "hub") {
    return withAdminCursorAgentInjection(
      new Response(hubHtml(env || {}), {
        status: 200,
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "no-cache",
        },
      }),
      { portal: "info-hub" }
    );
  }

  const key = assetKeyForPortal(resolved.portal, resolved.relPath);
  const asset = await serveAsset(env, key);
  if (asset) {
    return withAdminCursorAgentInjection(asset, { portal: resolved.portal });
  }

  // SPA fallback for extensionless routes
  if (!resolved.relPath.includes(".")) {
    const index = await serveAsset(env, `${resolved.portal}/index.html`);
    if (index) {
      return withAdminCursorAgentInjection(index, { portal: resolved.portal });
    }
  }

  return new Response("Not found", { status: 404 });
}
