"""The far wall: plaster fallen off its stones here and there, two windows and
the open door, the beams overhead."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
import world_noise as wn
from hearth_town import openings, stuff
from hearth_town.masonry import THICK, arch, opening, reveal, ring, rubble
from kinds import PAVING, THING
from kit import Shape, hue
from noise import mix, rgb, smooth, to_linear
from snow_peaks import material as own_colours
from standing import faces_of

from .views import AWAY, CEILING, MADE, UNIT, to, up

WINDOWS = (760, 2010)
SILL, GLASS = 450, 102                  # the row of a window's foot, half its width
DOOR, DOOR_HALF, DOOR_TOP = 2500, 118, 204
ENDS = (-420, 4020)                     # the wall runs past both sides
TEAL = "#4f7d78"


def small(length):
    return length / MADE


def holes():
    """Each opening: its middle, foot, half width and height, built small."""
    for unit in WINDOWS:
        yield small(to(unit)), small(up(SILL)), small(GLASS * UNIT), small(GLASS * 2.35 * UNIT)
    yield small(to(DOOR)), 0.0, small(DOOR_HALF * UNIT), small(up(DOOR_TOP))


def stones():
    s = Shape("kitchen-wall", 61)
    high = small(up(CEILING - 40))
    cuts = [opening(*h) for h in holes()]
    rubble(s, lambda z: (small(to(ENDS[0])), small(to(ENDS[1]))), 0.0, high, 0.092, 0.175, cuts)
    *lights, way = holes()
    unseen = Shape("glass", 1)           # these windows have no panes: we see out
    for u, z, half, tall in lights:
        openings.window(s, unseen, u, z + half * 1.2, half)
        reveal(s, u, z, half, tall, THICK + 0.10, stuff.dressed()[1])
    u, z, half, tall = way
    ring(s, u, z, half, tall, 0.075, 11, 0.055)
    reveal(s, u, z, half, tall, THICK + 0.10, stuff.dressed()[1])
    s.use(stuff.dressed()[0]).box((u, 0.02, 0.008), (2 * half + 0.05, 0.22, 0.03), 0.008)
    leaf(s, u + half, half, tall)
    kit.stand(s.mesh(), (0, AWAY, 0), MADE, index=THING)


def leaf(s, hinge, half, tall):
    """The door's one leaf, swung into the room."""
    s.move((hinge + 0.02, -0.03, 0), (0, 0, math.radians(68)))
    openings.planks(s, -half, 0.02, half, tall - 0.02, -0.02, stuff.wood(TEAL), 0.10)
    s.use(stuff.iron())
    for z in (0.20, 0.62):
        s.box((-half * 0.95, 0.0, tall * z), (half * 1.8, 0.055, 0.035), 0.005)
    s.move()


def bare(x, z):
    """Where the plaster has come off, 0 to 1."""
    wide = wn.at(x, z * 1.35, 1.5, 633, 3)
    torn = wn.at(x, z, 0.30, 634, 4)
    return smooth(0.555, 0.580, wide * 0.80 + torn * 0.20)


def plaster():
    """A skin over the stones that dips behind them where it is gone."""
    x, z = np.meshgrid(np.linspace(to(ENDS[0]), to(ENDS[1]), 2600), np.linspace(-0.01, up(CEILING - 40), 420))
    off = bare(x, z)
    lumps = wn.at(x, z, 0.7, 635, 3) - 0.5
    y = AWAY - 0.085 - 0.03 * lumps + 0.20 * off
    old = wn.at(x, z, 1.1, 636, 4)
    col = mix(rgb("#d8c8bc"), rgb("#b8a4a4"), smooth(0.36, 0.66, old))
    col = mix(col, rgb("#8c7480"), smooth(0.5, 0.0, z) * 0.45)             # damp and scuffed low down
    col = mix(col, rgb("#6f5a66"), np.exp(-((off - 0.12) / 0.14) ** 2) * 0.55)  # its broken edge
    keep = np.ones(x.shape, bool)
    for u, foot, half, tall in holes():
        u, foot, half, tall = (q * MADE for q in (u, foot, half + 0.03, tall + 0.03))
        spring = foot + tall - half
        side = np.where(z < spring, half, np.sqrt(np.maximum(0, half ** 2 - (z - spring) ** 2)))
        keep &= ~((z > foot - 0.02) & (z < foot + tall) & (np.abs(x - u) < side))
    faces = faces_of(x.shape)
    faces = faces[keep.reshape(-1)[faces].all(1)]
    me = kit.raw_mesh("kitchen-plaster", np.stack([x, y, z], -1).reshape(-1, 3), faces, own_colours(), to_linear(np.clip(col, 0, 1)).reshape(-1, 3))
    kit.stand(me, (0, 0, 0), index=PAVING)


def beams():
    """A plate along the wall's head and the joists that rest on it and run
    out over us; a skirting board at its foot."""
    s = Shape("kitchen-beams", 9)
    top = up(CEILING)
    s.use(stuff.wood("#8a5c3e")).box((to(1800), AWAY - 0.12, top + 0.12), (to(ENDS[1]) - to(ENDS[0]), 0.26, 0.24), 0.02)
    for i in range(11):
        s.use(stuff.wood(("#7d5236", "#8f6244")[i % 2])).box((to(170 + 408 * i - 408), AWAY - 1.6, top + 0.10), (0.27, 3.4, 0.27), 0.03)
    s.use(stuff.wood("#6b4634"))
    for a, b in ((to(ENDS[0]), to(DOOR - DOOR_HALF) - 0.16), (to(DOOR + DOOR_HALF) + 0.16, to(ENDS[1]))):
        s.box(((a + b) / 2, AWAY - 0.13, 0.055), (b - a, 0.05, 0.11), 0.010)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def boards():
    """The floor's boards, that run in from us to the wall."""
    s = Shape("kitchen-floor", 12)
    tones = [stuff.wood(c) for c in ("#8a6a50", "#97755a", "#7c5f4a", "#8f6f56")]
    wide, y0, y1 = 0.30, 3.6, AWAY + 0.05
    n = round(20 / wide)
    for i in range(n):
        x, y = -10 + wide * (i + 0.5), y0 - s.rnd.uniform(0, 3)
        while y < y1:
            end = min(y1, y + s.rnd.uniform(2.6, 4.4))
            if end > y0:
                a = max(y, y0)
                s.use(s.rnd.choice(tones)).box((x, (a + end) / 2, -0.03 + s.rnd.uniform(-0.002, 0.002)), (wide - 0.010, end - a - 0.008, 0.06), 0.007)
                s.use(stuff.iron())
                for at in (a + 0.06, end - 0.06):
                    for side in (-1, 1):
                        s.ball((x + side * wide * 0.3, at, 0.0), 0.010, (1, 1, 0.35), 1)
            y = end
    s.use(hue("#241820", worn=0, vary=0)).box((0, AWAY / 2, -0.09), (21, AWAY, 0.02), 0.001)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def stand():
    stones()
    plaster()
    beams()
    boards()
