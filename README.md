# Lareon Sense website

Static presentation site for Lareon Sense (BLZ LABS SRL, Sibiu). Romanian and English home page, built with SvelteKit and TypeScript.

## Commands

| Command            | Action                                   |
| ------------------ | ---------------------------------------- |
| `pnpm install`     | Install dependencies                     |
| `pnpm run dev`     | Start the dev server at `localhost:5173` |
| `pnpm run build`   | Build the static site into `build/`      |
| `pnpm run preview` | Serve the `build/` folder locally        |
| `pnpm run check`   | Type-check with `svelte-check`           |
| `pnpm run format`  | Format with Prettier                     |

## Agent tooling

- **`mattpocock/skills`** (27 engineering and productivity skills, `v1.3.2` from <https://github.com/mattpocock/skills>, commit `dc4eb4d`) is vendored flat under `.agents/skills/<name>/` and committed, so `agy`, pi, Codex, Cursor, and Copilot pick it up with no per-machine setup. Other harnesses such as Claude Code can symlink or mirror `.agents/skills/` into the folder they scan. To refresh, sync the 27 directories listed in upstream `.claude-plugin/plugin.json` flat into `.agents/skills/`.
- **`impeccable`** (frontend design skill, website only) is vendored in `.agent/skills/impeccable/`. Two hooks in `.agents/hooks.json` (`PostToolUse` after file edits, `Stop` at the end of a turn) run `node .agents/run-impeccable-hook.mjs`, which starts the design detector and needs Node.js on the `PATH`. Shared settings are in the committed `.impeccable/config.json`; `.impeccable/config.local.json` and `.impeccable/hook.cache.json` are git-ignored local state. Manage it with `.agent/skills/impeccable/scripts/impeccable hooks <status|on|off>`.

See `AGENTS.md` for agent notes.

## Structure

- `/` is redirected by the Worker, by `Accept-Language`, to `/ro/` or `/en/`. The contact form posts to the Worker at `/api/inquiry`.
- `/ro/`, `/en/` are the same page rendered from a per-language dictionary (`src/lib/i18n/`). Section ids are shared, so `#faq` works on both.
- `src/lib/components/` holds one component per page block, in the order they appear.
- `src/lib/styles/` holds the design tokens, self-hosted fonts and base styles. The design direction is in `docs/style-direction.md`.
- `static/brand/` holds the logo and icons. `static/fonts/` holds the variable fonts with their OFL licence files.
- `static/hero/` holds the hero editorial artwork (`hero-room-base.webp`) and wagging tail overlay (`hero-tail.png`) composed live in `HeroMedia.svelte`.

## Editing content

All copy lives in `src/lib/i18n/ro.ts` and `src/lib/i18n/en.ts`. The shape is `src/lib/i18n/types.ts`; add a key there first and the compiler will ask for it in both languages.

## Publishing

The site is hosted on **Cloudflare Workers Static Assets** at **https://lareonsense.com** (Worker `lareon-sense-website`, configured in `wrangler.jsonc`). `www.lareonsense.com` 301-redirects to `https://lareonsense.com`, and `lareonsense.ro/*` 301-redirects to `https://lareonsense.com/ro/`. See [`docs/infrastructure.md`](docs/infrastructure.md) for full domain registrar (Hosterion), DNS, redirect, and Cloudflare Email Routing details.

- Pull requests and pushes to `master` run `.github/workflows/deploy.yml`: it installs dependencies, runs `pnpm run check`, `pnpm run format:check`, and `pnpm run build`.
- On pushes to `master` (and manual `workflow_dispatch` runs), the workflow deploys `build/` to Cloudflare Workers using `cloudflare/wrangler-action@v4`. Merging a pull request therefore deploys to production. Pull request checks pass without Cloudflare credentials.
- Required GitHub Actions repository secrets for deployment:
  - `CLOUDFLARE_API_TOKEN` — Cloudflare API token with Workers edit permissions for the BLZ LABS account.
  - `CLOUDFLARE_ACCOUNT_ID` — BLZ LABS Cloudflare account ID.
- The site is served at the root (`paths.base: ''` in `vite.config.ts`). Links and asset URLs in the components go through `resolve()` and `asset()` from `$app/paths`. `trailingSlash: 'always'` in `src/routes/+layout.ts` emits `ro/index.html` and `en/index.html` for clean `/ro/` and `/en/` URLs.
- To check the static build locally, run `pnpm run build` and `pnpm run preview`, then open `http://localhost:4173/`.

## Contact form

The form in `WhoWeAre.svelte` sends the message by email. It posts JSON to `POST /api/inquiry`, a route in the Worker (`worker/index.ts`) that validates the submission, applies spam traps and a per-IP rate limit, and relays it through the Cloudflare `send_email` binding to the two co-founders' mailboxes, from `contact@lareonsense.com`. The site stays static. The endpoint and the honeypot field name are shared with the form through `src/lib/inquiry.ts`, and the tests are in `worker/index.test.mjs` (`pnpm run test`).

- The time trap is a duration, not a clock reading: the form sends `fillMs`, the milliseconds between starting to fill and submitting, and the Worker refuses anything under 2 seconds (or not a non-negative integer). No client clock is compared with the Worker's, so a device with a wrong clock is never refused, and there is no maximum.
- `Reply-To` is set only when the contact value is a strictly validated email address. If Cloudflare still refuses the send because of it, the Worker retries once without `Reply-To`; the address stays in the body.
- The body cap of 16 KB is enforced on `Content-Length` before the body is read, and again on the bytes read. A request without a valid `Content-Length` (for example `Transfer-Encoding: chunked`) is refused with `413`; browsers send `Content-Length` for the form's JSON.
- Line breaks in the message are kept, in the plain-text and the HTML part alike. The other fields are single-line.
- `pnpm run preview` serves only the static build, so the form answers a failed send there. To test it with the Worker, run `pnpm run build` and then `pnpm exec wrangler dev`, which serves `build/` and the Worker on `http://localhost:8787`.
- `wrangler dev` does not send real email: it records the call in the local log instead. Only the deployed Worker delivers.
- To test live, submit the form on https://lareonsense.com and check that both mailboxes receive one email each, with `Reply-To` set when the contact value is an email address.

## Before launch (Remaining Checklist)

- **Contact form**: done. Verify after the first deploy that the `ratelimit` binding is accepted on the Workers Free plan. If it is not, the Worker logs the failed binding call on every inquiry and falls back to its in-memory limit, which is per isolate and best effort; remove the binding from `wrangler.jsonc` in that case.
- **Analytics & cookies**: The site is currently cookie-free. Before enabling cookie-based analytics (e.g. GA4), add an opt-in cookie consent banner and update the table in `src/lib/i18n/legal.ts` (RO & EN Cookie Policy).
- **Newsletter (optional)**: Privacy §4–§5 already cover newsletter/launch-update opt-ins; if adding a newsletter later, add an unchecked consent checkbox on the form.
- **Build checks**: Every build must pass `pnpm run check`, `pnpm run test`, `pnpm run format:check`, and `pnpm run build`. CI runs these on every pull request.

## Docs

- [`docs/infrastructure.md`](docs/infrastructure.md): registrar, DNS, redirects, Worker routes and email.
- [`docs/style-direction.md`](docs/style-direction.md): the design direction.
- [`docs/adr/`](docs/adr/): architecture decision records. [0001](docs/adr/0001-keep-the-site-static.md) keeps the site static; [0002](docs/adr/0002-relay-inquiries-through-cloudflare-email-sending.md) relays inquiries through Cloudflare Email Sending.
- [`GLOSSARY.md`](GLOSSARY.md): domain terms, including Inquiry, Sender and Audience.
