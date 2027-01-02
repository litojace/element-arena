"""The court underfoot: wet pavers, the parapet, two electric rails between
striped lips."""
import trailkit  # noqa: F401
import kit
from coil_town import wet
from coilworks import palette as P
from coilworks.town import insulator
from kinds import THING
from kit import Shape, hue
from lantern_yard.lamps import glow

from .views import BACK, CAP, PANEL, spot, up

POOLS = ((980, 722, 150), (2060, 846, 190), (2900, 730, 150))
LAMPS = tuple(330 + 740 * i for i in range(5))
# Each rail: from, to, its row, how large.
RAILS = ((1008, 2640, 634, 0.92), (420, 3228, 884, 0.46))


def pavers():
    wet.slabs((-14, 14, 4.2, BACK + 0.1), lambda x, y: abs(x) < y * 0.66 + 1.0, seed=83, course=0.86, long=0.95)
    for i, (unit, row, half) in enumerate(POOLS):
        wet.pool(PANEL, unit, row, half, 230 + i)


def parapet():
    s = Shape("neon-parapet", 8)
    top, y = up(CAP), BACK + 0.14
    brick = hue("#8a4c58", second="#ab6c70", blocks=(0.30, 0.108, "#3c2a42", 0), mottle=0.25, bump=0.6, worn=0.35, vary=0.02)
    for i in range(9):                                       # in lengths, a pier between them
        a, b = (i - 4.5) * 3.2, (i - 3.5) * 3.2
        s.use(brick).box(((a + b) / 2, y + 0.04, top / 2 - 0.03), (b - a, 0.28, top + 0.04), 0.006)
        s.box((a, y, top / 2 - 0.03), (0.34, 0.36, top + 0.04), 0.010)
        s.use(P.steel(1)).box(((a + b) / 2, y, top), (b - a - 0.012, 0.48, 0.085), 0.018)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def lamps():
    s = Shape("neon-wall-lamps", 9)
    z = up(516)
    for unit in LAMPS:
        x, y = PANEL.spot(unit, BACK - 0.10)
        s.use(P.iron()).box((x, y + 0.03, z + 0.085), (0.19, 0.18, 0.05), 0.012)
        s.use(P.lit(P.BULB, 1.15)).ball((x, y, z), 0.055, n=3)
        s.use(P.iron())
        for u in (-0.05, 0.05):
            s.tube([(x + u, y - 0.055, z + 0.07), (x + u, y - 0.062, z), (x + u, y - 0.03, z - 0.07)], 0.007, 5)
        glow((x, y - 0.28, z - 0.02), 7, "#ffc460", 0.1)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def rail(a, b, row, k):
    s = Shape("neon-rail", row)
    x0, y, _ = spot(a, row)
    x1 = spot(b, row)[0]
    half, y = (x1 - x0) / 2 / k, y + 0.2 * k
    s.move(((x0 + x1) / 2, y, 0), (0, 0, 0), k)
    s.use(P.steel(2)).box((0, 0, 0.025), (2 * half, 0.24, 0.05), 0.010)
    for d in (-0.15, 0.15):                                  # its lips
        s.use(P.plain("#33324a")).box((0, d, 0.045), (2 * half, 0.09, 0.09), 0.012)
        s.use(P.plain("#f0bd3e", second="#c98f2c", worn=0.35))
        n = round(2 * half / 0.20)
        for i in range(n):
            x = -half + (i + 0.5) * 2 * half / n
            s.sheet([[(x - 0.075, d - 0.047, 0.004), (x + 0.015, d - 0.047, 0.004)], [(x - 0.03, d - 0.047, 0.088), (x + 0.06, d - 0.047, 0.088)],
                     [(x, d + 0.040, 0.092), (x + 0.09, d + 0.040, 0.092)]], smooth=False, both=True)
    n = round(2 * half / 0.9)
    for i in range(n):
        insulator(s, -half + (i + 0.5) * 2 * half / n, 0, 0.04, 0.045, 2, core=True)
    s.use(P.copper()).tube([(-half, 0, 0.15), (0, 0, 0.15), (half, 0, 0.15)], 0.032, 10)
    for x in (-half, half):
        s.use(P.steel(0)).box((x, 0, 0.15), (0.24, 0.42, 0.32), 0.025)
        s.use(P.steel(1)).box((x, 0, 0.315), (0.27, 0.45, 0.03), 0.010)
        s.use(P.lit("#ff5a4a", 1.2)).ball((x, 0, 0.335), 0.055, (1, 1, 0.9), 3)
    s.move()
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    for x in (x0, x1):
        glow((x, y - 0.35 * k, 0.50 * k), 1.6 * k * k, "#ff5a4a", 0.08 * k)


def lay():
    pavers()
    parapet()
    lamps()
    for spec in RAILS:
        rail(*spec)
