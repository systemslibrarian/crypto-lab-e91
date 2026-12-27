/**
 * Challenge game: predict the size of S.
 *
 * Every game has six streams of entangled pairs, each through another channel: Eve, lost photons,
 * noise, or an analyzer at the wrong angle. The student predicts |S| for each stream. Then the lab
 * measures 200,000 pairs in each stream with the engine of the page and compares.
 */
import type { StudentGame } from 'crypto-lab-hidden-bit/experiments';

import { runE91 } from '../engine.ts';
import { createScenarioGame, pick, shuffled, type Outcome, type ScenarioRules } from './scenario-game';

/** Pairs in each run. Half of them test the Bell limit, spread over four pairs of angles. */
export const PAIRS = 200_000;
/** How far a prediction may be from the measured |S|: more than six standard deviations. */
export const TOLERANCE = 0.1;
/** No classical (local hidden variable) theory reaches more than this. */
export const LIMIT = 2;
/** No true |S| is closer to the limit than this. */
export const GAP = 0.2;

export type Run =
  | { readonly channel: 'eve'; readonly eve_angle: number }
  | { readonly channel: 'lossy'; readonly arrival: number }
  | { readonly channel: 'noisy'; readonly replaced: number }
  | { readonly channel: 'misaligned'; readonly offset: number };

const SHAPE = 'the size of S without its sign, for example 2.83.';

export const rules: ScenarioRules<number> = {
  exercise: 'bell-value',
  noun: 'run',
  shape: `each is ${SHAPE}`,
  read(item, place) {
    if (typeof item !== 'number' || !Number.isFinite(item)) throw new Error(`Item ${place} of your list is not a number. Return ${SHAPE}`);
    return item;
  },
  /** Close to the measured value, and on the same side of the classical limit. */
  agrees: (prediction, measured) => Math.abs(prediction - measured) <= TOLERANCE && prediction > LIMIT === measured > LIMIT,
  say: (size) => `|S| = ${size.toFixed(3)}, so that the Bell check ${size > LIMIT ? 'passes' : 'fails'}`,
  toWire: (size) => size,
};

/* ---------- Drawing the runs ---------- */

const MOST = 2 * Math.SQRT2;
const radians = (degrees: number): number => (degrees * Math.PI) / 180;

/** The long-run |S|. It is used only to choose the runs, never to judge a prediction. */
export function trueSize(run: Run): number {
  if (run.channel === 'eve') return MOST / 2;
  if (run.channel === 'lossy') return MOST;
  if (run.channel === 'noisy') return MOST * (1 - run.replaced);
  return MOST * Math.abs(Math.cos(radians(2 * run.offset)));
}

/** What three careless rules say. Each must be far from the truth in every game. */
export const carelessSizes = (run: Run): Record<string, number> => ({
  eveGivesTheLimit: run.channel === 'eve' ? LIMIT : trueSize(run),
  lossMakesItSmaller: run.channel === 'lossy' ? MOST * run.arrival ** 2 : trueSize(run),
  theAngleIsNotDoubled: run.channel === 'misaligned' ? MOST * Math.cos(radians(run.offset)) : trueSize(run),
});

const upTo = (first: number, last: number): number[] => Array.from({ length: last - first + 1 }, (_, place) => first + place);
const isClear = (run: Run): boolean => Math.abs(trueSize(run) - LIMIT) >= GAP;
const NOISY = upTo(5, 80).map((percent): Run => ({ channel: 'noisy', replaced: percent / 100 })).filter(isClear);
const TURNED = upTo(5, 40).map((offset) => ({ channel: 'misaligned' as const, offset })).filter(isClear);
/** Here the cosine of the offset and the cosine of twice the offset clearly differ. */
const FAR = TURNED.filter((run) => run.offset >= 15);

/** One run with Eve, one with loss, two with noise and two with a turned analyzer, in any order. */
export function drawRuns(): Run[] {
  const noisy = pick(NOISY);
  const turned = pick(FAR);
  return shuffled<Run>([
    { channel: 'eve', eve_angle: pick(upTo(0, 90)) },
    { channel: 'lossy', arrival: pick([60, 65, 70, 75, 80, 85, 90]) / 100 },
    noisy, pick(NOISY.filter((run) => run !== noisy)),
    turned, pick(TURNED.filter((run) => run !== turned)),
  ]);
}

/* ---------- Running it ---------- */

function scenarioOf(run: Run): Parameters<typeof runE91>[0]['scenario'] {
  if (run.channel === 'eve') return { id: 'eve', eveAngle: radians(run.eve_angle) };
  if (run.channel === 'lossy') return { id: 'lossy', lossEta: run.arrival };
  if (run.channel === 'noisy') return { id: 'noisy', noiseP: run.replaced };
  return { id: 'misaligned', misalignRad: radians(run.offset) };
}

const REASONS = {
  eve: 'Eve measured every photon, and her measurement ended the entanglement.',
  lossy: 'Pairs were lost, but the pairs that arrived were still entangled.',
  noisy: 'The noise replaced a part of the pairs by unrelated photons, and those pull S towards zero.',
  misaligned: 'The pairs were entangled, but Bob measured at the wrong angles.',
};

export function measure(run: Run): Outcome<number> {
  const result = runE91({ rounds: PAIRS, scenario: scenarioOf(run) });
  const size = Math.abs(result.S);
  const passes = size > LIMIT;
  return {
    answer: size,
    why: `${result.effectiveRounds} of ${PAIRS} pairs arrived and gave |S| = ${size.toFixed(3)}, ${passes ? `above ${LIMIT}, so the Bell check passes` : `not above ${LIMIT}, so the Bell check fails`}. ${REASONS[run.channel]}`,
    evidence: { s: result.S, averages: result.correlations.map((one) => one.measured), bell_check: passes ? 'passes' : 'fails' },
  };
}

/** One fresh game for the browser Challenge. */
export function createBellValueGame(runs: readonly Run[] = drawRuns()): StudentGame<number[]> {
  return createScenarioGame(rules, {
    info: { pairs: PAIRS, alice_angles: [0, 45], bob_angles: [22.5, -22.5], classical_limit: LIMIT, tolerance: TOLERANCE, runs: runs.map((run) => ({ ...run })) },
    names: runs.map((_, place) => `run ${place + 1}`),
    run: () => runs.map(measure),
  });
}
