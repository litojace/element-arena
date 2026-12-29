"""An arm of many short bones that never change their length: a tentacle. It
goes from its root past what it lies on to its end, and bends no sharper in one
joint than the game draws it."""

import itertools
from dataclasses import dataclass
from math import degrees, radians, sin

import numpy as np
from mathutils import Vector

#: The most one joint turns, in degrees: the sharpest of Shadopus's drawn arms
#: (NEAR_REACH in champion-redesign/plush/shadopus.ts).
SHARPEST = 66
ROUNDS, SETTLES = 400, 60


@dataclass
class Wound:
    joints: list[Vector]
    #: How much longer it would have to be to get to its end, or 0.
    short: float
    #: How far it stays off the farthest spot it should lie on.
    off: float
    #: Its sharpest joint, in degrees.
    sharpest: float


def _along(line: list[Vector], count: int) -> list[Vector]:
    """`count` + 1 spots at even ways along a broken line."""
    long = [0.0]
    for a, b in itertools.pairwise(line):
        long.append(long[-1] + (b - a).length)
    even = np.linspace(0, long[-1], count + 1)
    spots = np.array([tuple(p) for p in line])
    return [Vector([float(np.interp(at, long, spots[:, k])) for k in range(3)]) for at in even]


def _nearest(joints: list[Vector], spot: Vector):
    """The bone nearest to a spot, how far along it, and the way from it there."""
    best = None
    for i, (a, b) in enumerate(itertools.pairwise(joints)):
        way = b - a
        k = max(0.0, min(1.0, (spot - a).dot(way) / max(way.length_squared, 1e-9)))
        off = spot - (a + way * k)
        if best is None or off.length < best[2].length:
            best = i, k, off
    return best


def turns(joints: list[Vector]) -> list[float]:
    return [degrees((b - a).angle(c - b, 0.0)) for a, b, c in zip(joints, joints[1:], joints[2:])]


def through_itself(joints: list[Vector], half: float) -> float:
    """How deep a tube so thick along those joints goes into itself, or 0. Spots
    nearer along it than its tightest half turn are one bend, not two parts."""
    fine = _along(joints, 12 * (len(joints) - 1))
    step = sum((b - a).length for a, b in itertools.pairwise(joints)) / (len(fine) - 1)
    least = int(np.ceil(np.pi * half / step))
    spots = np.array([tuple(p) for p in fine])
    apart = np.linalg.norm(spots[:, None] - spots[None], axis=2)
    far = np.triu(np.ones_like(apart, dtype=bool), least)
    return max(0.0, 2 * half - float(apart[far].min(initial=np.inf)))


def _keep_bones(joints, bone, root, end):
    """Every bone back to its length, from the end and then from the root."""
    for first, line in ((end, range(len(joints) - 1, 0, -1)), (root, range(len(joints) - 1))):
        joints[-1 if first is end else 0] = first.copy()
        step = -1 if first is end else 1
        for i in line:
            way = joints[i + step] - joints[i]
            joints[i + step] = joints[i] + way.normalized() * bone


def _round_off(joints, sharpest):
    """A joint that turns too far goes toward its neighbors' middle."""
    # (Two even bones that turn so far have their joint this far off, of a bone.)
    most = sin(radians(sharpest) / 2)
    for i in range(1, len(joints) - 1):
        a, b, c = joints[i - 1 : i + 2]
        off = b - (a + c) / 2
        limit = most * ((b - a).length + (c - b).length) / 2
        if off.length > limit:
            too_far = off * (1 - limit / off.length) / 2
            joints[i] = b - too_far
            joints[i - 1] = a + too_far / 2
            joints[i + 1] = c + too_far / 2


def wind(root: Vector, end: Vector, by: list[Vector], bone: float, count: int, toward: Vector):
    """From `root` by those spots, in their order, to `end`; what is left over
    bows out `toward`."""
    path = [root, *by, end]
    whole = bone * count
    needs = sum((b - a).length for a, b in itertools.pairwise(path))
    joints = _along(path, count)
    spare = max(0.0, whole - needs) / 2
    for i, joint in enumerate(joints):
        joints[i] = joint + toward.normalized() * spare * sin(np.pi * i / count)
    # (A little under its limit, for it settles last.)
    for n in range(ROUNDS + SETTLES):
        if n < ROUNDS:
            for spot in by:
                i, k, off = _nearest(joints, spot)
                share = (1 - k) ** 2 + k**2
                joints[i] = joints[i] + off * (1 - k) / share
                joints[i + 1] = joints[i + 1] + off * k / share
        _round_off(joints, SHARPEST - 3)
        _keep_bones(joints, bone, root, end)
    return Wound(
        joints,
        (end - joints[-1]).length,
        max((_nearest(joints, spot)[2].length for spot in by), default=0.0),
        max(turns(joints)),
    )
