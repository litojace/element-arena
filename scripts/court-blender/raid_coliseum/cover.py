"""The five pillars. Each fills its solid footprint: its lowest step runs along
the front edge from side to side, and its top ends at the back one, so it
hides nobody behind it (cut.py checks). Each is a shape of its own, told from
the others by its outline alone."""
from dataclasses import replace
from functools import partial

import courtkit  # noqa: F401
from rock import block

from . import palette as P
from .masonry import DRESSED, SQUASH, beds, course, crystals, drum, frieze, joined, square, stud, vines

STEP = replace(DRESSED, lumps=0.014, chips=0.009, round=0.024, dust=0.05, lip=0.5, split=0.5)
TORN = replace(DRESSED, slope=0.30, lumps=0.012, broken=0.02, lip=0.9)
ROUND = replace(DRESSED, lumps=0.0, cracks=0.02, broken=0.02)

# A course of a pillar's own pale stone.
pale = partial(course, stone=P.PALE)


def steps(name, f, tops, draw=6, deep=0, seed=1):
    """The old gray steps a pillar stands on: how high each is, `draw` px
    narrower than the one below."""
    out, low = [], 0
    for k, top in enumerate(tops):
        wide = f.w - 1 - 2 * draw * k
        out += course(f"{name}-step{k}", f.cx, f.front - draw * k * SQUASH, wide, (deep or f.w - 1) - 2 * draw * k, low, top, P.OLD, ((5, 4), (4, 5))[k % 2], seed=seed + 7 * k, cut=STEP)
        low = top
    return out


def lit(name, f, x, y, up, size):
    """The amber the fight lights up and lets glint: `x`, `y` from the
    footprint's top left corner to its foot are the game's own (CRYSTAL in
    raid-grumble-pillars.ts), so its halo falls on the stone's amber. `up`:
    how high the stone is there."""
    x, y = f.cx - f.w / 2 + x, f.front + 1 - f.h + y + up
    return crystals(name + "-amber", ((x, y, up - 1, size, 0.04), (x + size * 0.34, y + 0.5, up - 1, size * 0.72, 0.42), (x - size * 0.32, y + 0.8, up - 1, size * 0.62, -0.40), (x + size * 0.1, y + 2.0, up - 1, size * 0.42, 0.15)))


def king(name, f, seed):
    """In the middle: tall and whole, its gold stud on it, the frieze under its cap."""
    n, front = name, f.front - 14 * SQUASH
    out = steps(n, f, (8, 13), 7, seed=seed)
    out += pale(n + "-a", f.cx, front, 84, 70, 13, 32, shares=(4, 5), seed=seed + 20)
    out += pale(n + "-b", f.cx, front - 0.6, 82, 68, 32, 48, seed=seed + 30)
    out += pale(n + "-c", f.cx, front - 1.0, 80, 66, 48, 59, seed=seed + 40)
    out += pale(n + "-cap", f.cx, front + 2.4, 92, 72, 59, 66, seed=seed + 50)
    out.append(frieze(n + "-frieze", f.cx - 37, f.cx + 37, front - 1.0, 53.5, 9.5))
    out.append(stud(n + "-stud", f.cx, front, 22.5, 0.115))
    return out


def leaning(name, f, seed):
    """Courses the ram has knocked out of line, one on the other."""
    out, low = steps(name, f, (10,), seed=seed), 10
    for k, (top, wide, off, turn) in enumerate(((26, 82, -1, 0.04), (42, 78, 3, -0.09), (56, 78, -1, 0.07), (70, 74, 4, -0.14))):
        out += pale(f"{name}-{k}", f.cx + off, f.front - 9 - abs(turn) * 26, wide, 60, low - 0.4, top, shares=((1,), (5, 4), (1,), (1,))[k], turn=turn, seed=seed + 10 * k)
        low = top
    y = f.front - 9.5
    out.append(vines(name + "-vines", [[(f.cx - 28, y - 6, 71), (f.cx - 32, y + 1, 60), (f.cx - 30, y + 1.6, 44), (f.cx - 35, y + 1.6, 31)], [(f.cx - 12, y - 5, 71), (f.cx - 13, y + 0.5, 58), (f.cx - 10, y + 1, 49)]], seed))
    out.append(lit(name, f, 64.8, 45, 70, 17))
    return out


