"""The E91 game: six streams of entangled photon pairs, each through a different channel.

Your job is to predict the size of the CHSH value S that Alice and Bob measure for each stream.

This file is a separate Python version of the game on the page. It follows every pair, as the page
does: it draws the settings, then both outcomes, and then it counts. To be fast, it keeps one bit for
each pair inside large Python numbers, so that one operation handles all the pairs together. A
photon has the outcome +1 or -1; a 1 in such a number means +1 and a 0 means -1.
"""

import math
import secrets

from labkit.scenario import Game, Outcome, Round, Rules, shuffled

EXERCISES = ("bell-value",)
PAIRS = 200_000     # in each run; half of them test the Bell limit, spread over four pairs of angles
TOLERANCE = 0.1     # how far a prediction may be from the measured |S|
LIMIT = 2           # no classical (local hidden variable) theory reaches more than this
GAP = 0.2           # no true |S| is closer to the limit than this
ALICE, BOB = (0, 45), (22.5, -22.5)  # the angles of the Bell test, in degrees
EVE_ANGLES, NOISES, OFFSETS, ARRIVALS = range(91), range(5, 81), range(5, 41), range(60, 91, 5)
SHAPE = "the size of S without its sign, for example 2.83."


# ---------- The rules ----------

def _read(item, place):
    if isinstance(item, bool) or not isinstance(item, (int, float)):
        raise TypeError(f"Item {place} of your list is not a number. Return {SHAPE}")
    return float(item)


def _agrees(prediction, measured):
    """Close to the measured value, and on the same side of the classical limit."""
    return abs(prediction - measured) <= TOLERANCE and (prediction > LIMIT) == (measured > LIMIT)


def _say(prediction):
    return f"|S| = {prediction:.3f}, so that the Bell check {'passes' if prediction > LIMIT else 'fails'}"


RULES = Rules("run", f"each is {SHAPE}", _read, _agrees, _say)


# ---------- Drawing the runs ----------

def true_size(run):
    """The long-run |S|. It is used only to choose the runs, never to judge a prediction."""
    most = 2 * math.sqrt(2)
    return {"eve": lambda: most / 2,
            "lossy": lambda: most,
            "noisy": lambda: most * (1 - run["replaced"]),
            "misaligned": lambda: most * abs(math.cos(math.radians(2 * run["offset"])))}[run["channel"]]()


def clear(runs):
    return [run for run in runs if abs(true_size(run) - LIMIT) >= GAP]


def draw_runs():
    """One run with Eve, one with loss, two with noise and two with a turned analyzer, in any order."""
    noisy = clear([{"channel": "noisy", "replaced": percent / 100} for percent in NOISES])
    turned = clear([{"channel": "misaligned", "offset": angle} for angle in OFFSETS])
    far = [run for run in turned if run["offset"] >= 15]  # here cos(offset) and cos(2 * offset) clearly differ
    first_noisy, first_turned = secrets.choice(noisy), secrets.choice(far)
    return shuffled([
        {"channel": "eve", "eve_angle": secrets.choice(EVE_ANGLES)},
        {"channel": "lossy", "arrival": secrets.choice(ARRIVALS) / 100},
        first_noisy, secrets.choice([run for run in noisy if run != first_noisy]),
        first_turned, secrets.choice([run for run in turned if run != first_turned]),
    ])


# ---------- Measuring the pairs ----------

def happens(chance, count):
    """For each pair: 1 with this chance. It reads the chance as a binary fraction of 32 digits."""
    digits, result = min(round(chance * 2**32), 2**32 - 1), 0
    for place in range(32):
        coin = secrets.randbits(count)
        result = coin | result if digits >> place & 1 else coin & result
    return result


def where(mask, yes, no):
    return (mask & yes) | (~mask & no)


def cos2(degrees):
    return math.cos(math.radians(degrees)) ** 2


def entangled(alice_angle, bob_angle, count):
    """An untouched pair. The two outcomes are equal with the chance sin^2 of the angle between them."""
    alice = secrets.randbits(count)
    return alice, alice ^ happens(cos2(alice_angle - bob_angle), count)


def after_eve(alice_angle, bob_angle, eve_angle, count):
    """Eve measured both photons at her own angle and sent on two ordinary, opposite photons."""
    hers = secrets.randbits(count)  # what she read on Alice's side; on Bob's side she read the opposite
    # An ordinary photon passes an analyzer that is turned by some angle with the chance cos^2.
    alice = ~(hers ^ happens(cos2(alice_angle - eve_angle), count))
    bob = hers ^ happens(cos2(bob_angle - eve_angle), count)
    return alice, bob


def measure(run, alice_angle, bob_angle, count):
    channel = run["channel"]
    if channel == "eve":
        return after_eve(alice_angle, bob_angle, run["eve_angle"], count)
    if channel == "misaligned":
        return entangled(alice_angle, bob_angle + run["offset"], count)
    alice, bob = entangled(alice_angle, bob_angle, count)
    if channel == "noisy":  # some pairs are replaced by two photons that know nothing of each other
        replaced = happens(run["replaced"], count)
        alice, bob = where(replaced, secrets.randbits(count), alice), where(replaced, secrets.randbits(count), bob)
    return alice, bob


def bell_test(run):
    """Return S and the number of pairs that arrived. Each average E is (equal - different) / all."""
    arrived = 2**PAIRS - 1
    if run["channel"] == "lossy":  # a pair counts only when both photons arrive
        arrived = happens(run["arrival"], PAIRS) & happens(run["arrival"], PAIRS)
    for_test, second_alice, second_bob = (secrets.randbits(PAIRS) for _ in range(3))
    averages = []
    for a, alice_angle in enumerate(ALICE):
        for b, bob_angle in enumerate(BOB):
            used = arrived & for_test & (second_alice if a else ~second_alice) & (second_bob if b else ~second_bob)
            alice, bob = measure(run, alice_angle, bob_angle, PAIRS)
            total, different = used.bit_count(), (used & (alice ^ bob)).bit_count()
            averages.append((total - 2 * different) / total)
    return averages[0] + averages[1] + averages[2] - averages[3], arrived.bit_count()


def replay(runs):
    reasons = {
        "eve": "Eve measured every photon, and her measurement ended the entanglement.",
        "lossy": "Pairs were lost, but the pairs that arrived were still entangled.",
        "noisy": "The noise replaced a part of the pairs by unrelated photons, and those pull S towards zero.",
        "misaligned": "The pairs were entangled, but Bob measured at the wrong angles.",
    }
    outcomes = []
    for run in runs:
        s, arrived = bell_test(run)
        verdict = f"above {LIMIT}, so the Bell check passes" if abs(s) > LIMIT else f"not above {LIMIT}, so the Bell check fails"
        outcomes.append(Outcome(abs(s), f"{arrived} of {PAIRS} pairs arrived and gave |S| = {abs(s):.3f}, {verdict}. "
                                        f"{reasons[run['channel']]}"))
    return outcomes


def create_game(exercise, runs=None):
    if exercise not in EXERCISES:
        raise ValueError(f"choose one of: {', '.join(EXERCISES)}")
    runs = runs or draw_runs()
    info = {"pairs": PAIRS, "alice_angles": list(ALICE), "bob_angles": list(BOB),
            "classical_limit": LIMIT, "tolerance": TOLERANCE, "runs": runs}
    return Game(RULES, Round(info, [f"run {number}" for number in range(1, len(runs) + 1)], lambda: replay(runs)))
