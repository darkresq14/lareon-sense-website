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

The Worker script [`worker/index.ts`](../worker/index.ts) runs ahead of static assets only on `/` and `/api/inquiry` (`assets.run_worker_first: ["/", "/api/inquiry"]` with `assets.binding: "ASSETS"` in [`wrangler.jsonc`](../wrangler.jsonc)). Every other path and method passes through directly to static assets (`env.ASSETS.fetch(request)`).

- **Scope**: Intercepts `GET` and `HEAD` requests to `/` only.
- **Language resolution**: Parses `Accept-Language` with q-weight precedence (ignoring `q=0` and preserving header order on ties). Redirects to `/ro/` when `ro` ranks higher than `en` (or only `ro` is present); defaults to `/en/` for `en`, other languages, or missing/malformed headers.
- **Response headers**: Returns `302 Found` with `Location` (`/ro/` or `/en/`, preserving any query string such as UTM parameters), `Vary: Accept-Language`, and `Cache-Control: private, no-store`.
- **Privacy**: Zero cookies are read or set, and no GeoIP lookup (`cf.country`) is performed.

### Custom 404 Pages (`not_found_handling: "404-page"`)

[`wrangler.jsonc`](../wrangler.jsonc) sets `assets.not_found_handling` to `"404-page"`, so Cloudflare Workers Static Assets responds with HTTP `404` and serves the nearest prerendered `404.html` for unknown paths:

- `build/ro/404.html` for unknown paths under `/ro/` (Romanian copy, header, and footer).
- `build/en/404.html` for unknown paths under `/en/` (English copy, header, and footer).
- `build/404.html` for unknown root-level paths (bilingual fallback linking to `/ro/` and `/en/`).

All three routes mark `<meta name="robots" content="noindex" />` and are omitted from `static/sitemap.xml`.

### Contact form: `POST /api/inquiry`

The contact form (`src/lib/components/WhoWeAre.svelte`) posts JSON to the Worker, which relays it by email. The site itself stays static (see [`docs/adr/`](adr/)).

- **Route**: `POST /api/inquiry`, handled by `handleInquiry` in [`worker/index.ts`](../worker/index.ts). Any other method on that path is refused with `405`; every other path passes through to the assets.
- **Hardening**: POST only, same-origin check on the `Origin` header, JSON only, a 16 KB body cap, per-field length caps, and server-side validation that repeats the form's own rules. The Audience must be one of the fixed option labels of the site, in either language. The body cap is enforced on `Content-Length` before the body is read and again on the bytes actually read; a request without a valid `Content-Length` (for example `Transfer-Encoding: chunked`) is refused with `413`. Browsers send `Content-Length` for the form's JSON body.
- **Spam protection**: a honeypot field, a time trap, and a rate limit of 5 inquiries per IP address per 60 seconds. The time trap is a duration, `fillMs`, sent by the form: a submission that took under 2 seconds (or whose `fillMs` is not a non-negative integer) is refused, and there is no maximum. No client clock is compared with the Worker's. The rate limit uses the `INQUIRY_RATE_LIMIT` ratelimit binding in `wrangler.jsonc`; when the binding is missing or its call rejects (plan not entitled, service error), the Worker logs the failure and falls back to an in-memory per-isolate counter, so a broken binding never costs an Inquiry. Cloudflare does not document whether the binding is available on the Free plan, so this is to be confirmed after the first deploy.
- **Responses**: `200` when both emails were sent; `502` with `relay-failed` when an email could not be sent, so the form can offer a retry; `429` when rate limited; `400`/`403`/`405`/`413`/`415` for the refusals above. Responses are JSON with `Cache-Control: no-store`.
- **Nothing is stored**: no database, no log of the message content, no auto-reply. An Inquiry exists only as an email in the two destination mailboxes.
- **Local testing**: `pnpm run test` covers the handler with a mocked binding. `pnpm exec wrangler dev` after `pnpm run build` runs the route locally but does not deliver real email.

### Email Sending (`send_email` binding)

Outbound mail for the contact form goes through the `SEND_EMAIL` binding declared in [`wrangler.jsonc`](../wrangler.jsonc). The binding is locked:

| Setting | Value |
| --- | --- |
| `allowed_sender_addresses` | `contact@lareonsense.com` |
| `allowed_destination_addresses` | `razvan.bielz@gmail.com`, `daniela.bielz1990@gmail.com` |

The Worker sends one email per Inquiry to each destination, with `From: contact@lareonsense.com`, a fixed subject that includes only the Audience label, and `Reply-To` set to the Sender's address only when it is a strictly validated email. If a send is refused because of the `Reply-To`, the Worker retries that destination once without it; the address stays in the body. Line breaks in the message are kept in both mail parts. The sender and the recipients are never taken from the request.

The `lareonsense.com` zone is enabled for **Cloudflare Email Sending**, with these DNS records in place:

| Record | Purpose |
| --- | --- |
| MX | Mail exchanger for the zone, required by Email Sending |
| SPF (TXT) | Authorises Cloudflare to send for `lareonsense.com` |
| DKIM (TXT on `cf-bounce`) | Signs outgoing mail |
| DMARC (TXT), `p=reject` | Tells receiving mail servers to refuse unsigned mail |

Do not change these records without also reviewing the sending setup.

### Email Routing

Free **Cloudflare Email Routing** is enabled on both `lareonsense.com` and `lareonsense.ro`, backed by an Email Worker:

| Address pattern | Routing target |
| --- | --- |
| `razvan@` | Răzvan |
| `daniela@` | Daniela |
| Catch-all (including `contact@`, `hello@`) | Both co-founders |

> Public contact address published on the site: `contact@lareonsense.com`.
