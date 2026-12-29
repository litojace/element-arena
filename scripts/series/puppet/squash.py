"""Cartoon squash and stretch: a part made longer is thinner by as much, and one
pressed flat is wider, so that it keeps its volume. Named in the pose, so that
the checks know it is meant."""

from math import sqrt

from mathutils import Vector

#: How long a part may get, of its true length; as flat as 1 over that.
LONGEST = {"body": 1.25, "head": 1.25, "ear": 1.25, "arm": 1.1}
TRUE = Vector((1, 1, 1))


def kept(long: float, way: int) -> Vector:
    """The scales of a part's own three ways that make it `long` in one."""
    scales = [1 / sqrt(long)] * 3
    scales[way] = long
    return Vector(scales)


def too_much(squash: dict, longest: dict = LONGEST) -> list[str]:
    """What is past the limits, or no part that can be squashed."""
    wrong = []
    for name, long in squash.items():
        most = longest.get(name if name in longest else name[:-1])
        if most is None:
            wrong.append(f"squash: there is no part {name} to squash; it has {', '.join(longest)}")
        elif not 1 / most - 1e-6 <= long <= most + 1e-6:
            wrong.append(
                f"squash: {name} at {long} is past its limit of {most} (or 1/{most} pressed)"
            )
    return wrong
