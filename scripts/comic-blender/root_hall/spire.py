"""The Spire's blunt foot, come down through the roof: eight sides of blue
slate and a gold band, with one root wound twice round it down to the floor.
The trail map's (trail-blender/roots/hall.py), the size it is here."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from kit import Shape, hue
from roots import palette as P
from roots_deep.cave import ceiling
from roots_deep.matter import overhead
from roots_deep.views import ROOF, lying
from roots_deep.wood import grown

X, Y, END = 0.0, 11.0, 0.74          # its middle, and how high its end hangs
BAND = (1.50, 1.68)                  # the gold band
HOLE = 1.50                          # how far round it the roof has broken
half = lambda z: 0.28 + 0.60 * max(0.0, (z - END) / 1.25) ** 0.92


def clear_of(x, y, z, room=0.35):
    """Stops a build whose lamp is under the stone or in it: its shadow would
    take the whole floor."""
    gap = math.hypot(x - X, y - Y) - half(max(z, END))
    if gap < room:
        raise SystemExit(f"root_hall: the lamp at ({x}, {y}, {z}) is {gap:.2f} from the Spire's foot, it needs {room}")


def ring(z, out=0.0):
    return half(z) + out, z


def stone():
    s = Shape("spire-foot", 1)
    face = lambda n: hue((P.SPIRE, "#5876b8")[n % 2], second=P.SPIRE_LIT, blocks=(0.42, 0.26, P.SPIRE_DARK, 0.9), mottle=0.14, grain=11, bump=0.5, worn=0.45, vary=0)
    trim = hue(P.SPIRE_LIT, second=P.SPIRE, mottle=0.12, worn=0.5, vary=0)
    gold = hue(P.GOLD, second="#fff0a8", rough=0.35, metal=0.4, mottle=0.12, worn=0.4, vary=0)
    s.use(trim).lathe([(half(END) - 0.13, END), (half(END) - 0.015, END + 0.05), ring(END + 0.13, 0.02)], 8, smooth=False)
    s.use(face(0)).lathe([ring(z) for z in np.linspace(END + 0.12, BAND[0], 5)], 8, smooth=False, close=False)
    s.use(trim)
    for z in (END + 0.40, BAND[0] - 0.03, BAND[1] + 0.03):
        s.lathe([ring(z - 0.022, 0.0), ring(z - 0.014, 0.022), ring(z + 0.014, 0.022), ring(z + 0.022, 0.0)], 8, smooth=False, close=False)
    s.use(gold).lathe([ring(BAND[0], 0.02), ring(BAND[0] + 0.03, 0.045), ring(BAND[1] - 0.03, 0.045), ring(BAND[1], 0.02)], 8, smooth=False, close=False)
    s.use(face(1)).lathe([ring(z) for z in np.linspace(BAND[1], 3.6, 8)], 8, smooth=False)
    marks(s)
    kit.stand(s.mesh(), (X, Y, 0), 1, math.pi / 8, THING)


def marks(s):
    """Diamonds let into the gold: marks, never letters."""
    s.use(hue(P.SPIRE_DARK, worn=0.2, vary=0))
    z, h = sum(BAND) / 2, 0.052
    for side in range(8):
        a = (side + 0.5) * math.tau / 8
        out = lambda at: (half(at) + 0.051) * math.cos(math.pi / 8)
        on = lambda u, at: (out(at) * math.cos(a) - u * math.sin(a), out(at) * math.sin(a) + u * math.cos(a), at)
        for k in (-0.30, 0.0, 0.30):
            u = k * half(z)
            s.add([on(u - 0.034, z), on(u, z - h), on(u + 0.034, z), on(u, z + h)], [(0, 1, 2, 3)])


def grip():
    """Out of the roof on the right, twice round the stone, and on down."""
    line, rounds, top = [(X + 1.75, Y - 0.35, ROOF + 0.35), (X + 1.25, Y - 0.30, ROOF + 0.10)], 1.9, ROOF - 0.10
    for i in range(27):
        u = i / 26
        a, z = -u * rounds * math.tau, top - u * 0.98
        r = half(z) + 0.075 + 0.02 * math.sin(i * 1.9)
        line.append((X + r * math.cos(a), Y + r * math.sin(a), z))
    x, y, _ = lying(1996, 607)
    line += [(X + 0.48, Y + 0.50, 0.80), (X + 0.72, Y + 1.20, 0.42), (x, y, 0.0)]
    grown(line, (0.115, 0.085), 301, planted=True, tone=1, mossy=0.2)


def broken_roof():
    """The slabs it came through, cracked back from it, and what hangs there."""
    ceiling(lambda x, y: math.hypot(x - X, (y - Y) * 1.1) < HOLE)
    s = Shape("broken-roof", 5)
    r = s.rnd
    for i in range(26):
        a = i * math.tau / 26 + r.uniform(-0.1, 0.1)
        d = HOLE * r.uniform(0.90, 1.18)
        s.use(overhead(i)).box((X + d * math.cos(a), Y + d * math.sin(a) / 1.1, ROOF + 0.17 + r.uniform(-0.03, 0.05)), (r.uniform(0.35, 0.62), r.uniform(0.30, 0.55), 0.36), 0.03, (r.uniform(-0.22, 0.22), r.uniform(-0.22, 0.22), a))
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def stand():
    broken_roof()
    stone()
    grip()
