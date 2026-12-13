# Infrastructure & Domain Setup

Overview of domain registration, DNS, hosting, redirects, and email routing for the Lareon Sense website (**BLZ LABS S.R.L.**).

## 1. Domain Registrar (Hosterion)

| Field | Details |
| --- | --- |
| Domains | `lareonsense.com` (canonical), `lareonsense.ro` (secondary) |
| Registrant | BLZ LABS S.R.L. |
| Registrar | Hosterion (`hosterion.ro`) |
| Registered | 2026-12-13 (1-year term) |
| Renewal due | 2027-12-13 |
| Role | Registrar only — no Hosterion web hosting; authoritative nameservers for both domains are delegated to Cloudflare |

## 2. Cloudflare Setup (BLZ LABS Free Account)

All DNS, static hosting, redirects, and inbound email routing run on the **BLZ LABS** Cloudflare Free account.

### DNS & Website Hosting

- **Authoritative DNS**: Managed in Cloudflare for both `lareonsense.com` and `lareonsense.ro`.
- **Hosting**: Migrated from GitHub Pages to **Cloudflare Workers Static Assets** (Worker `lareon-sense-website`, configured in [`wrangler.jsonc`](../wrangler.jsonc)).
- **Canonical domain**: `https://lareonsense.com` attached via a Worker Custom Domain route (`lareonsense.com`).
- **Deployment**: `.github/workflows/deploy.yml` installs dependencies, runs `pnpm run check`, `pnpm run test`, `pnpm run format:check`, and `pnpm run build` on pull requests and pushes to `master`, and deploys the Worker and `build/` static assets with `cloudflare/wrangler-action@v4` on pushes to `master` (and `workflow_dispatch`).
- **Required GitHub Actions secrets**:
  - `CLOUDFLARE_API_TOKEN` — Cloudflare API token with Workers edit permissions for the BLZ LABS account.
  - `CLOUDFLARE_ACCOUNT_ID` — BLZ LABS Cloudflare account ID.

### Redirect Rules

| Source | Target | Status |
| --- | --- | --- |
| `www.lareonsense.com` | `https://lareonsense.com` | 301 Permanent Redirect |
| `lareonsense.ro/*` | `https://lareonsense.com/ro/` | 301 Permanent Redirect |

### Edge Root Language Redirect (`/`)

The Worker script [`worker/index.ts`](../worker/index.ts) runs ahead of static assets only on `/` (`assets.run_worker_first: ["/"]` with `assets.binding: "ASSETS"` in [`wrangler.jsonc`](../wrangler.jsonc)):

- **Scope**: Intercepts `GET` and `HEAD` requests to `/`. All other paths and HTTP methods pass through directly to static assets (`env.ASSETS.fetch(request)`).
- **Language resolution**: Parses `Accept-Language` with q-weight precedence (ignoring `q=0` and preserving header order on ties). Redirects to `/ro/` when `ro` ranks higher than `en` (or only `ro` is present); defaults to `/en/` for `en`, other languages, or missing/malformed headers.
- **Response headers**: Returns `302 Found` with `Location` (`/ro/` or `/en/`, preserving any query string such as UTM parameters), `Vary: Accept-Language`, and `Cache-Control: private, no-store`.
- **Privacy**: Zero cookies are read or set, and no GeoIP lookup (`cf.country`) is performed.

### Email Routing

Free **Cloudflare Email Routing** is enabled on both `lareonsense.com` and `lareonsense.ro`, backed by an Email Worker:

| Address pattern | Routing target |
| --- | --- |
| `razvan@` | Răzvan |
| `daniela@` | Daniela |
| Catch-all (including `contact@`, `hello@`) | Both co-founders |

> Public contact address published on the site: `contact@lareonsense.com`.
