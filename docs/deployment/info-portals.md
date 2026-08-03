# Info Portals (`universe.eazpire.com` + `roadmap.eazpire.com`)

Public marketing portals — one Cloudflare Worker, two hosts.

| Piece | Path |
|-------|------|
| Universe source | `universe-portal/` (static, from `prototypes/universe/`) |
| Roadmap source | `roadmap-portal/` (skill-tree shell v1-lite) |
| Built assets | `info-static/universe`, `info-static/roadmap` |
| Worker | `src/info-worker.js` + `src/features/info/` |
| Config | `wrangler-info.toml` → worker **`eazpire-info-portals`** |
| Mirror | `eazpire/eazpire-info` |

**Not bundled here:** Map (`map.eazpire.com`) and Matrix (`matrix.eazpire.com`) stay on their own workers.

## Auth

**Public — no login.** Marketing / Kickstarter surfaces only.

## Platform parity

Web-only marketing → **PLATFORM_SPECIFIC** (Android N/A). See IDEA-061 / IDEA-062 and
`docs/platform-parity/exclusions/2026-08-03-info-portals-web-only.md`.

## Commands

```bash
# Sync static → info-static/ + text bundle fallback
npm run info:sync

# Local worker (host routing + /universe /roadmap path fallback)
npm run dev:info

# DNS AAAA 100:: (proxied) for both hostnames
npm run info:dns

# Deploy worker
npm run deploy:info

# Mirror repo
npm run info:create-repo
npm run info:sync-repo
```

## Host routing

| Host | Assets |
|------|--------|
| `universe.eazpire.com` | `info-static/universe/` |
| `roadmap.eazpire.com` | `info-static/roadmap/` |
| `*.workers.dev` / localhost | Hub at `/`; also `/universe/*`, `/roadmap/*` |

## CI

- `.github/workflows/deploy-info-portals.yml` — sync static + deploy on path changes
- `.github/workflows/sync-info-portals.yml` — push mirror `eazpire/eazpire-info`

Secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`; mirror via `INFO_REPO_PUSH_TOKEN` (or map/brand/partner/android fallback).

## Flag CDN

Universe Languages visuals use absolute `https://flagcdn.com/w80/{iso}.png` URLs — keep absolute when editing so flags work on the live domain.
