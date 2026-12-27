/**
 * One deliberate mistake per entry, in the code that decides who wins the Challenge.
 * check-challenge-mutations.mjs applies them one at a time and requires the named test to fail.
 */
export const sourceFile = 'src/challenge/bell-value.ts';
export const testFile = 'src/challenge';

const frame = 'src/challenge/scenario-game.ts';
const byHand = "measures every channel that was worked out by hand, pair by pair";

export const mutations = [
  // The win and lose check.
  { name: 'a game with a wrong prediction is won', owner: 'is won only when every prediction is right', file: frame,
    before: 'won: right === cases.length',
    after: 'won: right >= cases.length - 1' },
  { name: 'a wrong prediction counts as right', owner: "asks for a close number on the same side of the limit, and refuses other items",
    before: "&& prediction > LIMIT === measured > LIMIT,",
    after: "&& true," },
  // The lab's own outcome.
  { name: "Eve measures nothing", owner: byHand,
    before: "return { id: 'eve', eveAngle: radians(run.eve_angle) };",
    after: "return { id: 'ideal' };" },
  { name: "the angle is passed on in degrees", owner: byHand,
    before: "misalignRad: radians(run.offset)",
    after: "misalignRad: run.offset" },
  { name: "the noise replaces the wrong share of the pairs", owner: byHand,
    before: "noiseP: run.replaced",
    after: "noiseP: 1 - run.replaced" },
];
