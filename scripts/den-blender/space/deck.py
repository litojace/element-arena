"""The floor: steel plates, some with a tread, a grate that runs to the axis
with lights along it, and the round pad the party stands on: hexagons inside a
ring of light, a true circle stretched as the Lobby's own drawing has it."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND, LAMP, LITTLE
from kit import Shape
from pictures import places
from room import WALL
from rugs import Oval
from woodwork import NEAR, SIDE

from . import palette as P

PAD = Oval(places("space")["rug"])
PLATE, HALF_WALK = 1.05, 0.62
HEX = 0.125


def plates():
    s = Shape("floor", 1)
    s.use(P.seam()).box((0, (WALL + NEAR) / 2, -0.05), (2 * SIDE, WALL - NEAR + 0.4, 0.02), 0)
    far, k = WALL + 0.1, 0
    while far > NEAR:
        for side in (-1, 1):
            for i in range(10):
                x = side * (HALF_WALK + 0.03 + (i + 0.5) * PLATE)
                s.use(P.plate((i * 3 + k * 5 + side) % 3)).box((x, far - PLATE / 2, -0.01), (PLATE - 0.014, PLATE - 0.014, 0.02), 0.006)
                if (i + k) % 3 == 0:
                    _tread(s, x, far - PLATE / 2)
        far -= PLATE
        k += 1
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND)


def _tread(s, x, y):
    """Raised strokes, turned this way and that."""
    s.use(P.plate(2))
    n = 7
    for i in range(n):
        for j in range(n):
            at = ((i + 0.5) / n - 0.5) * (PLATE - 0.12), ((j + 0.5) / n - 0.5) * (PLATE - 0.12)
            if abs(x + at[0]) < PAD.stretch * PAD.round + 0.1 and abs(y + at[1] - PAD.middle) < PAD.round + 0.06:
                continue
            s.box((x + at[0], y + at[1], 0.003), (0.075, 0.018, 0.008), 0.003, (0, 0, 0.7 if (i + j) % 2 else -0.7))


def walk():
    s = Shape("walk", 2)
    s.use(P.seam()).box((0, (WALL + NEAR) / 2, -0.03), (2 * HALF_WALK, WALL - NEAR + 0.4, 0.01), 0)
    s.use(P.dark_steel())
    for x in np.linspace(-HALF_WALK + 0.06, HALF_WALK - 0.06, 7):
        s.box((x, (WALL + NEAR) / 2, -0.008), (0.022, WALL - NEAR + 0.2, 0.016), 0.003)
    y = WALL
    while y > NEAR:
        s.box((0, y, -0.0075), (2 * HALF_WALK - 0.1, 0.022, 0.014), 0.003)
        y -= 0.16
    s.use(P.steel())
    for side in (-1, 1):
        s.box((side * HALF_WALK, (WALL + NEAR) / 2, -0.002), (0.06, WALL - NEAR + 0.2, 0.024), 0.005)
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND)
    s = Shape("walk-lights", 3).use(P.shining("#ffd678", 1.1))
    for side in (-1, 1):
        for k in range(20):
            s.box((side * HALF_WALK, WALL - 0.25 - 0.46 * k, 0.011), (0.03, 0.12, 0.008), 0.002)
    kit.stand(s.mesh(), (0, 0, 0), index=LAMP)


def pad():
    r = PAD.round
    s = Shape("pad", 4)
    s.move((0, PAD.middle, 0), (0, 0, 0), (PAD.stretch, 1, 1))
    s.use(P.steel()).lathe([(r, 0.0), (r, 0.028), (r - 0.018, 0.036), (r - 0.055, 0.036), (r - 0.062, 0.030)], 160, close=False)
    s.use(P.dark_steel()).lathe([(r - 0.100, 0.030), (r - 0.107, 0.036), (r - 0.150, 0.036), (r - 0.156, 0.024)], 160, close=False)
    s.use(P.seam()).lathe([(r - 0.15, 0.022), (0.01, 0.022)], 160, close=False)
    s.move()
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
    s = Shape("pad-light", 5)
    s.move((0, PAD.middle, 0), (0, 0, 0), (PAD.stretch, 1, 1))
    s.use(P.shining("#ffcf6b", 1.0)).lathe([(r - 0.060, 0.031), (r - 0.102, 0.031)], 160, close=False)
    s.move()
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
    _hexagons()


def _hexagons():
    """Tiles that lie whole inside the ring; two rounds of them are paler."""
    s = Shape("pad-tiles", 6)
    inside = PAD.round - 0.165
    across, down = HEX * math.sqrt(3), HEX * 1.5
    reach = PAD.stretch * PAD.round
    for j in range(-math.ceil(PAD.round / down), math.ceil(PAD.round / down) + 1):
        for i in range(-math.ceil(reach / across) - 1, math.ceil(reach / across) + 2):
            x, y = (i + 0.5 * (j % 2)) * across, j * down
            rim = lambda q, z: [(x + q * math.sin(k * math.tau / 6), PAD.middle + y + q * math.cos(k * math.tau / 6), z) for k in range(6)][::-1]
            far = math.hypot(x / PAD.stretch, y) / inside
            outer = [_kept_in(p, inside) for p in rim(HEX - 0.008, 0.029)]
            if far > 1.12 or _area(outer) < 0.25 * HEX ** 2:
                continue
            upper = [_kept_in(p, inside - 0.004) for p in rim(HEX - 0.016, 0.033)]
            s.use(P.tile(2 if 0.56 < far < 0.72 else (i * 5 + j * 3) % 4 == 0))
            s.add([*upper, *outer], [tuple(range(6)), *((k, 6 + k, 6 + (k + 1) % 6, (k + 1) % 6) for k in range(6))])
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def _kept_in(p, r):
    """A tile's corner, drawn back to the ring where it would lie past it."""
    x, y, z = p
    far = math.hypot(x / PAD.stretch, y - PAD.middle)
    k = min(1.0, r / far) if far else 1.0
    return x * k, PAD.middle + (y - PAD.middle) * k, z


def _area(ring):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(ring, ring[1:] + ring[:1]))) / 2


def build():
    for thing in (plates, walk, pad):
        thing()