def broken(name, f, seed):
    """Snapped off slantwise: what is missing sits on Cragmuff's head."""
    out = steps(name, f, (10, 18), 6, seed=seed)
    front = f.front - 7.5
    out += pale(name + "-a", f.cx, front, 77, 72, 18, 34, shares=(5, 4), seed=seed + 20)
    # Shards of the shaft, the far ones taller, each torn at a slant of its own.
    for k, (x, y, w, d, top) in enumerate(((-26, 0, 26, 30, 47), (1, 0, 28, 32, 45), (28, 0, 22, 30, 54), (-24, 33, 30, 34, 67), (6, 34, 30, 33, 61), (30, 33, 18, 33, 70))):
        out.append(block(f"{name}-shard{k}", square(f.cx + x, front - 0.8 - y * SQUASH, w, d, 0, 1.2), top, P.PALE, beds(P.PALE), TORN, foot=33, seed=seed + 40 + k))
    out.append(stud(name + "-stud", f.cx - 14, front, 26, 0.075))
    out.append(lit(name, f, 27, 54, 46, 17))
    return out


def drums(name, f, seed):
    """A fluted column cut short, its fallen drum leaning on the step beside it."""
    out = steps(name, f, (10,), seed=seed)
    for k, (low, top, wide, off) in enumerate(((10, 17, 76, -5), (17, 38, 65, -6), (38, 60, 63, -5))):
        flutes = 0 if k == 0 else 18
        out.append(block(f"{name}-drum{k}", drum(f.cx + off, f.front - 8 - (76 - wide) / 2 * SQUASH, wide, flutes, 0.09), top, P.PALE, beds(P.PALE), ROUND, foot=low, seed=seed + 20 + k))
    out.append(block(f"{name}-cap", square(f.cx - 3, f.front - 9, 78, 70, 0.05), 71, P.PALE, beds(P.PALE), DRESSED, foot=60, seed=seed + 31))
    out.append(block(f"{name}-fallen", drum(f.cx + 28, f.front - 2, 30, 12, 0.10), 27, P.PALE, beds(P.PALE), replace(ROUND, slope=0.10), foot=9, seed=seed + 33))
    out.append(lit(name, f, 24.3, 44.6, 71, 16))
    return out


def shrine(name, f, seed):
    """Only the foot of it is left, wide and low, and amber has grown through it."""
    out = steps(name, f, (12, 24), 7, deep=118, seed=seed)
    front = f.front - 9
    out += pale(name + "-a", f.cx - 18, front - 3, 42, 92, 24, 52, shares=(1,), seed=seed + 20)
    out += pale(name + "-b", f.cx + 21, front - 24, 36, 70, 24, 40, shares=(1,), seed=seed + 25)
    out.append(crystals(name + "-front", ((f.cx + 14, front - 9, 23, 34, 0.12), (f.cx + 26, front - 7, 23, 25, 0.42), (f.cx + 5, front - 5, 23, 19, -0.35), (f.cx + 19, front - 3, 23, 15, 0.1))))
    out.append(lit(name, f, 63, 50.4, 40, 15))
    y = front - 2.6
    out.append(vines(name + "-vines", [[(f.cx - 28, y - 9, 52), (f.cx - 30, y + 0.5, 47), (f.cx - 27, y + 1, 29)], [(f.cx - 18, y - 6, 52), (f.cx - 18, y + 0.5, 46), (f.cx - 20, y + 1, 38)], [(f.cx - 8, y - 5, 52), (f.cx - 7, y + 0.5, 44)]], seed))
    return out


class Foot:
    """A solid footprint (px): its middle, its sides, its front edge."""

    def __init__(self, o):
        self.w, self.h = o["w"], o["h"]
        self.cx, self.front = o["x"] + o["w"] / 2, o["y"] + o["h"] - 1


# In the layout's order: left behind, right in front, left in front, right behind, the middle.
SHAPES = leaning, broken, drums, shrine, king


def cover(layout):
    return [joined(make(f"cover-{i}", Foot(o), 31 + 100 * i)) for i, (make, o) in enumerate(zip(SHAPES, layout["cover"], strict=True))]
