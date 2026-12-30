"""What figures touch: the box, the bench, the bag, a spoon. Sizes are the film's
own (props/box.ts, furniture.ts, post-bundle.ts, chestnuts.ts); how deep each
goes back is worked out from how much of its top the drawing shows."""

from dataclasses import dataclass
from math import cos, radians, sin

import numpy as np
from mathutils import Euler, Matrix, Vector

from shapes import Part, block, drum, ellipsoid, tube

WOOD, LID, STUMP = (0.70, 0.48, 0.27), (0.82, 0.6, 0.36), (0.45, 0.3, 0.18)
PAPER, NUT = (0.99, 0.9, 0.66), (0.42, 0.2, 0.09)
FLOOR, TABLE, SPOON = (0.6, 0.58, 0.56), (0.72, 0.7, 0.78), (0.88, 0.72, 0.5)
CAKE = (0.98, 0.8, 0.84)
#: How many of the film's drawing units a rig unit is, in things given in a room.
DRAWN = 2


@dataclass
class Face:
    """A side of a thing: a spot on it, which way it looks, and its two ways."""

    at: Vector
    out: Vector
    across: Vector
    along: Vector
    unit: float = 1

    def spot(self, across: float, along: float) -> Vector:
        return self.at + (self.across * across + self.along * along) * self.unit

    def touched(self, at, thick: float) -> Vector:
        """The middle of what is `thick` round and touches it there."""
        return self.spot(*at) + self.out * thick


@dataclass
class Round(Face):
    """The side of a round thing: spots on it are degrees round from its front to
    the viewer's right, and up."""

    wide: float = 0

    def touched(self, at, thick: float) -> Vector:
        way = self.out * cos(radians(at[0])) + self.across * sin(radians(at[0]))
        up = self.along * at[1] * self.unit
        return self.at + up + way * (self.wide * self.unit + thick)

    def round_it(self, at, thick: float, degrees: float, steps: int = 6) -> list[Vector]:
        """The middle line of what is `thick` round and lies on it from there on,
        so many degrees round."""
        along = (at[0] + degrees * k / steps for k in range(steps + 1))
        return [self.touched((turned, at[1]), thick) for turned in along]


X, Y, Z = Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))
STILL = Matrix.Identity(3)


def _faces(name, low, high):
    """A block's sides. Across is from its middle, or behind its front; along is
    behind its front, or up."""
    middle = (low.x + high.x) / 2
    return {
        f"{name}.top": Face(Vector((middle, low.y, high.z)), Z, X, Y),
        f"{name}.bottom": Face(Vector((middle, low.y, low.z)), -Z, X, Y),
        f"{name}.front": Face(Vector((middle, low.y, low.z)), -Y, X, Z),
        f"{name}.back": Face(Vector((middle, high.y, low.z)), Y, X, Z),
        f"{name}.right": Face(Vector((high.x, low.y, low.z)), X, Y, Z),
        f"{name}.left": Face(Vector((low.x, low.y, low.z)), -X, Y, Z),
    }


def _placed(parts, faces, view, it):
    """From about its foot's middle front in drawing units to where `it` is:
    drawn there, or in a room, turned about that foot by `tilt` (degrees clockwise
    seen from the front, back, and round)."""
    if "room" in it:
        at, unit, counts = view.room(it["room"]), view.true / DRAWN, view.true
    else:
        at, unit, counts = view.spot(it), view.unit_at(it["depth"]), 1
    clockwise, back, around = (radians(v) for v in it.get("tilt", (0, 0, 0)))
    turned = Euler((-back, clockwise, around)).to_matrix()
    for part in parts:
        part.points = part.points * unit @ np.array(turned).T + np.array(at)
    for face in faces.values():
        face.at = at + turned @ face.at * unit
        face.out, face.across, face.along = (
            turned @ way for way in (face.out, face.across, face.along)
        )
        face.unit = counts
    return parts, faces


def _block(name, color, low, high):
    low, high = Vector(low), Vector(high)
    return [Part(name, "thing", color, *block(low, high))], _faces(name, low, high)


def stump(view, _):
    x = view.world((600, 564), 0).x
    # (Spots on its top are counted from its middle.)
    top = {"stump.top": Face(Vector((x, 0, 0)), Z, X, Y)}
    return [Part("stump", "thing", STUMP, *drum((x, 0), 112, -48, 0))], top


def floor(view, it):
    x = view.world(it["film"], 0).x
    return _block("floor", FLOOR, (x - 160, -90, -4), (x + 160, 130, 0))


