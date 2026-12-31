"""By the first house's side (hearthhollow-woodpile): its long wall under the
eaves, the wood stacked against it, the block with the axe in it; past its
corner two houses, a fence, a festival pole. Places are the painter's own."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from hearth_town import festival, flags, houses, stuff, wax
from hearth_town.houses import House
from hearth_town.masonry import rubble
from houses import Make, Size
from kinds import LITTLE, THING
from kit import Shape, hue
from peaks_hours import DUSK
from roofing import tiled_roof

from .views import PANEL

CORNER, FOOT = 1500, 684                      # where the wall begins, its foot's row
WALL_AWAY = PANEL.away_at(FOOT)
BUILT = 1.8                                   # the wall is built small and stood this much larger
STREET = 636
NEIGHBOURS = (House(520, STREET, 300, "plum", "#5c6488", True, 26), House(1010, STREET + 2, 320, "honey", "#a8663c", False, 24))
PILE = (1997, 747, (10, 9, 8, 7, 6, 5), 44)   # its middle, its foot's row, logs a row, half a log
BLOCK = (2665, 774, 72)                       # across, row, half its width


def across(unit, away):
    return PANEL.spot(unit, away)[0]


def side_wall():
    x0, x1 = across(CORNER, WALL_AWAY), across(4100, WALL_AWAY)
    top = PANEL.eye + (PANEL.horizon - 34) * WALL_AWAY / PANEL.focal
    k = BUILT
    s = Shape("house-side", 33)
    rubble(s, lambda z: (0, (x1 - x0) / k), 0, top / k, 0.098, 0.20)
    s.use(stuff.mortar()).slab([(0, 0), ((x1 - x0) / k, 0), ((x1 - x0) / k, top / k), (0, top / k)], 0.03, 0.05)
    s.move((0, 0.9, 0), (0, 0, -math.pi / 2))   # its end, round the corner
    rubble(s, lambda z: (0, 0.9), 0, top / k, 0.098, 0.20)
    s.move()
    kit.stand(s.mesh(), (x0, WALL_AWAY, 0), k, index=THING)
    eaves((x0, x1), top)


def eaves(ends, top):
    """The roof's near edge out over the wall, its tiles hanging over us."""
    x0, x1 = ends
    tile, older = (hue(a, second=b, mottle=0.18, worn=0.3, vary=0) for a, b in (("#9c4a40", "#7c3a3a"), ("#7c3a3a", "#9c4a40")))  # calmer than the roofs far off
    body = stuff.wood("#7a5138")
    deep, rise = 3.0, 2.2
    s = Shape("house-eaves", 34)
    size = Size(x1 - x0 + 0.4, deep, 0, rise, eaves=0.42)
    tiled_roof(s, size, Make(wall=stuff.mortar(), trim=body, roof=tile, ridge=older, door=body, glass=body, tile=(0.30, 0.27)), older, gone=0)
    kit.stand(s.mesh(), ((x0 + x1) / 2, WALL_AWAY + deep / 2 - 0.02, top - 0.02), index=THING)


def log(s, at, r, long, turn=0.0):
    """One log, its cut end toward us: bark, pale wood, its rings, a split."""
    x, y, z = at
    s.use(stuff.wood(s.rnd.choice(("#6f4c36", "#7a5540", "#64452f")))).tube([(x, y, z), (x, y + long, z)], r, 18)
    for k, col, out in ((0.90, "#dcb27c", 0.004), (0.66, "#c08e58", 0.007), (0.60, "#e2ba86", 0.010), (0.34, "#c08e58", 0.012), (0.28, "#e6c290", 0.015)):
        s.use(hue(col, second="#c99a64", mottle=0.14, grain=22, worn=0, vary=0)).tube([(x, y - out, z), (x, y + 0.03, z)], r * k, 20)
    s.use(hue("#7d5436", worn=0, vary=0))
    for i in range(s.rnd.choice((0, 1, 1, 2))):
        a = s.rnd.uniform(0, math.tau)
        s.tube([(x + 0.1 * r * math.cos(a), y - 0.016, z + 0.1 * r * math.sin(a)), (x + 0.82 * r * math.cos(a + 0.1), y - 0.016, z + 0.82 * r * math.sin(a + 0.1))], [0.0035, 0.001], 5)


