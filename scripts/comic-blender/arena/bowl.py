"""Inside Cragmuff's ring, by the long north wall it braced against: squared
honey blocks, worn seats climbing over it with gaps in every row, the ram's
gate in the middle, what is left of the arches against an open sky, and what
the fight knocked over on the sand."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import GRASS, THING
from vale import props

from standing import Place, lay_ground, pebbles
from stonework import column

from . import ring
from .beyond import beyond
from .gate import GATE_HALF, gate
from .ground import FOREGROUND, GROUND
from .plan import AISLES, DEEP, GONE, ROWS, TOP, bend, seat, seated
from .views import PANEL

WEST, EAST = -11.6, 11.6
AISLE = 0.62          # how wide the stairs are
CAP, TREAD = 0.15, 0.085


def backing(s, z0, z1, back, a=WEST, b=EAST):
    """What shows between the blocks."""
    s.use(ring.joint()).sheet([[(x, bend(x) + back, z) for x in np.linspace(a, b, 40)] for z in (z0, z1)], smooth=False)


def pieces(s, a, b, long, rough=0.3):
    """A stretch cut into stones of about `long`, each its own."""
    x = a
    while x < b - 0.01:
        wide = long * s.rnd.uniform(1 - rough, 1 + rough)
        if b - x - wide < long * 0.45:
            wide = b - x
        yield x + wide / 2, wide
        x += wide


def leaning(x):
    return math.atan2(bend(x + 0.1) - bend(x - 0.1), 0.2)


def wall():
    """Five courses of big squared blocks, chipped, grayer toward the sand."""
    s = kit.Shape("north-wall", 21)
    for a, b in ((WEST, -GATE_HALF), (GATE_HALF, EAST)):
        backing(s, 0.0, TOP, 0.0, a, b)
    n = 5
    high = (TOP - CAP) / n
    for j in range(n):
        for a, b in ((WEST, -GATE_HALF), (GATE_HALF, EAST)):
            for x, wide in pieces(s, a, b, 0.78):
                old = 0.06 + 0.42 * max(0.0, 1 - j / 2)
                proud = s.rnd.uniform(0.02, 0.06)
                s.use(ring.any_block(s, old)).box((x, bend(x) + 0.13 - proud, (j + 0.5) * high), (wide - 0.022, 0.26, high - 0.022), 0.034, (0, s.rnd.uniform(-0.006, 0.006), leaning(x)))
    for a, b in ((WEST, -GATE_HALF), (GATE_HALF, EAST)):
        for x, wide in pieces(s, a, b, 1.05, 0.2):
            s.use(ring.tread(s.rnd.randrange(3))).box((x, bend(x) + 0.24, TOP - CAP / 2 + s.rnd.uniform(-0.012, 0.012)), (wide - 0.018, 0.68, CAP), 0.032, (0, s.rnd.uniform(-0.008, 0.008), leaning(x)))
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def blocks_of_seats(row):
    """Where a row runs, from stairs to stairs and round what has fallen out."""
    edges = [WEST, *(a + side * AISLE / 2 for a in AISLES for side in (-1, 1)), EAST]
    for a, b in zip(edges[::2], edges[1::2], strict=True):
        cuts = sorted(v for p in GONE[row] for v in p if a < v < b)
        stops = [a, *cuts, b]
        for u, v in zip(stops, stops[1:]):
            if seated(row, (u + v) / 2) and v - u > 0.3:
                yield u, v


def seats():
    """A dark riser under a pale tread that juts out over it; where seats are
    gone, the rubble they lay on."""
    s = kit.Shape("seats", 40)
    low = TOP - 0.02
    for row in range(ROWS):
        back, top = seat(row)
        backing(s, low - 0.1, top - TREAD - 0.03, back + 0.10)
        for a, b in blocks_of_seats(row):
            for x, wide in pieces(s, a, b, 0.9):
                s.use(ring.riser()).box((x, bend(x) + back + 0.14, (low + top - TREAD) / 2), (wide - 0.02, 0.28, top - TREAD - low), 0.02, (0, 0, leaning(x)))
            for x, wide in pieces(s, a, b, 1.15):
                s.use(ring.tread(s.rnd.randrange(3))).box((x, bend(x) + back + DEEP / 2 - 0.06, top - TREAD / 2 + s.rnd.uniform(-0.010, 0.010)), (wide - 0.02, DEEP + 0.10, TREAD), 0.026, (0, s.rnd.uniform(-0.012, 0.012), leaning(x)))
        for a, b in GONE[row]:
            for _ in range(int((b - a) * 9)):
                x, q = s.rnd.uniform(a, b), s.rnd.uniform(0.07, 0.15)
                s.use(ring.any_block(s, 0.5)).box((x, bend(x) + back + s.rnd.uniform(0.0, 0.3), low + q * 0.5), (q * 1.7, q * 1.3, q), 0.02, [s.rnd.uniform(-0.4, 0.4) for _ in range(3)])
        for x in AISLES:
            high = (top - low) / 2
            for k, (out, tall) in enumerate(((-0.14, high), (0.14, high * 2))):
                s.use(ring.tread(k)).box((x, bend(x) + back + out + 0.1, low + tall / 2), (AISLE - 0.12, 0.40, tall), 0.02, (0, 0, leaning(x)))
            for side in (-1, 1):  # low cheeks of stone beside them
                s.use(ring.riser()).box((x + side * (AISLE / 2 - 0.02), bend(x) + back + 0.15, low + (top - low) / 2 + 0.02), (0.07, 0.55, top - low + 0.05), 0.014, (0, 0, leaning(x)))
        low = top
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def cloths():
    s = kit.Shape("cloths", 3)
    for x in (-7.6, -4.6, 4.6, 7.6):
        ring.banner(s, x, bend(abs(x) + 0.35) - 0.13, TOP - CAP - 0.03, 0.62, 1.0)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def stump(seed):
    s = kit.Shape("stump", seed)
    props.pillar(s, 0.80 + 0.45 * seed, broken=True)
    for x, y, r in ((0.40, -0.16, 0.085), (-0.38, -0.10, 0.06), (0.33, -0.34, 0.05)):
        s.use(props.stone(seed)).ball((x, y, 0.02), r, (1.3, 1, 0.8), 2, 0.5)
    return s.mesh()


def ruins(p):
    """Where the floor in backdrops/arena.ts says each one's foot is."""
    away = PANEL.away_at
    p.stand(column, 1, 720, away(716), 0.68, 0.1)
    p.stand(stump, 0, 1026, away(690), 0.74, 0.5)
    p.stand(props.drum, 1, 2646, away(706), 1.30, 0.25)
    p.stand(stump, 1, 2880, away(724), 0.70, 0.9)
    # None lower than where the cast stands, for it is drawn over them.
    for i, (u, row, k) in enumerate(((560, 698, 0.24), (2484, 700, 0.2), (2230, 694, 0.26), (3190, 698, 0.4), (330, 690, 0.42), (3420, 700, 0.3))):
        p.stand(props.rock, i % 5 + 1, u, away(row), k, i * 0.9)


