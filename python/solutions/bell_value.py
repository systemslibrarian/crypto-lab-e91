import math


def predict(scenario) -> list[float]:
    untouched = 2 * math.sqrt(2)  # |S| for entangled pairs through a perfect channel
    answers = []
    for run in scenario.info()["runs"]:
        channel = run["channel"]
        if channel == "eve":
            # Work out the four averages E(a,b) = -cos(2(a-e)) * cos(2(b-e)) and combine them:
            # Eve's angle e cancels, and exactly half of the untouched value is left.
            size = math.sqrt(2)
        elif channel == "lossy":
            # Fewer pairs arrive, but those that arrive are untouched. An average does not shrink.
            size = untouched
        elif channel == "noisy":
            # The replaced pairs have the average 0. Only the other pairs add to S.
            size = untouched * (1 - run["replaced"])
        else:
            # Every angle between Alice and Bob is wrong by the offset, and E depends on the
            # double angle. The parts with sin(2 * offset) cancel in S.
            size = untouched * math.cos(2 * math.radians(run["offset"]))
        answers.append(size)
    return answers
