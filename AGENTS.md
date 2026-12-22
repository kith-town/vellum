# AGENTS.md

For every agent working here: Claude Code sessions, cloud threads, routines, bots.
Instructions only: history is in git. `CLAUDE.md` is a one-line `@AGENTS.md` shim;
edit this file, never the shim.

## What this is

Vellum is a TTRPG character HUD that OBS composites over a webcam for Discord calls.
The app (`src/`, Vite + React) is served at vellumhud.com/app/; the README has the repo
layout and `docs/` the product and architecture docs (`docs/architecture.md`,
`docs/PRD.md`, `docs/runbook.md`).

## Never

- Never add a network call, account, server or telemetry to the app. It runs entirely in
  the browser: a character lives in localStorage and travels in its share link, never to
  a server.
- Never make a package depend on an app. Dependencies flow one way: `apps/*` and `src/`
  depend on `packages/*`, never the reverse. `packages/protocol` has no DOM.
- Never break a saved character. A change to the character JSON schema ships a
  migration in `src/character/migrations.ts`, so a mid-campaign character never
  hard-fails.
- Never put a secret in the repo. Secrets live in 1Password under `op://Kith/vellum-*`.

## Build & validation

```bash
bun install          # also installs the pre-commit hook (Biome on staged files + typecheck)
bun run dev          # the app on the Vite dev server
bun run check        # every gate in gates.config.ts: lint, format, typecheck, test, build, deck, site
bun run check --fast # lint, format, typecheck
bun run test         # vitest with coverage
bun run build        # tsc, vite build, then the OBS bundle check
bun run site:build   # vellumhud.com (apps/site, Astro + Starlight)
bun run deck:build   # the Stream Deck plugin (apps/streamdeck)
```

CI (`.github/workflows/ci.yml`) runs `bun run check`; `CI Success` is the one gate. A new
check goes in `gates.config.ts` (run by `kithtown gates`), never in a workflow.

## Conventions

- Bun only, never npm or yarn. Biome lints and formats (`bun run format:write`); it does not format Markdown, YAML, HTML or Astro.
- Strict TypeScript throughout. Modern Chromium only: the OBS browser source is CEF.
- No needless scrolling (Jrvs): a page scrolls only when its content demands it; on a short page the
  footer sits at the foot of the screen, in the flow, never fixed.
- Legibility is a feature: the HUD must read at a 640×360 Discord tile.
- A user-visible change gets a line under `[Unreleased]` in `CHANGELOG.md`.

## Agent tooling

- `.mcp.json` declares one server, `obs`: a local stdio server that drives OBS on the
  streaming machine over obs-websocket. It is the one stdio exception to the JRVS.works
  rule of hosted connectors over local MCP. Read `docs/obs-mcp.md` before enabling it.
- Review runs on the owner's machine with `/code-review`, never on a model token in CI.

## Merging

Squash-merge only, with conventional-commit titles and a scope (`feat(frames):`,
`fix(obs):`, `docs:`), once `CI Success` is green. Once CI is green on main, `deploy.yml` (the shared
Deploy from alxjrvs/ci) publishes vellumhud.com.