def pile():
    unit, row, rows, half = PILE
    away = PANEL.away_at(row)
    r = half * away / PANEL.focal
    s = Shape("long-woodpile", 51)
    for j, n in enumerate(rows):
        for i in range(n):
            at = (across(unit, away) + (i - (n - 1) / 2) * 2 * r * 1.02, away + s.rnd.uniform(0, 0.10), r * (0.98 + j * 1.76))
            log(s, at, r * s.rnd.uniform(0.93, 1.0), 1.5)
    s.use(stuff.wood("#6b4634"))
    for side in (-1, 1):                      # a wedge each side holds the lowest row
        x = across(unit, away) + side * (rows[0] + 0.25) * r * 1.02
        s.slab([(x - 0.07, 0), (x + 0.07, 0), (x - side * 0.07, 0.10)], away + 0.05, away + 0.35)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def block():
    """The chopping block, the axe left in it, the chips all round."""
    unit, row, half = BLOCK
    away = PANEL.away_at(row) + 0.17
    x, r, tall = across(unit, away), half * away / PANEL.focal, 0.19
    s = Shape("chopping-block", 52)
    s.use(stuff.wood("#6f4c36")).lathe([(r * 1.14, -0.01), (r * 1.02, 0.04), (r * 0.97, tall * 0.6), (r, tall)], 26, (x, away, 0), wobble=0.05)
    for k, col, up in ((0.92, "#dcb27c", 0.004), (0.62, "#c08e58", 0.007), (0.55, "#e2ba86", 0.010), (0.26, "#c08e58", 0.012), (0.20, "#e6c290", 0.015)):
        s.use(hue(col, second="#c99a64", mottle=0.14, grain=22, worn=0, vary=0)).lathe([(r * k, -0.02), (r * k, up), (0, up)], 26, (x, away, tall))
    steel = hue("#8f93a6", second="#c4c8d6", rough=0.35, metal=0.5, worn=0.4, vary=0)
    hx, hz = x + 0.02, tall + 0.06
    s.move((hx, away - 0.02, hz), (0, math.radians(28), 0))
    s.use(steel).slab([(-0.055, -0.09), (0.045, -0.085), (0.030, 0.0), (0.035, 0.045), (-0.035, 0.045), (-0.030, 0.0)], -0.016, 0.016)
    s.use(stuff.wood("#b0804e")).tube([(0.0, 0.0, 0.06), (0.012, 0.0, 0.20), (0.0, 0.0, 0.36), (0.016, 0.0, 0.42)], [0.017, 0.015, 0.016, 0.021], 9)
    s.move()
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    chips()


def chips():
    r = np.random.default_rng(58)
    s = Shape("wood-chips", 58)
    tones = [hue(c, second="#c99a64", mottle=0.1, worn=0, vary=0) for c in ("#dcb27c", "#e6c290", "#c9975e")]
    for _ in range(46):
        middle = (BLOCK[0], 210) if r.random() < 0.55 else (PILE[0], 470)
        unit, row = float(r.normal(middle[0], middle[1] * 0.6)), float(r.uniform(764, 850))
        away = PANEL.away_at(row)
        s.use(tones[int(r.integers(3))]).box((across(unit, away), away, 0.010), (float(r.uniform(0.04, 0.09)), 0.020, 0.010), 0.003, (0, 0, float(r.uniform(0, math.tau))))
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def fence():
    """Split posts, side by side, from house to house."""
    away = PANEL.away_at(STREET) + 1.2
    s = Shape("street-fence", 53)
    wood = [stuff.wood(c) for c in ("#7a5a4e", "#8a6858", "#6c4e46")]
    x, end = across(-60, away), across(CORNER + 90, away)
    while x < end:
        w = s.rnd.uniform(0.13, 0.19)
        tall = 0.66 + s.rnd.uniform(-0.05, 0.05)
        s.use(s.rnd.choice(wood)).slab([(x, 0), (x + w - 0.012, 0), (x + w - 0.012, tall - 0.05), (x + w / 2, tall), (x, tall - 0.04)], away - 0.03, away + 0.03)
        x += w
    s.use(wood[2])
    for z in (0.18, 0.46):
        s.box(((across(-60, away) + end) / 2, away + 0.05, z), (end - across(-60, away), 0.05, 0.07), 0.008)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build(camera, look_only=False):
    flags.lay((-11, 11, 4.5, PANEL.away_at(STREET) + 5), keep=lambda x, y: abs(x) < y * 0.64 + 0.8, seed=44)
    for h in NEIGHBOURS:
        houses.stand(h, PANEL)
    fence()
    side_wall()
    pile()
    block()
    away = PANEL.away_at(662)
    festival.pole(across(1360, away), away, 416 * away / PANEL.focal)
    away = PANEL.away_at(674)
    wax.group(across(1246, away), away, 118 * away / PANEL.focal, 146)
    DUSK.light()
    return camera
