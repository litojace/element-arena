"""Old flagstones, moss in their joints, and the light that finds its way down
through the leaves."""
import math

import trailkit  # noqa: F401
import kit
from glass_town.stone import veined
from glass_town.vault import sheen
from kinds import GLASS, LITTLE
from kit import Shape, hue

from .views import LATTICE_AT, PANEL

WIDE, LONG, GAP = 0.56, 0.62, 0.014
FAR = PANEL.away_at(664)


def lay():
    s = Shape("flagstones", 9)
    r = s.rnd
    s.use(hue("#4b6b3a", second="#6f8f4c", mottle=0.35, grain=16, worn=0, vary=0)).sheet([[(x, y, -0.006) for x in (-9, 9)] for y in (-1, FAR)], smooth=False)
    tones = [veined(a, b, "#8d7f6e", 0.35) for a, b in (("#cfc2ac", "#e2d8c6"), ("#c2b49e", "#d8ccb8"), ("#d9cdb8", "#ebe2d2"), ("#b9ac9a", "#d0c5b4"))]
    row, y1 = 0, FAR - 0.01
    while y1 > 0:
        x = -8.6 + (row * 0.37) % 1 * WIDE - r.random() * 0.2
        while x < 8.6:
            w = WIDE * r.uniform(0.72, 1.35)
            c = [r.uniform(0.010, 0.050) for _ in range(4)]    # worn corners
            a, b, p, q = x + GAP, x + w - GAP, y1 - LONG + GAP * 1.6, y1 - GAP * 1.6
            z = r.uniform(-0.001, 0.001)
            s.use(tones[r.randrange(4)]).add([(a + c[0], p, z), (b - c[1], p, z), (b, p + c[1], z), (b, q - c[2], z), (b - c[2], q, z), (a + c[3], q, z), (a, q - c[3], z), (a, p + c[0], z)], [tuple(range(8))])
            x += w
        y1, row = y1 - LONG, row + 1
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def dark_under(unit):
    """The bench's own shade, deepest at the back: something could hide there."""
    s = Shape("dark-under", 5)
    at = lambda u, row, z: ((u - 1800) * PANEL.away_at(row) / PANEL.focal, PANEL.away_at(row), z)
    for j in range(9):
        half, near, z = 278 - 7 * j, 772 - 7 * j, 0.004 + 0.0006 * j
        s.use(sheen("#0d0b16", 1.0, 0.15)).add([at(unit - half, near, z), at(unit + half, near, z), at(unit + half - 14, 686, z), at(unit - half + 14, 686, z)], [(0, 1, 2, 3)])
    o = kit.stand(s.mesh(), (0, 0, 0), index=GLASS)
    o.visible_shadow = o.visible_diffuse = o.visible_glossy = False


def dapples(clear):
    """Soft spots, thicker toward the light; none where `clear(unit, row)`."""
    s = Shape("dapples", 151)
    r = s.rnd
    rings = [(size, sheen("#fff0b4", 1.0, cover)) for size, cover in ((1.0, 0.13), (0.78, 0.16), (0.55, 0.22), (0.30, 0.30))]
    for i in range(130):
        u, row = r.uniform(0, 3600), 688 + r.random() * 205
        if clear(u, row):
            continue
        away = PANEL.away_at(row)
        x, big, lean = (u - 1800) * away / PANEL.focal, r.uniform(0.035, 0.12), r.uniform(-0.4, 0.4)
        lobes = [r.uniform(0.75, 1.2) for _ in range(7)]
        for j, (size, light) in enumerate(rings):
            ring = []
            for n in range(28):
                a = math.tau * n / 28
                f = n / 4
                w = lobes[int(f) % 7] + (lobes[(int(f) + 1) % 7] - lobes[int(f) % 7]) * (1 - math.cos(math.pi * (f % 1))) / 2
                ring.append((x + big * size * w * (math.cos(a) + lean * math.sin(a)), away + big * size * w * 1.25 * math.sin(a), 0.004 + 0.0006 * j))
            s.use(light).add(ring, [tuple(range(28))])
    o = kit.stand(s.mesh(), (0, 0, 0), index=GLASS)
    o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
