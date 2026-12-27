import { describe, expect, it } from 'vitest';

import fixture from '../../python/fixtures/bell_values.json';
import { ALICE_ANGLES, BOB_ANGLES } from '../engine.ts';
import { GAP, LIMIT, TOLERANCE, carelessSizes, createBellValueGame, drawRuns, measure, rules, trueSize, type Run } from './bell-value';

/** Sizes of S worked out by hand. The Python kit reproduces the same file. */
const runs = fixture.runs as { run: Run; size: number; passes: boolean; why: string }[];

/** A student's program, written again here from the rules of the game. */
const predict = (info: { runs: Run[] }, eve = Math.SQRT2): number[] => info.runs.map((run) => {
  const quantum = 2 * Math.SQRT2;
  if (run.channel === 'eve') return eve;
  if (run.channel === 'lossy') return quantum;
  if (run.channel === 'noisy') return quantum * (1 - run.replaced);
  return Math.abs(quantum * Math.cos((2 * run.offset * Math.PI) / 180));
});

describe('Bell value Challenge', () => {
  it('measures every channel that was worked out by hand, pair by pair', () => {
    for (const { run, size, passes, why } of runs) {
      const { answer } = measure(run);
      expect(Math.abs(answer - size), why).toBeLessThan(TOLERANCE);
      expect(answer > LIMIT, why).toBe(passes);
      expect(trueSize(run), why).toBeCloseTo(size, 6);
    }
  });

  it('gives the program the channels, the angles of the lab and nothing about the outcome', async () => {
    const six = runs.slice(0, 6).map((one) => one.run);
    const info = await createBellValueGame(six).oracles.info!(null) as { alice_angles: number[]; bob_angles: number[]; runs: Run[] };
    expect(info.runs).toEqual(six);
    const degrees = (angle: number) => (angle * 180) / Math.PI;
    info.alice_angles.forEach((angle, place) => expect(degrees(ALICE_ANGLES[place]!)).toBeCloseTo(angle, 9));
    info.bob_angles.forEach((angle, place) => expect(degrees(BOB_ANGLES[place]!)).toBeCloseTo(angle, 9));
    expect(Object.keys(info).sort()).toEqual(['alice_angles', 'bob_angles', 'classical_limit', 'pairs', 'runs', 'tolerance']);
  });

  it('is won in fresh games with the four closed forms, and never when Eve is given the limit of 2', async () => {
    for (let trial = 0; trial < 15; trial += 1) {
      const dealt = drawRuns();
      const game = createBellValueGame(dealt);
      const info = await game.oracles.info!(null) as unknown as { runs: Run[] };
      expect(await game.finish(game.parseResult(predict(info)))).toMatchObject({ won: true, title: 'All 6 predictions are right' });
      const careless = createBellValueGame(dealt);
      const lost = await careless.finish(careless.parseResult(predict(info, LIMIT)));
      expect(lost.won).toBe(false);
      expect(lost.detail).toMatch(/^Your program predicted \|S\| = 2\.000, so that the Bell check fails\. 200000 of 200000 pairs arrived/);
    }
  }, 30_000);

  it('draws one run with Eve, one with loss and two of the others, all far from the limit', () => {
    for (let draw = 0; draw < 500; draw += 1) {
      const dealt = drawRuns();
      expect(dealt.map((run) => run.channel).sort()).toEqual(['eve', 'lossy', 'misaligned', 'misaligned', 'noisy', 'noisy']);
      expect(new Set(dealt.map((run) => JSON.stringify(run))).size).toBe(6);
      expect(dealt.every((run) => Math.abs(trueSize(run) - LIMIT) >= GAP)).toBe(true);
      for (const rule of Object.keys(carelessSizes(dealt[0]!))) {
        // The tolerance and more than ten standard deviations of luck.
        expect(dealt.some((run) => Math.abs(carelessSizes(run)[rule]! - trueSize(run)) > 0.28), rule).toBe(true);
      }
    }
  });

  it('asks for a close number on the same side of the limit, and refuses other items', () => {
    expect(rules.agrees(1.4, 1.4999)).toBe(true);
    expect(rules.agrees(1.4, 1.5001)).toBe(false);
    expect(rules.agrees(2, 2.01)).toBe(false);
    expect(rules.agrees(2.01, 2.05)).toBe(true);
    for (const wrong of ['2.8', null, true, [2.8], Number.NaN]) expect(() => rules.read(wrong, 3)).toThrow(/^Item 3 of your list is not a number\./);
  });
});
