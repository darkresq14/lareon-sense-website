# 0001. Keep the site static and put dynamic needs in the Worker

- **Status**: accepted
- **Date**: 2026-12-16

## Context

lareonsense.com is a presentation site with no per-visitor content. It is built with SvelteKit and `adapter-static`, and served as Cloudflare Workers Static Assets. A small Worker (`worker/index.ts`) already runs ahead of the assets on `/` to redirect by `Accept-Language`, because that must happen before any HTML loads.

The contact form needs something a static file cannot do: receive a POST, check it, and send an email. There were two ways to get that: render the site on the server (`adapter-cloudflare`, form actions), or add one JSON endpoint to the Worker that already exists.

## Decision

The site stays static. Dynamic needs are added as endpoints in the existing Worker, called from the browser with `fetch`, and listed in `assets.run_worker_first` so only those paths run the Worker. Everything else keeps passing through to `env.ASSETS`.

The first such endpoint is `POST /api/inquiry` (see [0002](0002-relay-inquiries-through-cloudflare-email-sending.md)).

## Consequences

- Every page stays a prebuilt HTML file: fast, cacheable, and the same for every visitor.
- The Worker is small and grows one route at a time. Each new route needs an entry in `run_worker_first`, tests in `worker/index.test.mjs`, and a line in `docs/infrastructure.md`.
- The client and the Worker share the endpoint and field names through `src/lib/inquiry.ts`, so both sides must import from there rather than hard-code them.
- A request that needs the Worker is a round trip from the browser, so the form shows its own pending, success and failure states.

### What would move us to SSR

Any one of these would justify moving to `adapter-cloudflare` with SvelteKit server rendering:

1. Page content that differs per visitor or per request (personalised or account pages).
2. Content that must be read from a data source at request time rather than at build time.
3. Several dynamic endpoints, to the point where hand-written routes in the Worker cost more than the framework's own request handling.

Until one of those is true, a static site with a few Worker routes is the smaller system.
