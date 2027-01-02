"""Hearthhollow's houses: stone walls, a steep tiled roof, a chimney bigger
than any other village's, wax run down from the ridge. Their parts lie where
the comic's painter has them (housePlan, scenery/paint/peaks-houses.ts)."""
import math
from dataclasses import dataclass

import trailkit  # noqa: F401
import kit
from houses import Make, Size
from kinds import LITTLE, THING
from kit import Shape
from roofing import tiled_roof

from . import openings, stuff, wax
from .masonry import THICK, arch, opening, rubble

DEEP, EAVES = 0.62, 0.14   # how deep a house is, against its width; how far its roof reaches out
BUILT = 1.95               # every house is made this wide, then stood as large as it shows


@dataclass(frozen=True)
class House:
    """`unit`, `row`: where its front's foot shows; `s` its front's width in
    the picture's units. `open`: its door stands open on its hearth."""
    unit: float
    row: float
    s: float
    roof: str
    wood: str
    gable: bool
    seed: int
    open: bool = False
    size: float = BUILT

    @property
    def side(self):
        return 1 if self.seed % 2 else -1

    @property
    def wall(self):
        return self.size * (0.56 if self.gable else 0.60)

    @property
    def rise(self):
        return self.size * (0.60 if self.gable else 0.46)

    @property
    def door(self):
        """Its middle, half its width, how tall."""
        s = self.size
        return (-self.side * 0.14 * s, 0.165 * s, 0.50 * s) if self.open else (-self.side * 0.14 * s, 0.098 * s, 0.38 * s)

    @property
    def windows(self):
        """Each one's middle, how high, half its width."""
        s, k = self.size, self.side
        if self.gable:
            return (k * 0.25 * s, 0.34 * s, 0.074 * s), (0.0, self.wall + self.rise * 0.28, 0.062 * s)
        return (k * 0.12 * s, 0.34 * s, 0.070 * s), (k * 0.34 * s, 0.34 * s, 0.070 * s)

    @property
    def pot(self):
        """Where its smoke leaves: across, back, how high."""
        s = self.size
        return self.side * s * (0.33 if self.gable else 0.30), s * DEEP * 0.5, self.wall + self.rise * (1.00 if self.gable else 1.32) + 0.16

    def span(self, z):
        half = self.size / 2
        if self.gable and z > self.wall:
            half *= max(0.0, 1 - (z - self.wall) / self.rise)
        return -half, half


def fronts(s, panes, h):
    """The wall toward us, with all that is in it."""
    d, half, tall = h.door
    cuts = [opening(d, 0, half, tall)] + [opening(u, z - r * 1.2, r, r * 2.35) for u, z, r in h.windows]
    top = h.wall + (h.rise * 0.93 if h.gable else 0)
    rubble(s, h.span, 0, top, h.size * 0.058, h.size * 0.105, cuts)
    w = h.size / 2
    foot = [(-w, 0)] + ([(d - half, 0)] + arch(d, 0, half, tall)[2:][::-1] + [(d + half, 0)] if h.open else []) + [(w, 0), (w, h.wall)]
    s.use(stuff.mortar()).slab(foot + ([(0, h.wall + h.rise)] if h.gable else []) + [(-w, h.wall)], 0.03, THICK + 0.04)
    for u, z, r in h.windows:
        openings.window(s, panes, u, z, r)
    if not h.open:
        openings.door(s, d, half, tall, stuff.wood(h.wood))


def sides(s, h):
    deep = h.size * DEEP
    for face in (-1, 1):
        s.move((face * h.size / 2, deep if face < 0 else 0, 0), (0, 0, face * math.pi / 2))
        rubble(s, lambda z: (0, deep), 0, h.wall, h.size * 0.058, h.size * 0.12)
        s.use(stuff.mortar()).slab([(0, 0), (deep, 0), (deep, h.wall), (0, h.wall)], 0.03, 0.05)
    s.move()


