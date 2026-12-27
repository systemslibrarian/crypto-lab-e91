import math


def predict(scenario) -> list[float]:
    info = scenario.info()
    untouched = 2 * math.sqrt(2)  # |S| for entangled pairs through a perfect channel

    answers = []
    for number, run in enumerate(info["runs"], 1):
        print("run", number, run)
        # TODO: what does this channel do to |S|?
        # "eve" has "eve_angle", "lossy" has "arrival", "noisy" has "replaced", "misaligned" has "offset".
        # For now this says that no channel changes anything.
        answers.append(untouched)

    return answers  # one |S| for each run, in the same order