def tufts():
    """Grass that has taken root along the wall's top and in the fallen seats."""
    r = np.random.default_rng(64)
    for i in range(54):
        row = int(r.integers(-1, ROWS))
        x = float(r.uniform(WEST, EAST))
        if abs(x) < GATE_HALF + 0.2:
            continue
        back, top = (0.05, TOP) if row < 0 else seat(row)
        kit.stand(props.bush(i % 3 + 1) if i < 3 else _blades(i % 4), (x, bend(x) + back + 0.02, top - 0.01), 0.35 if i < 3 else float(r.uniform(0.7, 1.3)), float(r.uniform(0, 6)), GRASS)


_made = {}


def _blades(seed):
    """A tuft of dry grass, thick blades for the pen."""
    if seed not in _made:
        s = kit.Shape("tuft", seed)
        for k in range(13):
            a, lean, tall = s.rnd.uniform(0, math.tau), s.rnd.uniform(0.02, 0.10), s.rnd.uniform(0.10, 0.21)
            s.use(kit.painted(f"ring-grass{k % 3}", (ring.R.GRASS, ring.R.GRASS_LIT, ring.R.LEAF[1])[k % 3], worn=0, mottle=0.1))
            s.tube([(0.03 * math.cos(a), 0.03 * math.sin(a), 0), (0.03 * math.cos(a) + lean * 0.4 * math.cos(a), lean * 0.4 * math.sin(a), tall * 0.6), (0.03 * math.cos(a) + lean * 1.3 * math.cos(a), lean * 1.3 * math.sin(a), tall)], [0.011, 0.009, 0.002], 5)
        _made[seed] = s.mesh()
    return _made[seed]


def grit(many=520):
    r = np.random.default_rng(39)
    for _ in range(many):
        yield float(r.uniform(-80, 3680)), float(r.uniform(4.9, 14.4))


def build(camera):
    p = Place(PANEL, GROUND)
    lay_ground(camera, FOREGROUND, GROUND)
    wall()
    seats()
    gate()
    cloths()
    tufts()
    beyond()
    ruins(p)
    pebbles(p, grit())
    return camera