def chimney(s, h):
    x, y, top = h.pot
    top -= 0.16
    r, foot = h.size * 0.10, h.wall
    s.use(stuff.mortar()).box((x, y, (foot + top) / 2), (2 * r - 0.05, 2 * r - 0.05, top - foot), 0.004)
    for turn, dx, dy in ((0, 0, -r), (math.pi / 2, r, 0), (-math.pi / 2, -r, 0)):
        s.move((x + dx, y + dy, 0), (0, 0, turn))
        rubble(s, lambda z: (-r, r), foot, top, h.size * 0.055, h.size * 0.10)
    s.move()
    s.use(stuff.dressed()[1]).box((x, y, top + 0.025), (2 * r + 0.13, 2 * r + 0.13, 0.065), 0.014)
    s.use(stuff.clay()).lathe([(0.085, 0.05), (0.095, 0.10), (0.080, 0.20), (0.105, 0.235), (0.105, 0.265), (0.080, 0.262), (0.070, 0.20)], 22, (x, y, top), close=False)
    s.use(stuff.dark()).lathe([(0.079, 0.235), (0.01, 0.236)], 16, (x, y, top), close=False)


def roof(h):
    """A mesh of its own, its ridge along x; a gable house turns it."""
    deep, body = h.size * DEEP, stuff.wood("#7a5138")
    tile, older = stuff.tiles(h.roof)
    long, across = (deep, h.size) if h.gable else (h.size, deep)
    s = Shape("hearth-roof", h.seed)
    tiled_roof(s, Size(long - 0.06, across, h.wall, h.rise, eaves=EAVES), Make(wall=stuff.mortar(), trim=body, roof=tile, ridge=older, door=body, glass=body, tile=(h.size * 0.088, h.size * 0.080)), older, gone=0)
    return s.mesh()


def barge(s, h):
    """The painted boards along a gable's edge, wax run over them, and the
    candle at its peak."""
    half, y = h.size / 2, -EAVES + 0.03
    slope, tilt = math.hypot(half, h.rise), math.atan2(h.rise, half)
    paint = stuff.tiles(h.roof)[0]
    for side in (-1, 1):
        s.use(paint)
        for k in range(2):
            u = (k + 0.5) / 2 * 1.09 - 0.09
            s.box((side * half * (1 - u), y + 0.004 * k, h.wall + h.rise * u + 0.012), (slope * 0.55, 0.045, 0.115), 0.012, (0, side * tilt, 0))
        for i in range(3):
            u = (0.95, 0.85, 0.66)[(i + (side > 0)) % 3]
            x, z = side * half * (1 - u), h.wall + h.rise * u + 0.075
            wax.runs(s, [(x, y - 0.030, z - j * 0.03) for j in range(3 + (i * 2 + h.seed) % 3)], 0.022)
    wax.stub(s, (0, y + 0.05, h.wall + h.rise + 0.06), 0.062, 0.21)


def ridge_candles(s, h):
    half = h.size * DEEP / 2
    slope = math.hypot(half, h.rise)
    lift = 0.040
    on = lambda v: (half - half * v - lift * h.rise / slope, h.wall + h.rise * (1 - v) + lift * half / slope)
    for i, u in enumerate((-0.36, -0.10, 0.12)):
        x = h.side * (u - 0.06) * h.size
        r, tall = 0.050 + 0.008 * (i % 2), (0.15, 0.20, 0.13)[(i + h.seed) % 3]
        wax.stub(s, (x, half, h.wall + h.rise + 0.05), r, tall)
        wax.down_the_slope(s, x, on, (0.17, 0.08, 0.12)[(i + h.seed) % 3])


def build(h, lit=False):
    """Its three meshes: the walls, the panes, the roof."""
    s, panes = Shape(f"hearth-house-{h.seed}", h.seed), Shape(f"panes-{h.seed}", 1).use(stuff.glass(lit))
    fronts(s, panes, h)
    sides(s, h)
    chimney(s, h)
    (barge if h.gable else ridge_candles)(s, h)
    return s.mesh(), panes.mesh(), roof(h)


def put(h, meshes, at, k=1.0):
    """A built house with its front's foot at a point: many can share one's
    meshes."""
    x, y, z = at
    walls, panes, made = meshes
    kit.stand(walls, at, k, index=THING)
    kit.stand(panes, at, k, index=LITTLE)
    kit.stand(made, (x, y + (h.size * DEEP / 2 + (0.03 if h.gable else 0)) * k, z), k, math.pi / 2 if h.gable else 0, THING)


def stand(h, camera, lit=False, away=None, foot=0.0):
    """The house at its place: where its front shows, or `away` from us with
    its foot at another height. Returns that place, and how large it stands."""
    away = away or camera.away_at(h.row)
    at, k = (*camera.spot(h.unit, away), foot), h.s * away / camera.focal / BUILT
    put(h, build(h, lit), at, k)
    return at, k
