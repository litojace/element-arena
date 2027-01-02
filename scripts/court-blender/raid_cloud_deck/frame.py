"""The bed itself: a headboard with a padded panel, rails down both sides, and
the foot it stands on, which goes down into the clouds."""
import math

import courtkit  # noqa: F401
import numpy as np

from built import Built, at
from . import palette as P
from . import plan


def crest(x):
    """How high the headboard's frame stands at x: a low wave up to its middle."""
    h = plan.HEAD
    t = abs(x - 800) / ((h["x1"] - h["x0"]) / 2)
    return h["side"] + (h["mid"] - h["side"]) * (0.5 + 0.5 * math.cos(math.pi * min(1, t * 1.25)))


def padded(s):
    """Velvet over soft filling, drawn in by rows of buttons."""
    h = plan.HEAD
    x0, x1, (low, _) = h["x0"] + 46, h["x1"] - 46, h["panel"]
    cols, rows, cell = 560, 44, 68
    grid, buttons = [], []
    for j in range(rows):
        row = []
        for x in np.linspace(x0, x1, cols):
            top = crest(x) - 20
            up = low + (top - low) * j / (rows - 1)
            a, b = (x - 800) / cell + up / 52, (x - 800) / cell - up / 52
            soft = min(abs(a - round(a)), abs(b - round(b))) * 2
            rim = min(1, (x - x0) / 12, (x1 - x) / 12, (up - low) / 9, (top - up) / 9)
            row.append(at(x, h["front"] + 1 + 9 * max(0, rim) ** 0.5 * (0.35 + 0.65 * max(0, soft) ** 0.5), up))
        grid.append(row)
    s.use(P.velvet()).sheet(grid)
    for m in range(-60, 61):
        for n in range(0, 8):
            # Where two seams cross.
            x, up = 800 + cell * m / 2, 26 * n
            if (m + n) % 2 == 0 and x0 + 16 < x < x1 - 16 and low + 12 < up < crest(x) - 32:
                buttons.append((x, up))
    s.use(P.brass())
    for x, up in buttons:
        s.ball(at(x, h["front"] + 5, up), 0.032, n=1)


def headboard():
    h = plan.HEAD
    s = Built("headboard")
    xs = np.linspace(h["x0"], h["x1"], 70)
    outline = [(h["x1"], -60), *((float(x), crest(x)) for x in xs[::-1]), (h["x0"], -60)]
    s.use(P.wood(True)).solid([(x, h["front"], up) for x, up in outline[::-1]][::-1], [(x, h["front"] - h["deep"], up) for x, up in outline])
    padded(s)
    s.use(P.wood())
    s.rod([(float(x), h["front"] - 8, crest(x) + 2) for x in xs], 11, 12)
    s.rod([(float(x), h["front"] + 2, crest(x) - 17) for x in np.linspace(h["x0"] + 40, h["x1"] - 40, 70)], 4, 8)
    s.done()
    p = plan.POST
    for i, x in enumerate((h["x0"], h["x1"])):
        s = Built(f"post-{i}")
        y, top, r = h["front"] - 6, h["side"] + 14, p["wide"] / 2
        s.use(P.wood()).round(x, y, [(r, -200), (r, 20), (r * 0.8, 26), (r * 0.72, top - 26), (r, top - 18), (r * 1.25, top - 8), (r * 1.25, top), (r * 0.6, top + 5)])
        s.use(P.brass()).ball(at(x, y, top + 5 + p["knob"] * 0.7), p["knob"] / 100, n=3)
        s.done()


def rails():
    r = plan.RAIL
    for i in (0, 1):
        s = Built(f"rail-{i}")
        x0, x1 = (1600 + r["out"] - 6, 1600 + r["out"] + r["wide"]) if i else (-r["out"] - r["wide"], -r["out"] + 6)
        s.use(P.wood()).block(x0, x1, -96, 906, -330, r["high"], 0.04)
        s.done()
    f = plan.FOOT
    s = Built("foot")
    s.use(P.wood(True)).block(-72, 1672, f["front"] - 40, f["front"], f["low"], f["top"], 0.02)
    s.use(P.wood()).block(-84, 1684, f["front"] - 44, f["front"] + 5, f["top"] - 20, f["top"] - 4, 0.03)
    s.done()
    for i, x in enumerate((-76, 1676)):
        s = Built(f"foot-post-{i}")
        s.use(P.wood()).round(x, 906, [(17, -400), (17, -24), (13, -16), (13, 2), (19, 8), (19, 15), (8, 19)])
        s.use(P.brass()).ball(at(x, 906, 28), 0.15, n=3)
        s.done()


def build():
    headboard()
    rails()
