"""The city past the parapet: the moon, a far skyline, towers with their
windows, and the tall one on the room's own axis, its lit crown over the
party. Everything is placed by where it shows, `away` from us. What blinks
(modeled/roof.json: `blinks`, `beacons`) is left dark for the Lobby's own
lights."""
import comickit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND, LAMP, THING
from kit import hue
from pictures import places
from room import UNIT, WALL, on_wall

from . import palette as P

_PLACES = places("roof")
MOON, SPIRE = _PLACES["moon"], _PLACES["spire"]
BLINKS = {tuple(at) for at in _PLACES["blinks"]}
FOOT = 470.0              # the row everything runs down to, behind the parapet
CELL = 22, 26             # one window and the wall round it; every wall stands on this grid
PANE = 10, 13
FAR, TOWERS = 150.0, 60.0  # how far away they are


def _at_a_signs_edge(u, v):
    """Does this window look out past a sign's edge? Lit, it would leave a
    bright sliver there."""
    for sign in (_PLACES["billboard"], _PLACES["catSign"]):
        touches = lambda grow: sign["x0"] - grow < u + PANE[0] and u < sign["x1"] + grow and sign["y0"] - grow < v + PANE[1] and v < sign["y1"] + grow
        if touches(14) and not (sign["x0"] + 6 < u and u + PANE[0] < sign["x1"] - 6 and sign["y0"] + 6 < v and v + PANE[1] < sign["y1"] - 6):
            return True
    return False


def there(name, u, row, away, seed=1):
    """A thing under construction `away` from us, in the units it shows in."""
    return on_wall(name, u, row, seed, out=-(away - WALL) / UNIT)


def moon():
    s = there("moon", MOON["x"], MOON["y"], 28.0)  # nearer than the haze begins
    r = MOON["r"]
    s.use(hue("#f3e3b8", second="#e3cf9c", glow=0.62, mottle=0.06, grain=0.03, worn=0, vary=0, bump=0)).ball((0, 0, 0), r, (1, 0.3, 1), 5)
    s.use(hue("#cdb77f", glow=0.50, worn=0, vary=0, mottle=0.05, bump=0))
    for x, z, q in ((-14, 12, 9), (17, -13, 6.5), (-19, -17, 5), (20, 18, 4), (4, -2, 3), (-2, 29, 4), (2, -29, 5)):
        s.ball((x, -0.3 * (r * r - x * x - z * z) ** 0.5, z), q, (1, 0.10, 1), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=LAMP)


def skyline():
    """Two rows of far roofs, one behind the other."""
    r = np.random.default_rng(21)
    for k, (away, low, high) in enumerate(((FAR * 1.25, 262, 322), (FAR, 292, 350))):
        s = there("skyline", 0, 0, away, k).use(P.far(k))
        x = -450.0
        while x < 2050:
            wide, top = r.uniform(34, 92), r.uniform(low, high)
            s.box((x + wide / 2, 0, -(top + FOOT) / 2), (wide, 30, FOOT - top), 0)
            if r.random() < 0.3:
                s.box((x + wide / 2, 0, -top), (wide * 0.46, 20, 30), 0).box((x + wide / 2, 0, -top + 15), (3, 3, 34), 0)
            x += wide
        kit.stand(s.mesh(), (0, 0, 0), index=GROUND)
        s = there("far-lights", 0, 0, away - 3, k).use(P.lit(k))
        for _ in range(150):
            s.box((r.uniform(-400, 2000), 0, -r.uniform(high + 4, 420)), (3.2, 1, 4.4), 0)
        kit.stand(s.mesh(), (0, 0, 0), index=GROUND)


