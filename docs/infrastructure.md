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
- **Deployment**: `.github/workflows/deploy.yml` installs dependencies, runs `pnpm run check`, `pnpm run format:check`, and `pnpm run build` on pull requests and pushes to `master`, and deploys `build/` with `cloudflare/wrangler-action@v4` on pushes to `master` (and `workflow_dispatch`).
- **Required GitHub Actions secrets**:
  - `CLOUDFLARE_API_TOKEN` — Cloudflare API token with Workers edit permissions for the BLZ LABS account.
  - `CLOUDFLARE_ACCOUNT_ID` — BLZ LABS Cloudflare account ID.

### Redirect Rules

| Source | Target | Status |
| --- | --- | --- |
| `www.lareonsense.com` | `https://lareonsense.com` | 301 Permanent Redirect |
| `lareonsense.ro/*` | `https://lareonsense.com/ro/` | 301 Permanent Redirect |

### Email Routing

Free **Cloudflare Email Routing** is enabled on both `lareonsense.com` and `lareonsense.ro`, backed by an Email Worker:

| Address pattern | Routing target |
| --- | --- |
| `razvan@` | Răzvan |
| `daniela@` | Daniela |
| Catch-all (including `contact@`, `hello@`) | Both co-founders |

> Public contact address published on the site: `contact@lareonsense.com`.
