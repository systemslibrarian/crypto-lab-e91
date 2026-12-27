import starter from '../python/starters/bell_value.py?raw';
import solution from '../python/solutions/bell_value.py?raw';
import { mountScenarioPanel } from './challenge/panel';
import { createBellValueGame } from './challenge/bell-value';

export function mountE91Challenge(panel: HTMLElement): void {
  mountScenarioPanel(panel, {
    lab: 'e91',
    level: 'Advanced',
    goal: 'Predict how large the CHSH value S will be after an eavesdropper, a loss, noise or a wrong angle, and whether the Bell check passes.',
    intro:
      'Entangled pairs reach 2.83 in the Bell test, and no classical theory gets above 2. In the exhibit above you could see that several channels lower this value. Now you write the rule for each channel. Then the lab sends 200000 pairs through every channel and measures S, and your numbers must agree with what it finds.',
    rules:
      'Every game has 6 new runs in random order. You win a game when all 6 predictions are right. Guessing wins fewer than 1 game in 1000. A right formula does not lose by bad luck: the measured size is more than 0.1 away from the true one less than once in a billion runs. An exception, a wrong return type or a timeout stops the run as an error, and an error is never counted as a win.',
    exercise: {
      id: 'bell-value',
      label: 'Say what each channel does to S',
      description:
        'There are six runs, and in each run entangled pairs travel through another channel. One channel has Eve, one loses photons, two are noisy, and in two runs Bob’s analyzer is turned by a wrong angle. Your program must predict the size of the CHSH value S for each run. The Bell check passes when this size is above 2.',
      inputHint:
        'Return a list of 6 numbers, in the order of the runs: the size of S without its sign, for example 2.83.',
      apiHint:
        'def predict(scenario) -> list[float]. Call scenario.info() with nothing between the parentheses. It returns a dictionary with "pairs", "alice_angles", "bob_angles", "classical_limit", "tolerance" and "runs". Each run has "channel" and one more value. "eve" has "eve_angle", the angle at which she measures. "lossy" has "arrival", the chance that a photon arrives. "noisy" has "replaced", the part of the pairs that is replaced by unrelated photons. "misaligned" has "offset", the error of Bob’s angles. All angles are in degrees.',
      explanation:
        'The success rate is the percentage of fresh games for which all your predictions were right. It shows that your rules describe the channels of this lab. It does not show that a real channel is safe when the Bell check passes: a real key needs a full security proof, and here the pairs that arrive are always a fair sample.',
      card: {
        construction:
          'For an untouched pair, the average product of the two outcomes is E(a,b) = -cos(2(a - b)), where a and b are the angles of Alice and Bob. S is E(a1,b1) + E(a1,b2) + E(a2,b1) - E(a2,b2). With the angles of this lab its size is 2 times the square root of 2, about 2.83.',
        game: 'Eve measures both photons of every pair at her angle and sends on new, ordinary photons in the states that she read. In the lossy channel a pair counts only when both photons arrive. In the noisy channel a part of the pairs is replaced by two photons that have nothing to do with each other. A wrong angle is added to all of Bob’s angles. Your prediction is right when it is at most 0.1 away from the measured size and on the same side of 2.',
        budget: 'Reading the facts is free, and you may do it up to 8 times. You get one list of answers per game.',
        predict:
          'Eve’s angle is different in every game. Before you run anything, work out the four averages for the angles 0 and 45 degrees, with -cos(2(a - e)) x cos(2(b - e)). What do you notice about S?',
        notes: [
          'Python’s math.cos takes radians. math.radians turns degrees into radians.',
          'An average does not depend on how many pairs were measured. Only its uncertainty does.',
          'A low S does not prove that Eve was there. Noise and wrong angles give low values too.',
        ],
        links: [
          { href: 'https://doi.org/10.1103/physrevlett.67.661', label: 'Ekert: the E91 protocol' },
          { href: 'https://doi.org/10.1103/PhysRevLett.23.880', label: 'Clauser, Horne, Shimony and Holt: the test with four averages' },
          { href: 'https://doi.org/10.1103/PhysRevLett.84.4733', label: 'Naik and others: eavesdropping on E91 in the laboratory' },
        ],
      },
      starter,
      solution,
      solutionTitle: 'Ask what happens to the averages.',
      prediction: 'Every fresh game is won: 100% success.',
      solutionExplanation:
        'S is made of four averages, so the program asks what each channel does to an average. Unrelated photons have the average 0, so noise removes the same part of S as it replaces of the pairs. Lost pairs are missing in the sum and also in the count, so the average stays. A wrong angle changes every difference between Alice and Bob, and the formula uses the double angle. Eve’s own measurement ends the entanglement. Her four averages combine to the square root of 2 for every angle that she can choose. This is clearly below the limit of 2, and a program that writes 2 for her is wrong in every game.',
      createGame: () => createBellValueGame(),
    },
    returnShape:
      'In this lab, <code>predict(scenario)</code> returns a list of 6 numbers, for example <code>return [2.83, 1.2, 2.5, 0.8, 2.3, 1.5]</code>.',
    classroom: {
      steps: [
        'Run the starter without changing it. Take the lossy run and say why fewer pairs do not make an average smaller.',
        'Work out S for Eve at 0 degrees and at 45 degrees on paper.',
        'Finish the program and compare your measured success with your prediction.',
        'Find a noisy run and a misaligned run that give the same S as Eve. Say what Alice and Bob can conclude from S alone.',
        'Now suppose that the detectors lose only the pairs that would lower S. Use the "Try selective detection" part of the page and say which rule of your program is no longer true.',
      ],
      handIn: 'Hand in your program, the exported results and your answers to the last two steps.',
    },
  });
}
