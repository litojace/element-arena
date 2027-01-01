"""The dojo's cover, each piece told by its footprint: a long one is a folding
screen, a deep one a planter, a square one a stone lantern. No two alike. Each
fills its solid footprint and is drawn above none of it (cut.py checks)."""
import courtkit  # noqa: F401

from .lanterns import lantern
from .planters import planter
from .screens import screen


def maker(w, h):
    return screen if w > 1.5 * h else planter if h > 1.5 * w else lantern


def cover(layout):
    out, seen = [], {}
    for i, o in enumerate(layout["cover"]):
        foot = o["x"], o["y"], o["w"], o["h"]
        make = maker(foot[2], foot[3])
        n = seen[make] = seen.get(make, -1) + 1
        out += make(f"cover-{i}", foot, n)
    return out
