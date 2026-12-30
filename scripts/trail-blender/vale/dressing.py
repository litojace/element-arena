"""What grows and lies in the Vale besides the layout's own props: small woods
on the far slopes, bushes and stones between the scenes, flowers in the grass.
None of it comes near a stop or in front of a prop.
"""
import numpy as np

from kinds import LITTLE, THING
from kit import stand

from .props import KINDS

WOODS, PINES = 9, 120   # woods on the far slopes, and how many pines are tried
ROOM = {"pine": 30, "bush": 30, "rock": 26, "scree": 24, "flowers": 13}  # from its like
# Clumps: how many, on which rows (painting units), how wide they spread.
CLUMPS = ((30, (385, 538), 62), (26, (676, 768), 74))
# What a clump may hold: the kind, the fewest and the most of it, its size
# against the layout's own scale for that row.
HOLDS = (("bush", 0, 2, (0.7, 1.15)), ("rock", 0, 2, (0.45, 0.95)), ("scree", 0, 1, (0.8, 1.2)), ("flowers", 2, 8, (0.85, 1.2)))
# Room kept round a stop's own place, down to the road.
STOP_ROOM = 120


def dress(terrain, vale, layout):
    r = np.random.default_rng(77)
    boxes = [(p["x"] - p["w"] * p["k"] / 2 - 14, p["x"] + p["w"] * p["k"] / 2 + 14, p["y"] - p["h"] * p["k"], p["y"] + 12) for p in layout["placements"]]
    boxes += [yard.box() for yard in vale.yards]
    shapes, stood = {}, {kind: [] for kind in ROOM}

    def sow(kind, x, row, size):
        if not (20 < x < layout["width"] - 20 and 300 < row < layout["height"]):
            return
        k = layout["rows"][int(row)][0] * float(r.uniform(*size))
        if not free(x, row, kind, k, layout, boxes, stood[kind]):
            return
        at = place(terrain, vale, x, row)
        if at is None:
            return
        stood[kind].append((x, row))
        n = int(r.integers(1, 4))
        if (kind, n) not in shapes:
            shapes[kind, n] = KINDS[kind](40 + n)
        turn = 0.0 if kind == "flowers" else float(r.uniform(-3.14, 3.14))
        stand(shapes[kind, n], at, k, turn, LITTLE if kind in ("flowers", "scree") else THING)

    woods = [(r.uniform(0, layout["width"]), r.uniform(335, 415)) for _ in range(WOODS)]
    for _ in range(PINES):
        x, row = woods[r.integers(WOODS)]
        sow("pine", float(r.normal(x, 75)), float(r.normal(row, 14)), (0.55, 0.88))
    for many, rows, spread in CLUMPS:
        for _ in range(many):
            x, row = r.uniform(0, layout["width"]), r.uniform(*rows)
            for kind, least, most, size in HOLDS:
                for _ in range(r.integers(least, most + 1)):
                    sow(kind, float(r.normal(x, spread * 0.5)), float(r.normal(row, spread * 0.14)), size)


def free(x, row, kind, k, layout, boxes, stood):
    room = ROOM[kind]
    if any(abs(x - a) < room and abs(row - b) < room * 0.35 for a, b in stood):
        return False
    tall = 210 * k if kind == "pine" else 34 * k
    if any(a < x < b and row > top and row - tall < foot for a, b, top, foot in boxes):
        return False
    return not any(abs(x - sx) < STOP_ROOM and abs(row - sy) < 95 for sx, sy in layout["stops"])


def place(terrain, vale, x, row):
    """Where it stands, or None where nothing would grow or be seen."""
    try:
        at = terrain.foot(x, row)
    except ValueError:
        return None
    for mid, q in vale.rocks:  # not on the red rock or down its side
        if ((at[0] - mid) / q.a) ** 2 + ((at[1] - q.y) / q.b) ** 2 < 2.4:
            return None
    lx, ly, lr = vale.lair
    if (at[0] - lx) ** 2 + (at[1] - ly) ** 2 < (lr * 1.6) ** 2:
        return None
    if np.hypot(*(vale.track - at[:2]).T).min() < 0.35:
        return None
    off = abs(at[1] - terrain.road_y(at[0])) - terrain.road_half(at[0])
    return at if off > 0.12 else None
