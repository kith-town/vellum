import { createSeededRandom } from '@randsum/roller/random';
import { describe, expect, it } from 'vitest';
import { MODIFIER_RANGE, rollDuality } from './rollDuality';

// Seeds picked for their outcome with a zero modifier and no advantage die.
const SEED = { hope: 19, fear: 14, critical: 10 } as const;

function seeded(seed: number) {
  return { randomFn: createSeededRandom(seed) };
}

describe('rollDuality', () => {
  it('flattens a Hope roll into a DualityRoll in the engine’s words', () => {
    expect(rollDuality({}, seeded(SEED.hope))).toEqual({
      total: 4,
      outcome: 'hope',
      headline: '4 with Hope',
      effects: ['+1 Hope'],
      hope: 3,
      fear: 1,
      modifier: 0,
      advantageValue: undefined,
      rolledWith: 'none',
    });
  });

  it('gives the GM a Fear on a Fear roll', () => {
    expect(rollDuality({}, seeded(SEED.fear))).toMatchObject({
      outcome: 'fear',
      headline: '10 with Fear',
      effects: ['+1 Fear'],
    });
  });

  it('names matching dice a critical that gains Hope and clears Stress', () => {
    const r = rollDuality({}, seeded(SEED.critical));
    expect(r.hope).toBe(r.fear);
    expect(r).toMatchObject({
      outcome: 'critical hope',
      headline: 'Critical Success!',
      effects: ['+1 Hope', '−1 Stress'],
    });
  });

  it('is repeatable for a given seed', () => {
    const input = { modifier: 2, advantage: 'advantage' } as const;
    expect(rollDuality(input, seeded(7))).toEqual(rollDuality(input, seeded(7)));
  });

  it('adds the modifier and a signed advantage or disadvantage d6 to the total', () => {
    for (const advantage of ['advantage', 'disadvantage'] as const) {
      const r = rollDuality({ modifier: -2, advantage }, seeded(3));
      const d6 = r.advantageValue ?? 0;
      expect(r.rolledWith).toBe(advantage);
      expect(Math.abs(d6)).toBeGreaterThanOrEqual(1);
      expect(Math.abs(d6)).toBeLessThanOrEqual(6);
      expect(Math.sign(d6)).toBe(advantage === 'advantage' ? 1 : -1);
      expect(r.total).toBe(r.hope + r.fear - 2 + d6);
    }
  });

  it('rolls valid duality dice with a coherent total across many seeds', () => {
    for (let i = 0; i < 200; i++) {
      const modifier = (i % 7) - 3;
      const advantage = (['none', 'advantage', 'disadvantage'] as const)[i % 3];
      const r = rollDuality({ modifier, advantage }, seeded(i));

      expect(r.hope).toBeGreaterThanOrEqual(1);
      expect(r.hope).toBeLessThanOrEqual(12);
      expect(r.fear).toBeGreaterThanOrEqual(1);
      expect(r.fear).toBeLessThanOrEqual(12);
      expect(r.modifier).toBe(modifier);
      expect(r.total).toBe(r.hope + r.fear + modifier + (r.advantageValue ?? 0));
      expect(r.outcome).toBe(
        r.hope === r.fear ? 'critical hope' : r.hope > r.fear ? 'hope' : 'fear'
      );
      if (advantage === 'none') expect(r.advantageValue).toBeUndefined();
    }
  });

  it('rolls without a seed', () => {
    expect(rollDuality().total).toBeGreaterThanOrEqual(2);
  });

  it('accepts the whole modifier range the engine allows', () => {
    expect(rollDuality({ modifier: MODIFIER_RANGE.max }).modifier).toBe(MODIFIER_RANGE.max);
    expect(rollDuality({ modifier: MODIFIER_RANGE.min }).modifier).toBe(MODIFIER_RANGE.min);
    expect(() => rollDuality({ modifier: MODIFIER_RANGE.max + 1 })).toThrow();
  });
});
