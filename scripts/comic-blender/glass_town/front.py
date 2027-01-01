"""A glass house's front seen close: panes with their curtains, clear lights
over them with a small gilt sun in each, a low marble wall, the pavement.
Laid out in the comic's own picture units (scenery/paint/promenade-doorstep.ts)
by `at(unit, row)`; `k` is one of them in Blender's, `y` the wall."""
import math

import trailkit  # noqa: F401
import kit
from kinds import LITTLE, THING
from kit import Shape, hue
from promenade.props import gilt, sunburst

from . import houses
from .stone import polished, veined

PANE, FIRST, BAR = 214, 34, 13
HEAD, SILL, FOOT, TOP = 150, 566, 747, -40
OVER = (26, 124)                    # the lights over the panes


def pane(i):
    return i * PANE + FIRST + BAR, (i + 1) * PANE + FIRST - BAR


def front(at, k, y, cloth, open_=(), clear=lambda unit: False):
    """`open_` are the panes whose curtain is gone; `clear` says where the
    door's arch hides a sun."""
    s = Shape("front", 4)
    white = houses.frame()
    x = lambda u: at(u, 0)[0]
    z = lambda row: at(0, row)[1]
    box = lambda u0, u1, r0, r1, deep, out, c=0.006: s.box(((x(u0) + x(u1)) / 2, y - out + deep / 2, (z(r0) + z(r1)) / 2), (x(u1) - x(u0), deep, z(r0) - z(r1)), c)
    drape = hue(cloth, second=cloth, mottle=0.05, bump=0.08, glow=0.05, worn=0, vary=0)
    for i in range(-1, 17):
        u0, u1 = pane(i)
        if i not in open_:
            s.use(drape)
            houses.folds(s, (x(u0) - 0.02, y + 0.10), (x(u1) + 0.02, y + 0.10), z(SILL) - 0.02, z(HEAD) + 0.02, 0.082, 0.026)
        s.use(hue("#a6dce4", second="#e4f8f8", rough=0.12, mottle=0.08, bump=0.0, glow=0.22, worn=0, vary=0))
        s.sheet([[(x(u), y + 0.05, z(r)) for u in (u0 - 6, u1 + 6)] for r in (OVER[1], OVER[0])], smooth=False)
        if not clear((u0 + u1) / 2):
            sunburst(s, (x(u0) + x(u1)) / 2, y + 0.02, z(OVER[1]), 46 * k)
        s.use(white)
        box(u1, u1 + 2 * BAR, TOP + 10, SILL, 0.10, 0.03)
    box(-300, 3900, TOP - 20, OVER[0], 0.12, 0.04)
    box(-300, 3900, OVER[1], HEAD, 0.12, 0.04)
    s.use(gilt())
    box(-300, 3900, 132, 140, 0.10, 0.055, 0.003)
    for i in range(-1, 13):
        s.use(polished(i % 3))
        box(i * 300 + 2, (i + 1) * 300 - 2, SILL + 20, FOOT + 4, 0.20, 0.06, 0.008)
    s.use(polished(2))
    box(-300, 3900, SILL, SILL + 20, 0.24, 0.10, 0.010)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def shine(at, y, panes=range(-1, 17)):
    """Light slanting across each pane, on the glass in front of the cloth."""
    from .vault import sheen
    from kinds import GLASS
    s = Shape("shine", 1).use(sheen("#ffffff", 1.0, 0.16))
    for i in panes:
        (u0, u1) = pane(i)
        for a, b in ((0.42, 0.22), (0.76, 0.09)):
            s.add([(*[at(u0 + (u1 - u0) * v, r)[0]], y + 0.03, at(0, r)[1]) for v, r in ((a - 0.36, SILL), (a + b - 0.36, SILL), (a + b, HEAD), (a, HEAD))], [(0, 1, 2, 3)])
    o = kit.stand(s.mesh(), (0, 0, 0), index=GLASS)
    o.visible_shadow = o.visible_diffuse = o.visible_glossy = False


def pavement(y, seam=420):
    """The strip of marble along it, gold between its slabs."""
    s = Shape("pavement", 6)
    s.use(veined("#cfa04c", "#e8c678", much=0.0)).sheet([[(-9, -1, -0.002), (9, -1, -0.002)], [(-9, y + 0.1, -0.002), (9, y + 0.1, -0.002)]], smooth=False)
    wide = 1.12
    for i in range(-7, 7):
        s.use(veined(("#efe3cd", "#eadcc2", "#f3e9d6")[i % 3], "#fbf3e4", much=0.42))
        for a, b in ((-1, y - 1.3), (y - 1.285, y + 0.1)):
            s.sheet([[(i * wide + 0.006, a, 0), ((i + 1) * wide - 0.006, a, 0)], [(i * wide + 0.006, b, 0), ((i + 1) * wide - 0.006, b, 0)]], smooth=False)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
