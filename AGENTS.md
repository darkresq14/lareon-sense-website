# Agent notes

Guidance for AI coding agents (Antigravity, Codex, Claude Code, others) working in this repository. Read `README.md` for commands and `GLOSSARY.md` for domain terms.

## Antigravity (`agy`) sessions

`agy` plugins are installed per machine, not per repository, so check that `mattpocock-skills` is present at the start of a session and install it if it is missing:

```sh
agy plugin list
agy plugin install https://github.com/mattpocock/skills
```

## Impeccable (frontend design skill)

The `impeccable` skill is vendored into `.agent/skills/impeccable/` and committed to the repository, so it needs no install step. Its `PostToolUse` and `Stop` hooks are wired in `.agents/hooks.json` and run `node .agents/run-impeccable-hook.mjs`, which starts the skill's `impeccable hook` review after file edits. Design-review settings live in `.impeccable/config.json`; `.impeccable/config.local.json` and `.impeccable/hook.cache.json` are local state and are git-ignored. Leave this setup as it is and do not replace it with a plugin install.

## Working on the site

- All copy lives in `src/lib/i18n/ro.ts` and `src/lib/i18n/en.ts`. Add new keys to `src/lib/i18n/types.ts` first.
- `src/lib/styles/` holds the design tokens. The design direction is in `docs/style-direction.md`.
- Before committing, run `pnpm run check`, `pnpm run format:check`, and `pnpm run build`. CI runs these on every pull request.
