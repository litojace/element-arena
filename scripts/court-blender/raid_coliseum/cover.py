"""The five pillars. Each fills its solid footprint: its lowest step runs along
the front edge from side to side, and its top ends at the back one, so it
hides nobody behind it (cut.py checks). Each is a shape of its own, told from
the others by its outline alone."""
from dataclasses import replace

import courtkit  # noqa: F401
from rock import block

from . import palette as P
from .masonry import DRESSED, SQUASH, beds, course, crystals, drum, frieze, joined, square, stud, vines

STEP = replace(DRESSED, lumps=0.014, chips=0.009, round=0.024, dust=0.05, lip=0.5, split=0.5)
TORN = replace(DRESSED, slope=0.30, lumps=0.012, broken=0.02, lip=0.9)
ROUND = replace(DRESSED, lumps=0.0, cracks=0.02, broken=0.02)


def steps(name, f, tops, draw=6, deep=0, seed=1):
    """The old gray steps a pillar stands on: how high each is, `draw` px
    narrower than the one below."""
    out, low = [], 0
    for k, top in enumerate(tops):
        wide = f.w - 1 - 2 * draw * k
        out += course(f"{name}-step{k}", f.cx, f.front - draw * k * SQUASH, wide, (deep or f.w - 1) - 2 * draw * k, low, top, P.OLD, ((5, 4), (4, 5))[k % 2], seed=seed + 7 * k, cut=STEP)
        low = top
    return out


def king(name, f, seed):
    """In the middle: tall and whole, its gold stud on it, the frieze under its cap."""
    n, front = name, f.front - 14 * SQUASH
    out = steps(n, f, (9, 16), 7, seed=seed)
    out += course(n + "-a", f.cx, front, 68, 66, 16, 32, shares=(4, 5), seed=seed + 20)
    out += course(n + "-b", f.cx, front - 0.6, 66, 64, 32, 48, seed=seed + 30)
    out += course(n + "-c", f.cx, front - 1.0, 65, 62, 48, 59, seed=seed + 40)
    out += course(n + "-cap", f.cx, front + 2.4, 76, 66, 59, 67, seed=seed + 50)
    out.append(frieze(n + "-frieze", f.cx - 30, f.cx + 30, front - 1.0, 53.5, 9.5))
    out.append(stud(n + "-stud", f.cx, front, 32, 0.115))
    return out


def leaning(name, f, seed):
    """Courses the ram has knocked out of line, one on the other."""
    out, low = steps(name, f, (10,), seed=seed), 10
    for k, (top, wide, off, turn) in enumerate(((26, 72, -3, 0.05), (42, 68, 5, -0.13), (56, 67, -1, 0.10), (70, 62, 7, -0.20))):
        out += course(f"{name}-{k}", f.cx + off, f.front - 9 - abs(turn) * 26, wide, 60, low - 0.4, top, shares=((1,), (5, 4), (1,), (1,))[k], turn=turn, seed=seed + 10 * k)
        low = top
    y = f.front - 9.5
    out.append(vines(name + "-vines", [[(f.cx - 24, y - 6, 71), (f.cx - 27, y + 1, 60), (f.cx - 25, y + 1.6, 44), (f.cx - 30, y + 1.6, 31)], [(f.cx - 12, y - 5, 71), (f.cx - 13, y + 0.5, 58), (f.cx - 10, y + 1, 49)]], seed))
    return out


def broken(name, f, seed):
    """Snapped off slantwise: what is missing sits on Cragmuff's head."""
    out = steps(name, f, (10, 18), 6, seed=seed)
    front = f.front - 7.5
    out += course(name + "-a", f.cx, front, 70, 70, 18, 34, shares=(5, 4), seed=seed + 20)
    # Shards of the shaft, the far ones taller, each torn at a slant of its own.
    for k, (x, y, w, d, top) in enumerate(((-24, 0, 22, 30, 47), (0, 0, 27, 32, 45), (25, 0, 20, 30, 54), (-21, 33, 27, 34, 67), (6, 34, 26, 33, 61), (27, 33, 16, 33, 71))):
        out.append(block(f"{name}-shard{k}", square(f.cx + x, front - 0.8 - y * SQUASH, w, d, 0, 1.2), top, P.LIME, beds(P.LIME), TORN, foot=33, seed=seed + 40 + k))
    out.append(stud(name + "-stud", f.cx - 14, front, 26, 0.075))
    return out


def drums(name, f, seed):
    """A fluted column cut short, its fallen drum leaning on the step beside it."""
    out = steps(name, f, (10,), seed=seed)
    for k, (low, top, wide, off) in enumerate(((10, 17, 70, -7), (17, 38, 57, -8), (38, 60, 55, -6))):
        flutes = 0 if k == 0 else 18
        out.append(block(f"{name}-drum{k}", drum(f.cx + off, f.front - 8 - (70 - wide) / 2 * SQUASH, wide, flutes, 0.09), top, P.LIME, beds(P.LIME), ROUND, foot=low, seed=seed + 20 + k))
    out.append(block(f"{name}-cap", square(f.cx - 6, f.front - 9, 66, 68, 0.06), 71, P.LIME, beds(P.LIME), DRESSED, foot=60, seed=seed + 31))
    out.append(block(f"{name}-fallen", drum(f.cx + 27, f.front - 2, 31, 12, 0.10), 27, P.LIME, beds(P.LIME), replace(ROUND, slope=0.10), foot=9, seed=seed + 33))
    return out


def shrine(name, f, seed):
    """Only the foot of it is left, wide and low, and amber has grown through it."""
    out = steps(name, f, (12, 24), 7, deep=118, seed=seed)
    front = f.front - 9
    out += course(name + "-a", f.cx - 16, front - 3, 40, 92, 24, 52, shares=(1,), seed=seed + 20)
    out += course(name + "-b", f.cx + 21, front - 24, 32, 70, 24, 40, shares=(1,), seed=seed + 25)
    out.append(crystals(name + "-amber", ((f.cx + 14, front - 9, 23, 34, 0.12), (f.cx + 26, front - 7, 23, 25, 0.42), (f.cx + 5, front - 5, 23, 19, -0.35), (f.cx + 19, front - 3, 23, 15, 0.1), (f.cx - 22, front - 40, 51, 20, -0.2), (f.cx - 13, front - 37, 51, 14, 0.3))))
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
