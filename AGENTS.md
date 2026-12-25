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
bun run check --fast # the gates that need no build or tests
bun run check        # every gate, browser specs included: CI's job, not a local step
bunx vitest run <file>  # just the tests you touched
bun run test         # every vitest suite, with coverage thresholds
bun run build        # tsc, vite build, then the OBS bundle check
bun run site:build   # vellumhud.com (apps/site, Astro + Starlight)
bun run deck:build   # the Stream Deck plugin (apps/streamdeck)
```

A new gate goes in `gates.config.ts` (run by `kithtown gates`), which `check` and CI both read,
never in a workflow.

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

## Before you push

1. Run `bun run check --fast` (there is no push hook) and the tests your change touches. CI runs
   the whole suite and the browser specs, so don't run those here except one spec you are fixing.
2. Once, when the change is finished: `/code-review low` for a small change, `/code-review medium`
   for the rest, never higher unless Jrvs asks. Fix what it finds.
3. `bun review-stamp stamp pass`. CI's Review check fails any commit without a passing stamp for its
   exact diff, so a later edit needs a new review and stamp. Never stamp without the review. The
   stamp refuses merge commits: rebase onto `main`, never merge it in.

## Merging

One pull request per ask, related changes together, never a stack unless Jrvs asks for one. Open it
ready for review, not as a draft, turn on auto-merge (squash) and stop: come back only for a failed
check or a conflict. Leave auto-merge off only when Jrvs says to hold it or a finding is unfixed.

`main` requires the shared checks from [alxjrvs/ci](https://github.com/alxjrvs/ci): Test, Audit and
Review. Titles are conventional commits with a scope (`feat(frames):`, `fix(obs):`, `docs:`). Once CI
is green on `main`, `deploy.yml` publishes vellumhud.com.
