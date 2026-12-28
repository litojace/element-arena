"""What figures touch: the box, the stump, the letters, the bag. Sizes are the
film's own (props/box.ts, furniture.ts, post-bundle.ts, chestnuts.ts); how deep
each goes back is worked out from how much of its top the drawing shows."""

from dataclasses import dataclass

import numpy as np
from mathutils import Matrix, Vector

from shapes import Part, block, drum, ellipsoid

WOOD, LID, STUMP = (0.70, 0.48, 0.27), (0.82, 0.6, 0.36), (0.45, 0.3, 0.18)
PAPER, NUT = (0.99, 0.9, 0.66), (0.42, 0.2, 0.09)
FLOOR = (0.6, 0.58, 0.56)


@dataclass
class Face:
    """A side of a thing: a spot on it, which way it looks, and its two ways."""

    at: Vector
    out: Vector
    across: Vector
    along: Vector

    def spot(self, across: float, along: float) -> Vector:
        return self.at + self.across * across + self.along * along


X, Y, Z = Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))


def _faces(name, low, high):
    middle = (low.x + high.x) / 2
    return {
        f"{name}.top": Face(Vector((middle, low.y, high.z)), Z, X, Y),
        f"{name}.front": Face(Vector((middle, low.y, low.z)), -Y, X, Z),
        f"{name}.right": Face(Vector((high.x, low.y, low.z)), X, Y, Z),
        f"{name}.left": Face(Vector((low.x, low.y, low.z)), -X, Y, Z),
    }


def _case(name, foot, unit, half, tall, deep, lid=None):
    """A box by the middle of its front's foot."""
    low = foot + Vector((-half, 0, 0)) * unit
    high = foot + Vector((half, deep, tall)) * unit
    parts = [Part(name, "thing", WOOD if lid else PAPER, *block(low, high))]
    faces = _faces(name, low, high)
    if lid:
        rim = 3 * unit
        a = Vector((low.x - rim, low.y - 0.5, high.z))
        b = Vector((high.x + rim, high.y, high.z + lid * unit))
        parts.append(Part("lid", "thing", LID, *block(a, b)))
        faces |= _faces("lid", a, b)
    return parts, faces


def stump(view, _):
    x = view.world((600, 564), 0).x
    # (Spots on its top are counted from its middle.)
    top = {"stump.top": Face(Vector((x, 0, 0)), Z, X, Y)}
    return [Part("stump", "thing", STUMP, *drum((x, 0), 112, -48, 0))], top


def floor(view, it):
    x = view.world(it["film"], 0).x
    made = block((x - 160, -90, -4), (x + 160, 130, 0))
    faces = _faces("floor", Vector((x - 160, -90, -4)), Vector((x + 160, 130, 0)))
    return [Part("floor", "thing", FLOOR, *made)], faces


def _standing(view, it):
    foot = view.world(it["film"], it["depth"])
    return foot, view.unit_at(it["depth"])


def box(view, it):
    return _case("box", *_standing(view, it), half=50, tall=58, deep=90, lid=12)


def letters(view, it):
    return _case("letters", *_standing(view, it), half=33, tall=it.get("tall", 14), deep=50)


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
        made = ellipsoid(nut, np.full(3, 4.2 * unit), Matrix.Identity(3))
        parts.append(Part(f"nut{n}", "thing", NUT, *made))
    return parts, middle, (wide, deep)


STANDING = {"stump": stump, "floor": floor, "box": box, "letters": letters}
