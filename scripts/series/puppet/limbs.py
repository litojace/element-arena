"""Two bones that never change their length."""

from dataclasses import dataclass
from math import acos, cos, sin, sqrt

from mathutils import Vector

#: An elbow bends no further than this, in degrees (arm-guide.md, "Elbow").
SHARPEST = 145


@dataclass
class Bent:
    joints: list[Vector]
    #: How much longer the bones would have to be, or 0.
    short: float


def kneel(hip: Vector, knee: Vector, thigh: float, shin: float, back: Vector) -> Bent:
    """A leg whose knee is on the floor and whose shin lies behind it, `back`. Only
    the hip can bring the thigh to its length: `short` is how much too far off (or,
    below 0, too near) that is."""
    return Bent([hip, knee, knee + back.normalized() * shin], (knee - hip).length - thigh)


def bend(root: Vector, end: Vector, upper: float, fore: float, toward: Vector):
    """From `root` to `end`, its middle joint on the side of `toward`. If it can't
    get there it is stretched straight at it, as far as its bones go."""
    way = end - root
    far = way.length
    along = way.normalized() if far > 1e-6 else Vector((0, 0, -1))
    if far >= upper + fore:
        return Bent(
            [root, root + along * upper, root + along * (upper + fore)],
            far - upper - fore,
        )
    least = sqrt(upper**2 + fore**2 - 2 * upper * fore * cos((180 - SHARPEST) * 3.14159265 / 180))
    far = max(far, least)
    side = toward - along * toward.dot(along)
    side = side.normalized() if side.length > 1e-6 else along.orthogonal()
    turn = acos(max(-1, min(1, (upper**2 + far**2 - fore**2) / (2 * upper * far))))
    middle = root + (along * cos(turn) + side * sin(turn)) * upper
    return Bent([root, middle, root + along * far], 0.0)
