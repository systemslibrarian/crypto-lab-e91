"""Checks for the take-home kit. Run from the kit's folder: python3 -m unittest discover -s tests"""

import json
import math
import unittest
from collections import Counter

from kit_checks import ROOT, FrameChecks, oracle, run_game

RUNS = json.loads((ROOT / "fixtures" / "bell_values.json").read_text(encoding="utf-8"))["runs"]
MOST = 2 * math.sqrt(2)

# What a hurried student may write for one channel instead of the right formula.
CARELESS = {
    "Eve brings S down to the classical limit": ("eve", lambda run: 2),
    "lost pairs make S smaller": ("lossy", lambda run: MOST * run["arrival"] ** 2),
    "the angle is not doubled": ("misaligned", lambda run: MOST * math.cos(math.radians(run["offset"]))),
}


class E91Tests(FrameChecks, unittest.TestCase):
    EXERCISE = "bell-value"
    SOLUTION = STARTER = "bell_value.py"
    # This program thinks that Eve brings S down to the classical limit, and no further.
    CONTROL = ("size = math.sqrt(2)", "size = 2.0")
    WRONG_ITEMS = ("2.8", None, True, [2.8], {"S": 2.8})

    def wrong(self, answer):
        return answer - 0.3

    def test_channels_worked_out_by_hand_are_reproduced(self):
        for one in RUNS:
            with self.subTest(one["why"]):
                game = oracle.create_game(self.EXERCISE, [one["run"]])
                self.assertAlmostEqual(self.program()(run_game.open_oracle(game)[0])[0], one["size"], 7)
                self.assertAlmostEqual(oracle.true_size(one["run"]), one["size"], 7)
                outcome = oracle.replay([one["run"]])[0]
                self.assertLess(abs(outcome.answer - one["size"]), 0.1)
                self.assertEqual("the Bell check passes" in outcome.why, one["passes"])
                self.assertTrue(game.finish([one["size"]]).won)

    def test_both_parts_of_the_rule_count(self):
        for prediction, measured, right in ((2.8, 2.899, True), (2.8, 2.901, False), (1.99, 2.01, False),
                                            (2, 1.95, True), (-2.8, 2.8, False), (0, 0.5, False)):
            self.assertEqual(oracle.RULES.agrees(prediction, measured), right, (prediction, measured))

    def test_every_game_can_be_won_and_catches_each_careless_formula(self):
        passed = Counter()
        for _ in range(1500):
            runs = oracle.draw_runs()
            self.assertEqual(Counter(run["channel"] for run in runs), {"eve": 1, "lossy": 1, "noisy": 2, "misaligned": 2})
            self.assertEqual(len({str(run) for run in runs}), 6)
            for run in runs:
                # E is the average of n values +1 or -1, so its variance is at most 1/n. The four averages
                # of an untouched pair have E squared = 1/2. With loss, fewer pairs are left.
                size = oracle.true_size(run)
                share = run.get("arrival", 1) ** 2
                spread = 2 * math.sqrt((1 / 2 if run["channel"] == "lossy" else 1) / (0.98 * share * oracle.PAIRS / 8))
                self.assertGreater(oracle.TOLERANCE, 6.6 * spread)
                self.assertGreaterEqual(abs(size - 2), oracle.GAP)
            for name, (channel, formula) in CARELESS.items():
                far = max(abs(formula(run) - oracle.true_size(run)) for run in runs if run["channel"] == channel)
                self.assertGreater(far, 2 * oracle.TOLERANCE + 0.08, name)
            passed[sum(oracle.true_size(run) > 2 for run in runs)] += 1
        self.assertEqual(set(passed), {1, 2, 3, 4, 5})

    def test_single_averages_follow_the_rules_of_quantum_theory(self):
        count = 100_000

        def average(pair):
            different = ((pair[0] ^ pair[1]) & (2**count - 1)).bit_count()
            return 1 - 2 * different / count

        # -cos(2 * 30 degrees) = -1/2; at equal angles the outcomes are always opposite; at 90 degrees always equal.
        self.assertLess(abs(average(oracle.entangled(30, 0, count)) + 0.5), 0.02)
        self.assertLess(abs(average(oracle.entangled(10, 10, count)) + 1), 1e-3)
        self.assertLess(abs(average(oracle.entangled(90, 0, count)) - 1), 1e-3)
        # -cos(2 * 30) * cos(2 * 0) = -1/2 and -cos(2 * 30) * cos(2 * 30) = -1/4.
        self.assertLess(abs(average(oracle.after_eve(30, 0, 0, count)) + 0.5), 0.02)
        self.assertLess(abs(average(oracle.after_eve(30, 30, 0, count)) + 0.25), 0.02)


if __name__ == "__main__":
    unittest.main()
