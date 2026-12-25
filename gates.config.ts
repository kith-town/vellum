/**
 * The one gate registry, read by `bun run check` (profile `full`), its
 * `--fast` profile and CI, through the Kith.town kit's runner
 * (`kithtown/gates`). Add a gate here, never in a workflow or a git hook.
 *
 * `bun run check` runs them one at a time (`--jobs=1`), in this order, as
 * CI's old `&&` chain did: `build`'s `tsc -b` and `typecheck` share build
 * info, and vitest's coverage run wants the cores to itself.
 */
import { type CheckSpec, defineGates, docDrift } from 'kithtown/gates';

const FULL = ['full'] as const;
const ALL = ['full', 'fast'] as const;

const CHECKS: readonly CheckSpec[] = [
  {
    id: 'lint',
    guards: 'Biome lint, warnings included',
    fix: 'fix what Biome reports (bun run format:write fixes the safe ones)',
    cmd: ['bun', 'run', 'lint'],
    profiles: ALL,
  },
  {
    id: 'format',
    guards: 'Biome formatting',
    fix: 'bun run format:write',
    cmd: ['bun', 'run', 'format'],
    profiles: ALL,
  },
  {
    id: 'typecheck',
    guards: 'TypeScript across the app, packages, Stream Deck plugin and config',
    fix: 'fix the type errors printed',
    cmd: ['bun', 'run', 'typecheck'],
    profiles: ALL,
  },
  // `size`: every session loads AGENTS.md (through CLAUDE.md), so its characters are capped.
  // Never raise the number: cut the file instead.
  docDrift({ registry: () => CHECKS, size: { claudeMd: 4_400 }, profiles: ALL }),
  {
    id: 'test',
    guards: 'every Vitest suite, with coverage thresholds',
    fix: 'fix the failing test (bun run test:watch to iterate)',
    cmd: ['bun', 'run', 'test'],
    profiles: FULL,
  },
  {
    id: 'build',
    guards: 'the app builds, and the OBS bundle check passes',
    fix: 'read the tsc or Vite error, or what scripts/check-obs-bundle.ts refuses',
    cmd: ['bun', 'run', 'build'],
    profiles: FULL,
  },
  {
    id: 'e2e',
    guards: 'the Playwright specs (e2e/), the WCAG 2.2 AA scan among them, against the built app',
    fix: 'read the failing spec (bunx playwright test e2e/<file> to run one; bun run shot / to look)',
    cmd: ['bunx', 'playwright', 'test'],
    profiles: FULL,
  },
  {
    id: 'deck',
    guards: 'the Stream Deck plugin builds',
    fix: 'read the build error in apps/streamdeck',
    cmd: ['bun', 'run', 'deck:build'],
    profiles: FULL,
  },
  {
    id: 'site',
    guards: 'vellumhud.com builds (Astro + Starlight)',
    fix: 'read the Astro error (bun run site:dev to look)',
    cmd: ['bun', 'run', 'site:build'],
    profiles: FULL,
  },
];

export default defineGates({
  profiles: ['full', 'fast'],
  checks: CHECKS,
});
