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

## Structure

- `/` detects the browser language in the client and redirects to `/ro/` or `/en/`. Without JavaScript it shows links to both.
- `/ro/`, `/en/` are the same page rendered from a per-language dictionary (`src/lib/i18n/`). Section ids are shared, so `#faq` works on both.
- `src/lib/components/` holds one component per page block, in the order they appear.
- `src/lib/styles/` holds the design tokens, self-hosted fonts and base styles. The design direction is in `docs/style-direction.md`.
- `static/brand/` holds the logo and icons. `static/fonts/` holds the variable fonts with their OFL licence files.
- `static/hero/` holds the hero editorial artwork (`hero-room-base.webp`) and wagging tail overlay (`hero-tail.png`) composed live in `HeroMedia.svelte`.

## Editing content

All copy lives in `src/lib/i18n/ro.ts` and `src/lib/i18n/en.ts`. The shape is `src/lib/i18n/types.ts`; add a key there first and the compiler will ask for it in both languages.

## Publishing

The site is published with GitHub Pages at **https://darkresq14.github.io/lareon-sense-website/**. No domain is attached, so it lives under the `/lareon-sense-website/` base path.

- Every push to `master` runs `.github/workflows/deploy.yml`: it installs, runs `pnpm run build` and uploads `build/` with `actions/deploy-pages`. Merging a pull request is therefore a deployment. The workflow can also be started by hand (`workflow_dispatch`).
- The base path is set in one place, `paths.base` in `vite.config.ts`. Links and asset URLs in the components go through `resolve()` and `asset()` from `$app/paths`, so they pick the prefix up from there. `trailingSlash: 'always'` in `src/routes/+layout.ts` makes the build emit `ro/index.html` and `en/index.html`, which GitHub Pages needs for `/ro/` and `/en/`.
- When the repository moves to the `blz-labs` org, the URL becomes `https://blz-labs.github.io/lareon-sense-website/` and nothing changes here, as long as the repository keeps its name. With a user or org site (`blz-labs.github.io`) or a custom domain the base path goes away: set `paths.base` to `''` in `vite.config.ts` and the links follow. The workflow stays as it is; set the domain in the repository's Pages settings.
- To check the build the way Pages serves it, run `pnpm run build` and `pnpm run preview`, then open `http://localhost:4173/lareon-sense-website/`.

## Before launch

- The contact form does not send anything. Connect it to a backend or a form service before launch.
- Phone number, email address, founder cards and the legal pages in the footer are placeholders. Search for `PLACEHOLDER`.
- Every build must pass `pnpm run check` and `pnpm run build`. CI runs both on every pull request.