def windows(s, x, top, cols, share, r, foot=400, blinks=True, y=0.0):
    """One front's windows, `share` of them lit, on the grid from (x, top);
    `y`: how far back the front stands."""
    wide, tall = CELL
    for row in range(int((foot - top) // tall)):
        for c in range(cols):
            u, v = x + c * wide + 6, top + row * tall + 6
            dark = r.random() >= share or (blinks and (u, v) in BLINKS) or _at_a_signs_edge(u, v)
            s.use(P.pane() if dark else P.lit(int(r.integers(6))))
            s.slab([(u, -v - PANE[1]), (u + PANE[0], -v - PANE[1]), (u + PANE[0], -v), (u, -v)], y - 1.2, y + 0.3)


def block(s, x, top, wide, k, deep=60, y=0.0, foot=FOOT):
    """A building's body with its cornice, its front `y` back. No two beside
    each other may share a front or a height: faces in one plane go black."""
    s.use(P.tower(k)).box((x + wide / 2, y + deep / 2, -(top + foot) / 2), (wide, deep, foot - top), 0.6)
    s.use(P.ledge()).box((x + wide / 2, y + deep / 2 - 2, -top + 1), (wide + 7, deep + 4, 8), 1)


def _roof_gear(s, x, top, wide, kind):
    """What stands on a roof: a tank on legs, or aerials."""
    if kind == 2:
        m = x + wide * 0.62
        s.use(P.dark_steel())
        for side in (-1, 1):
            s.tube([(m + side * 9, 20, -top), (m + side * 7, 20, -top + 14)], 1.4, 6)
        s.use(P.dark_oak()).lathe([(13, -top + 13), (13, -top + 36)], 20, (m, 20, 0))
        s.use(P.tower(1)).lathe([(15, -top + 36), (0.5, -top + 47)], 20, (m, 20, 0))
    elif kind == 4:
        s.use(P.dark_steel()).tube([(x + 16, 20, -top), (x + 16, 20, -top + 32)], 1.2, 6)
        for up, half in ((14, 10), (21, 7.5), (28, 5)):  # a comb of bars: one alone reads as a cross
            s.tube([(x + 16 - half, 20, -top + up), (x + 16 + half, 20, -top + up)], 0.9, 6)
        s.tube([(x + wide - 20, 20, -top), (x + wide - 20, 20, -top + 19)], 1.2, 6)


def _allowed_top(x0, x1):
    """How high a tower may reach: low round the moon and the tall tower, so
    both stand free."""
    if x1 > 490 and x0 < 1000:
        return 10  # row 260
    return 6


def towers():
    r, lights = np.random.default_rng(9), np.random.default_rng(12)  # the city stays as it is when its lights change
    s = there("towers", 0, 0, TOWERS, 1)
    x, k = -22 * 20, 0
    while x < 2020:
        cols = int(r.integers(3, 7))
        wide = cols * CELL[0]
        top = CELL[1] * int(r.integers(_allowed_top(x, x + wide), 13))
        if x < 858 and x + wide > 742:  # the tall tower's own plot
            x += CELL[0]
            continue
        kind = k % 5
        y = 2.5 * (k % 3)
        block(s, x, top + 0.4 * (k % 2), wide, k, y=y)
        windows(s, x, top, cols, 0.20, lights, y=y)
        if kind == 1 and cols > 3 and top > 200:  # a second block on the first
            block(s, x + 22, top - 52, wide - 44, k + 1, 44, y + 8, top)
            windows(s, x + 22, top - 52, cols - 2, 0.25, lights, top - 8, y=y + 8)
        else:
            _roof_gear(s, x, top, wide, kind)
        x += wide + (CELL[0] if r.random() < 0.35 else 0)
        k += 1
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def spire():
    """The tall tower: set back four times, its crown of fans floodlit, a
    needle on top."""
    u, top = SPIRE["x"], SPIRE["top"]
    r = np.random.default_rng(4)
    s = there("spire", u, top, TOWERS - 8, 2)
    row = lambda v: -(v - top)
    for k, (half, head) in enumerate(((58, 300), (48, 252), (38, 214))):  # the shaft, each block in from the one under it
        s.use(P.tower(3)).box((0, 30, (row(head) + row(FOOT)) / 2), (2 * half, 60 - 8 * k, row(head) - row(FOOT)), 0.8)
        s.use(P.stone_light()).box((0, 30, row(head) + 1.5), (2 * half + 5, 64 - 8 * k, 5), 0.8)
        n = round(2 * half / 13)
        s.use(P.ledge())
        for i in range(n + 1):  # its ribs, all the way up
            x = -half + 2 * half * i / n
            s.box((x, 4 * k - 1.2, (row(head) + row(400)) / 2), (2.4, 3, row(head) - row(400)), 0.3)
        for v in np.arange(head + 9, {300: 400, 252: 296, 214: 248}[head], 13):
            for i in range(n):
                x = -half + 2 * half * (i + 0.5) / n
                s.use(P.lit(int(r.integers(5))) if r.random() < 0.42 else P.pane())
                s.slab([(x - 2.8, row(v + 8)), (x + 2.8, row(v + 8)), (x + 2.8, row(v)), (x - 2.8, row(v))], 4 * k - 0.9, 4 * k + 0.4)
    # The crown: arches one in another, smaller as they rise.
    s.use(P.stone_light())
    for half, foot, tall, y in ((31, 212, 34, 12), (23, 194, 30, 16), (15.5, 178, 26, 20), (9, 164, 20, 24)):
        arch = [(half * np.cos(a), row(foot) + tall * np.sin(a) ** 0.85) for a in np.linspace(0, np.pi, 26)]
        s.slab([(-half, row(foot + 8)), (half, row(foot + 8)), *arch], y, 50 - y / 2, smooth=False)
    for half, foot, tall, y in ((31, 212, 34, 12), (23, 194, 30, 16), (15.5, 178, 26, 20)):
        for a in np.linspace(0.42, np.pi - 0.42, 5):  # a fan of windows in each
            c, n = np.cos(a), np.sin(a)
            tip = (0.84 * half * c, row(foot) + 0.84 * tall * n ** 0.85)
            base = (0.44 * half * c, row(foot) + 0.44 * tall * n ** 0.85)
            w = half * 0.085
            s.use(P.lit(1)).slab([(base[0] - w * n * 0.6, base[1] + w * c * 0.6), (base[0] + w * n * 0.6, base[1] - w * c * 0.6), (tip[0] + w * n, tip[1] - w * c), (tip[0] - w * n, tip[1] + w * c)], y - 1.2, y + 0.5)
    s.use(P.stone_light()).lathe([(4.6, row(150)), (3.0, row(140)), (1.5, row(124)), (0.8, row(top + 3))], 16, (0, 28, 0))
    s.use(P.steel()).ball((0, 28, row(140)), 3.6, (1, 1, 0.5), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def masts():
    """Aerials on far roofs; the beacons on them are the Lobby's."""
    for k, beacon in enumerate(_PLACES["beacons"][1:]):
        u, tip = beacon["x"], beacon["y"]
        s = there("mast", u, tip, TOWERS - 12, k).use(P.dark_steel())
        foot = -(420 - tip)  # behind the parapet
        for side in (-1, 1):
            s.tube([(side * 20, 0, foot), (side * 0.8, 0, -4)], 1.3, 6)
        for t in np.linspace(0.06, 0.87, 12):
            half, z = 20 * (1 - t), foot + (-4 - foot) * t
            up = foot + (-4 - foot) * min(t + 0.0736, 1)
            s.tube([(-half, 0, z), (half, 0, z)], 0.8, 6).tube([(-half, 0, z), (20 * (1 - t - 0.0736), 0, up)], 0.7, 6)
        s.tube([(0, 0, -6), (0, 0, 0)], 1.6, 6)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build():
    for thing in (moon, skyline, towers, spire, masts):
        thing()
