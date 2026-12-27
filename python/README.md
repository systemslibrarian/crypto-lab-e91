# E91 Python kit

This kit plays the same game as the
[Challenge on the page](https://systemslibrarian.github.io/crypto-lab-e91/#challenge),
on your own computer. You need Python 3.10 or newer. There is nothing to install.

## Start here

1. Open `starters/bell_value.py` and read it. It prints the six runs of each game.
2. Run it. It says that no channel changes anything, so it wins no games yet.

   ```sh
   python3 run_game.py starters/bell_value.py
   ```

3. Replace the TODO by your own formula.

On Windows, type `py` instead of `python3`.

## The exercise

A source sends entangled photon pairs to Alice and Bob in six separate runs, each through a different
channel. Half of the pairs test the Bell limit: Alice measures at 0 or 45 degrees and Bob at 22.5 or
-22.5 degrees. How large is the CHSH value S that they measure?

`scenario.info()` returns a dictionary:

| Name | Value |
| --- | --- |
| `pairs` | how many pairs the source sends in each run, always 200000 |
| `alice_angles`, `bob_angles` | the angles of the Bell test, in degrees |
| `classical_limit` | always 2 |
| `tolerance` | how far your prediction may be from the measured value, always 0.1 |
| `runs` | a list of six runs, each with `channel` and one more value |

| Channel | Its value | What happens |
| --- | --- | --- |
| `eve` | `eve_angle` | Eve measures both photons of every pair at this angle and sends on new photons in the states that she read |
| `lossy` | `arrival` | each photon arrives with this chance, and a pair counts only when both photons arrive |
| `noisy` | `replaced` | this part of the pairs is replaced by two unrelated photons |
| `misaligned` | `offset` | all of Bob's angles are wrong by this number of degrees |

`predict(scenario)` must return a list of six numbers, in the order of the runs: the size of S without
its sign.

A prediction is right when it is at most 0.1 away from the measured size, and when it is on the same
side of 2: above 2 the Bell check passes. You win a game when all six predictions are right. Every
game has one run with Eve, one with loss, two with noise and two with a wrong angle.

A right formula practically never loses by bad luck. Every average in S comes from about 25000 pairs,
or 9000 when many pairs are lost, so a measured value is usually within 0.015 of the true one. A
distance of more than 0.1 happens less than once in a billion runs. No true value is closer to 2 than 0.2.

You may call `scenario.info()` up to 8 times per game. `run_game.py` prints what happened in each
game, then your success rate with a 95% interval. Add `--trials 20` to play more games.

As on the page, your program runs in its own Python process and gets only the methods of the scenario.
The measurement runs only after your answer is in. Your program may use 4 seconds for each game. An
error, a broken rule or more time than that ends the whole run, and the stopped game is not a win and
not a loss.

## One difference from the page

The page draws its random numbers pair by pair. This kit keeps one bit for each pair in large Python
numbers and handles all the pairs of a run together. Every pair still gets its own settings and its own
random outcomes, so the values of S are the same.

## What is in the kit

- `starters/`: the program for you to finish.
- `solutions/`: a worked answer. Try it yourself first.
- `oracle.py`: the drawing of the game and the simulation.
- `run_game.py`: plays the games and counts the wins.
- `labkit/`: the frame of the game, the separate process and small helper functions. You do not need
  to read it.
- `tests/` and `fixtures/`: checks for the kit itself. Run them with
  `python3 -m unittest discover -s tests`.