def box(view, it):
    """In the box's own units, two to a rig unit: `lid` is how high the lid is,
    `over` how far it stands out before and behind."""
    if "deep" in it:
        raise ValueError(f"A box is always as deep as the film's: leave out `deep`, {it['deep']}")
    half, tall, deep = 50, 58, 90
    lid, over = it.get("lid", 12), it.get("over", 0.5)
    parts, faces = _block("box", WOOD, (-half, 0, 0), (half, deep, tall))
    low, high = (-half - 3, -over, tall), (half + 3, deep + over, tall + lid)
    more, sides = _block("lid", LID, low, high)
    return _placed(parts + more, faces | sides, view, it)


def letters(view, it):
    return _placed(*_block("letters", PAPER, (-33, 0, 0), (33, 50, it.get("tall", 14))), view, it)


def _sized(name, color):
    """A plain block that a pose sizes: `size` across, back and up, in rig units."""

    def made(view, it):
        across, back, up = (v * DRAWN for v in it["size"])
        called = it.get("name", name)
        return _placed(
            *_block(called, color, (-across / 2, 0, 0), (across / 2, back, up)), view, it
        )

    return made


def tank(view, it):
    """Round and standing: `wide` is half as wide as it is, `up` how high."""
    wide, up = it["wide"] * DRAWN, it["up"] * DRAWN
    parts = [Part("tank", "thing", STUMP, *drum((0, 0), wide, 0, up))]
    foot, top = Vector((0, 0, 0)), Vector((0, 0, up))
    sides = {"tank": Round(foot, -Y, X, Z, wide=it["wide"]), "tank.top": Face(top, Z, X, Y)}
    return _placed(parts, sides, view, it)


def rod(view, it):
    """Round and level, from the viewer's left to right, its middle at the spot:
    `thick` through and `long`. Spots on it are degrees round from its front over
    its top, and along it to the right, in rig units."""
    half, long = it["thick"] / 2, it["long"]
    line = [Vector((x, 0, 0)) for x in (-long / 2, long / 2)]
    parts = [Part("rod", "thing", WOOD, *tube(line, half))]
    counts = view.true / view.unit_at(it["depth"])
    side = Round(Vector((0, 0, 0)), -Y, Z, X, wide=half / counts)
    parts, sides = _placed(parts, {"rod": side}, view, it)
    side.unit = view.true
    return parts, sides


def ground(view, it):
    """The floor of a room, its top at `room`. It is thick: through a thin one a
    tail comes out below, and is never found deep in it."""
    across, back = it["size"]
    x, y, top = it["room"]
    thick = 40
    under = {"room": [x, y, top - thick], "size": [across, back, thick]}
    return _sized("floor", FLOOR)(view, under)


def bag(body, it):
    """Held: its middle from the neck, on that body; `deep` is half its
    thickness from belly to front, if it is pressed flatter than round."""
    unit, turned = body.unit, body.turned
    wide, high = 9.7, 13.3
    deep = it.get("deep", wide)
    middle = body.at(it["held"])
    points, faces = drum((0, 0), wide, -high / 2, high / 2)
    points = points * (1, deep / wide, 1)
    placed = points * unit @ np.array(turned).T + np.array(middle)
    parts = [Part("bag", "thing", PAPER, placed, faces)]
    for n, (x, y) in enumerate([(-4.5, -2), (4.5, -1), (0, 3.5)]):
        nut = middle + turned @ Vector((x, y * deep / wide, high / 2 + 1.5)) * unit
        parts.append(Part(f"nut{n}", "thing", NUT, *ellipsoid(nut, np.full(3, 4.2 * unit), STILL)))
    return parts, middle, (wide, deep)


def chestnut(paw, fore, unit, it):
    """In a paw, on the far side of it from its elbow; `held` turns that way."""
    out = Vector(it["held"]).normalized() if "held" in it else fore
    middle = paw + out * (3 + 3.4) * unit
    return [Part("chestnut", "thing", NUT, *ellipsoid(middle, np.full(3, 4.2 * unit), STILL))]


def spoon(paw, _, unit, it):
    """In a paw by its handle, pointing `held`: 45 long with its bowl."""
    way = Vector(it["held"]).normalized()
    handle = tube([paw - way * 7 * unit, paw + way * 28 * unit], 1.3 * unit)
    across = way.orthogonal().normalized()
    turned = Matrix((across, way.cross(across), way)).transposed()
    bowl = ellipsoid(paw + way * 32 * unit, np.array((5.5, 2.5, 7)) * unit, turned)
    return [Part("spoon", "thing", SPOON, *handle), Part("bowl", "thing", SPOON, *bowl)]


STANDING = {
    "stump": stump,
    "floor": floor,
    "box": box,
    "letters": letters,
    "ground": ground,
    "bench": _sized("bench", TABLE),
    "step": _sized("step", STUMP),
    "cake": _sized("cake", CAKE),
    "tank": tank,
    "rod": rod,
}
IN_PAW = {"chestnut": chestnut, "spoon": spoon}
