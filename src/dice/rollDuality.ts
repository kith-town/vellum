import { type GameRollOptions, inputs, roll } from '@randsum/games/daggerheart';
import { effectText } from '@randsum/ui/game-roll';

/**
 * Daggerheart's Duality Dice: a d12 Hope die and a d12 Fear die rolled
 * together, plus a flat modifier and an optional Advantage/Disadvantage d6.
 * The higher duality die decides the outcome; matching dice are a critical.
 *
 * This is a thin, typed seam over `@randsum/games/daggerheart` so the UI depends on
 * a stable local shape rather than the roller engine's wrapper type.
 */

export type DualityAdvantage = 'none' | 'advantage' | 'disadvantage';

export type DualityOutcome = 'hope' | 'fear' | 'critical hope';

/** The modifiers the engine accepts; it throws outside this range. */
export const MODIFIER_RANGE = {
  min: inputs.modifier.minimum,
  max: inputs.modifier.maximum,
} as const;

export interface DualityRollInput {
  /** Flat modifier added to the total (may be negative), within MODIFIER_RANGE. */
  readonly modifier?: number;
  /** Whether an Advantage or Disadvantage d6 is rolled alongside. */
  readonly advantage?: DualityAdvantage;
}

export interface DualityRoll {
  /** Final total: Hope die + Fear die + modifier + advantage/disadvantage die. */
  readonly total: number;
  /** Which duality die won — drives the fiction (gain Hope / GM gains Fear / crit). */
  readonly outcome: DualityOutcome;
  /** What the player says, in the engine's words: "13 with Hope", "Critical Success!". */
  readonly headline: string;
  /** What the outcome changes, as a player reads it: "+1 Hope", "−1 Stress". */
  readonly effects: readonly string[];
  /** The Hope d12 face. */
  readonly hope: number;
  /** The Fear d12 face. */
  readonly fear: number;
  /** The flat modifier applied to this roll. */
  readonly modifier: number;
  /** Signed contribution of the Advantage (+) or Disadvantage (-) d6, if any. */
  readonly advantageValue?: number;
  /** Which advantage mode was rolled with. */
  readonly rolledWith: DualityAdvantage;
}

const ADVANTAGE_ARG = {
  advantage: 'Advantage',
  disadvantage: 'Disadvantage',
} as const;

/** The engine's outcome names, in Vellum's own words. */
const OUTCOME = {
  hope: 'hope',
  fear: 'fear',
  critical_hope: 'critical hope',
} as const satisfies Record<string, DualityOutcome>;

/**
 * Rolls the Duality Dice. `options.randomFn` replaces `Math.random` for every die,
 * so a test can pass `createSeededRandom(seed)` from `@randsum/roller/random`.
 */
export function rollDuality(
  input: DualityRollInput = {},
  options: GameRollOptions = {}
): DualityRoll {
  const modifier = input.modifier ?? 0;
  const rolledWith = input.advantage ?? 'none';

  const { total, result, details, headline, effects } = roll(
    {
      modifier,
      ...(rolledWith !== 'none' ? { rollingWith: ADVANTAGE_ARG[rolledWith] } : {}),
    },
    options
  );

  const extra = details.extraDie;
  return {
    total,
    outcome: OUTCOME[result],
    headline,
    effects: Object.entries(effects).flatMap(([resource, change]) =>
      change ? [effectText(resource, change)] : []
    ),
    hope: details.hope.roll,
    fear: details.fear.roll,
    modifier: details.modifier,
    advantageValue: extra ? extra.advantageRoll - extra.disadvantageRoll : undefined,
    rolledWith,
  };
}
