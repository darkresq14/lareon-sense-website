# Agent notes

Guidance for AI coding agents (Antigravity, Codex, Claude Code, Cursor, Copilot, pi, others) working in this repository. Read `README.md` for commands and `GLOSSARY.md` for domain terms.

## Agent skills

Two skill sets live in the repository, and both travel with git, so there is no per-machine plugin install.

| Skills              | Location                   | Scope        | How it is loaded                                                        |
| ------------------- | -------------------------- | ------------ | ----------------------------------------------------------------------- |
| `mattpocock/skills` | `.agents/skills/<name>/`   | 27 skills    | Auto-discovered by `agy`, pi, Codex, Cursor, and Copilot                |
| `impeccable`        | `.agent/skills/impeccable` | this website | Loaded by the `impeccable` skill itself, plus the hooks described below |

### `mattpocock/skills` (27 skills)

Engineering and productivity skills (`code-review`, `tdd`, `diagnosing-bugs`, `research`, `pr`, `wizard`, `writing-for-agents`, and others), vendored flat at version `v1.3.2` from <https://github.com/mattpocock/skills> (commit `dc4eb4d`). Each subdirectory holds one `SKILL.md`; keep them flat, because `agy` scans `.agents/skills/*/SKILL.md` one level deep only.

- Harnesses that read `.agents/skills/` (`agy`, pi, Codex, Cursor, Copilot) need no setup.
- Other harnesses (for example Claude Code, which reads `.claude/skills/`) should symlink or mirror `.agents/skills/` into the folder they scan.
- To refresh, sync the 27 directories listed in upstream `.claude-plugin/plugin.json` flat into `.agents/skills/`, update the version and commit noted above, and run `pnpm run format:check`.
- Do not replace the vendored copy with an `agy plugin install`; plugins install per machine, and the vendored copy is the source of truth here.

### `impeccable` (website design skill)

The `impeccable` skill is vendored into `.agent/skills/impeccable/` (63 tracked files) and committed, so it needs no install step. It is for the website only; leave this setup as it is.

**Hooks.** `.agents/hooks.json` wires two events, both running `node .agents/run-impeccable-hook.mjs`:

- `PostToolUse`, on the `write_file|edit_file|write_to_file|replace_file_content|multi_replace_file_content` tools (5 s timeout): runs the design detector on the file that was just edited and pushes a short reminder into the session for immediate, mechanical findings (broken images, overflow, contrast, glow shadows, design-system drift).
- `Stop` (30 s timeout): runs the deeper detector pass over the changed design-relevant files (`.svelte`, `.css`, `.ts`, `.js`, and similar) when the agent stops.

The wrapper script only launches `.agent/skills/impeccable/scripts/impeccable` (`.cmd` on Windows) with `impeccable hook` and exits with its status. It exits `0` silently when the launcher is missing, so a harness without hooks is unaffected. Prerequisites: Node.js on `PATH`, and the hook runs unsandboxed with the agent's environment and network access (the engine download is checked against `.agent/skills/impeccable/scripts/engine-checksums.txt`). The hook never blocks an edit; it only reports.

**Config.**

- `.impeccable/config.json` is committed and shared: `hook.enabled`, `hook.limits` (`maxFindings`, `maxChars`), and `detector` ignores (this repo ignores the `cream-palette` rule and the `overused-font` rule for Plus Jakarta Sans, which the brand identity book mandates).
- `.impeccable/config.local.json` and `.impeccable/hook.cache.json` are git-ignored local state: per-developer overrides, the hook consent decision, and the deduplication cache.

**Managing it.** Use `.agent/skills/impeccable/scripts/impeccable hooks <status|on|off|ignore-rule|ignore-file|ignore-value>` rather than editing the config by hand; `IMPECCABLE_HOOK_DISABLED=1` is a one-shot disable that follows the shell.

## Shell rules on Windows

- Never use a heredoc, and never pipe text into an interpreter (`python -`, `python - <<EOF`, `node -`, `uv run -`). On Windows this opens an interactive prompt that waits for input forever, and the worker is lost.
- Create and edit files with the agent's file write and edit tools, not with shell redirection that feeds an interpreter.
- When a command needs multi-line text, write it to a file first and pass that file (`--body-file`, `--text-file`, `-F`, or a script path).
- Run Python only as a file or with `-c`, for example `uv run python tools/check_docs.py`.
- Give each shell command one purpose, and give long commands a timeout.

## Working on the site

- All copy lives in `src/lib/i18n/ro.ts` and `src/lib/i18n/en.ts`. Add new keys to `src/lib/i18n/types.ts` first.
- `src/lib/styles/` holds the design tokens. The design direction is in `docs/style-direction.md`.
- Before committing, run `pnpm run check`, `pnpm run format:check`, and `pnpm run build`. CI runs these on every pull request.
