"""What is left of the arena round the floor: a wall and rows of seats behind
it, a gate with the ram's two horns over it, towers at the corners, and the
wall that holds the floor up over the yard toward us."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from dataclasses import replace
from kinds import THING

from game_view import DOWN, UP

from . import palette as P
from .ground import YARD
from .masonry import DRESSED, SQUASH, at, course, frieze, vines

# Drawn half as fine as the floor: bigger marks, points further apart.
ROUGH = replace(DRESSED, fine=0.032, lumps=0.022, chips=0.018, round=0.035, broken=0.05, cracks=0.03, apart=0.7, split=0.8, slope=0.03, dust=0.03)
# The same with no bright rim: what lies in shade, or level with the floor.
PLAIN = replace(ROUGH, lip=0.0)
WALL = 46          # how high the wall behind the floor stands
WALK = 24          # how deep the walk on top of it is (px of picture)
SEAT, RISE = 20, 19
ROWS = 3
GATE = 800
# Stairs climb between the blocks of seats: the middle of each, and how wide.
AISLES, AISLE = (330, 575, 1025, 1270), 46
# Where a sheep of Cragmuff's flock sleeps: across, and on which row of seats.
SLEEPERS = ((132, 1), (176, 1), (386, 0), (500, 2), (542, 2), (642, 0), (930, 1), (974, 1), (1088, 2), (1210, 0), (1322, 2), (1520, 1), (30, 2))
# How much of the arcade over the seats still stands, bay by bay, from the left:
# 1 whole, 0 gone.
BAYS = (0.35, 0.8, 1, 1, 0.55, 0.0, 0.3, 1, 1, 1, 1, 0.7, 0.15, 0.0, 0.45, 1, 1, 0.6)
FIRST, LAST = -170, 1770


def pieces(r, a, b, lo, hi):
    """Blocks of chance length from a to b: (middle, length)."""
    out, x = [], a
    while b - x > lo * 0.5:
        w = min(float(r.uniform(lo, hi)), b - x)
        out.append((x + w / 2, w))
        x += w
    return out


def back(r):
    """The wall behind the floor, its walk and the seats, lower where they fell in."""
    for k, (low, top) in enumerate(((0, 17), (17, 33), (33, WALL))):
        for n, (x, w) in enumerate(pieces(r, FIRST + 40, LAST - 40, 58, 118)):
            if abs(x - GATE) > 74:
                course(f"wall-{k}-{n}", x, -3 + (k == 2) * 2.5, w - 1, 62, low, top, P.OLD if k == 0 else P.LIME, seed=100 * k + n, cut=ROUGH)
    course("wall-body", GATE, -14, LAST - FIRST - 90, 40, 0, WALL - 6, P.LIME_SHADE, seed=9, cut=ROUGH)
    for row in range(ROWS):
        seats(r, row)
    for x in AISLES:
        stairs(x)


def seats(r, row):
    """One row: a dark riser under a pale tread that juts out over it, from
    stairs to stairs, both broken off toward the ends."""
    y, low = -3 - WALK - row * SEAT, WALL + row * RISE
    ends = FIRST + 26 * row + float(r.uniform(0, 40)), LAST - 26 * row - float(r.uniform(0, 40))
    stops = [ends[0], *(x + side * AISLE / 2 for x in AISLES for side in (-1, 1)), ends[1]]
    for k, (a, b) in enumerate(zip(stops[::2], stops[1::2], strict=True)):
        course(f"riser-{row}-{k}", (a + b) / 2, y - 3, b - a, (SEAT + 10) / SQUASH, low - 14, low + RISE - 4, P.RISER, seed=700 + 60 * row + k, cut=PLAIN)
        for n, (x, w) in enumerate(pieces(r, a, b, 120, 210)):
            kept = any(at_row == row and abs(across - x) < w / 2 + 24 for across, at_row in SLEEPERS)
            if r.random() < 0.10 and not kept:
                continue
            course(f"seat-{row}-{k}-{n}", x, y, w - 1.5, (SEAT + 12) / SQUASH, low + RISE - 4.5, low + RISE, P.TREAD, seed=1000 + 200 * row + 20 * k + n, cut=ROUGH)


def stairs(x):
    """Two steps to each row of seats, between two low cheeks of stone."""
    for k in range(2 * ROWS):
        course(f"stair-{x}-{k}", x, -3 - WALK - k * SEAT / 2, AISLE - 9, (SEAT + 6) / SQUASH, WALL - 14, WALL + (k + 1) * RISE / 2, P.LIME, seed=x + k, cut=ROUGH)
    for side in (-1, 1):
        for row in range(ROWS):
            course(f"cheek-{x}-{side}-{row}", x + side * (AISLE / 2 - 2), -2.4 - WALK - row * SEAT, 5, (SEAT + 2) / SQUASH, WALL - 14, WALL + (row + 1) * RISE - 3, P.RISER, seed=x + 40 + row, cut=PLAIN)


def bay(s, x, half, w, foot, spring, top, y, deep, whole=1.0, seed=0):
    """One arch of an arcade (px): its middle, half its width, half the
    opening's, how high its foot, the arch's spring and the top are. `whole`:
    how much of it stands."""
    r = np.random.default_rng(seed)
    u = lambda v: v / 100
    z = lambda v: v / UP
    arc = [(x - w * math.cos(math.pi * k / 12), spring + w * 0.76 * math.sin(math.pi * k / 12)) for k in range(13)]
    near, far = -y / DOWN, -y / DOWN + u(deep)
    stone = kit.hue(P.LIME_PLAIN, second=P.LIME_DARK, blocks=(0.34, 0.17, P.CARVED, 0), mottle=0.14, grain=14, worn=0.5, vary=0)
    if whole > 0.9:
        half += 0.6  # into its neighbor, so no light shows between them
        ragged = [(x + half, top), (x - half, top)]
        s.use(stone).slab([(u(a), z(b)) for a, b in [(x - half, foot), (x - w, foot), *arc, (x + w, foot), (x + half, foot), *ragged]], near, far)
        s.use(kit.hue(P.LIME_PLAIN, worn=0.6, vary=0)).box((u(x), (near + far) / 2 - 0.02, z(top + 3)), (u(2 * half + 1), far - near + 0.12, z(8)), 0.02)
        return
    # Only its piers, each broken off at a height of its own.
    for side in (-1, 1):
        a, b = sorted((x + side * half, x + side * w))
        up = foot + (top - foot) * whole * float(r.uniform(0.75, 1.15))
        if up - foot < 6:
            continue
        step = float(r.uniform(4, 9)) * (1 if r.random() < 0.5 else -1)
        mid = a + (b - a) * float(r.uniform(0.4, 0.6))
        crest = [(b, up), (mid, up + 1), (mid, up + step), (a, up + step - 1)]
        s.use(stone).slab([(u(p), z(q)) for p, q in [(a, foot), (b, foot), *crest]], near, far)


def arcade():
    """The arches over the last row of seats, half of them down."""
    y = -3 - WALK - ROWS * SEAT
    foot = WALL + ROWS * RISE - 6
    s, wide = kit.Shape("arcade"), (LAST - FIRST) / len(BAYS)
    for k, whole in enumerate(BAYS):
        bay(s, FIRST + wide * (k + 0.5), wide / 2, wide * 0.31, foot, foot + 34, foot + 72, y, 30, whole, 40 + k)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def horn(s, x, y, up, r, side):
    """A ram's great horn in stone and gilt: one curl and a half, thick at its root."""
    a, b, c = at(x, y, up)
    t = np.linspace(0, 1, 46)
    turn = 0.35 + 9.0 * t
    out = r / 100 * (1 - 0.74 * t)
    path = [(a + side * o * math.cos(q), b - 0.10 - 0.20 * float(v), c + o * math.sin(q)) for o, q, v in zip(out, turn, t)]
    # Ridges run round it all the way.
    thick = r / 100 * 0.33 * (1 - 0.72 * t) * (1 + 0.10 * np.sin(t * 70))
    s.tube(path, thick.tolist(), 12)


def gate():
    """The ram's gate in the middle of the wall: a dark arch, and over it the horns."""
    y, half = 1.5, 72
    s = kit.Shape("gate")
    stone = kit.hue(P.LIME_PLAIN, second=P.LIME_DARK, blocks=(0.40, 0.20, P.CARVED, 0), mottle=0.14, grain=14, worn=0.5, vary=0)
    arc = [(GATE - 33 * math.cos(math.pi * k / 16), 34 + 25 * math.sin(math.pi * k / 16)) for k in range(17)]
    line = [(GATE - half, 0), (GATE - 33, 0), *arc, (GATE + 33, 0), (GATE + half, 0), (GATE + half, 82), (GATE + 26, 96), (GATE - 26, 96), (GATE - half, 82)]
    near = -y / DOWN
    s.use(stone).slab([(a / 100, b / UP) for a, b in line], near, near + 0.75)
    s.use(kit.hue(P.HOLLOW, mottle=0.1, worn=0, vary=0)).box((GATE / 100, near + 0.5, 32 / UP), (0.76, 0.1, 64 / UP), 0.0)
    # The stones of the arch, its keystone proud.
    s.use(kit.hue(P.LIME_PLAIN, worn=0.6, vary=0))
    for k in range(11):
        t0, t1 = (math.pi * (k + e) / 11 for e in (0.05, 0.95))
        far = 46 if k == 5 else 43
        ring = [(GATE - q * math.cos(t), 34 + q * 0.76 * math.sin(t)) for q, t in ((33, t0), (far, t0), (far, t1), (33, t1))]
        s.slab([(a / 100, b / UP) for a, b in ring], near - (0.07 if k == 5 else 0.045), near + 0.02)
    s.box((GATE / 100, near + 0.3, 84 / UP), (1.52, 0.9, 7 / UP), 0.02)
    # Bars, drawn half up.
    s.use(kit.hue(P.WOOD, worn=0.5, vary=0))
    for k in range(6):
        s.box(((GATE - 27.5 + 11 * k) / 100, near + 0.30, 44 / UP), (0.045, 0.04, 34 / UP), 0.004)
    for up in (32, 46):
        s.box((GATE / 100, near + 0.28, up / UP), (0.66, 0.03, 0.035), 0.004)
    s.use(kit.hue(P.GOLD, second=P.GOLD_DARK, grain=9, worn=0.6, vary=0, rough=0.45, metal=0.15))
    for side in (-1, 1):
        horn(s, GATE + side * 47, y, 74, 33, side)
    s.use(kit.hue(P.AMBER, second=P.AMBER_LIT, worn=0.7, vary=0, rough=0.25, mottle=0.1, glow=0.15))
    s.crystal((GATE / 100, near + 0.05, 92 / UP), 0.10, 0.40, (0.1, 0, 0.3), 6)
    for side in (-1, 1):
        s.crystal(((GATE + side * 9) / 100, near + 0.03, 92 / UP), 0.07, 0.26, (0.1, side * 0.5, 0.3), 6)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def banner(s, x, y, top, wide, long):
    """Teal cloth hung from a rod, its foot cut to two points, blown a little."""
    a, b, c = at(x, y, top)
    w, h = wide / 100, long / UP
    rows = []
    for v in np.linspace(0, 1, 16):
        row = []
        for u in np.linspace(-0.5, 0.5, 13):
            low = h * (1 - 0.20 * (1 - abs(u) * 2))
            row.append((a + u * w, b - 0.035 - 0.022 * math.sin(u * 9 + v * 3) * (0.3 + v), c - low * v))
        rows.append(row)
    cloth = kit.hue(P.CLOTH, second=P.CLOTH_DARK, grain=20, worn=0, vary=0, mottle=0.12)
    line = kit.hue(P.CLOTH_LINE, worn=0, vary=0, mottle=0.08)
    s.use(cloth).sheet(rows, both=True)
    for u0, u1 in ((0, 2), (10, 12)):
        s.use(line).sheet([[(p[0], p[1] - 0.006, p[2]) for p in row[u0:u1 + 1]] for row in rows])
    # A horn's curl, sewn on.
    coil = [(a + 0.27 * w * (1 - 0.8 * t) * math.cos(8.6 * t + 2.4), b - 0.075, c - h * 0.42 + 0.27 * w * (1 - 0.8 * t) * math.sin(8.6 * t + 2.4)) for t in np.linspace(0, 1, 24)]
    s.use(line).tube(coil, np.linspace(0.035, 0.016, 24).tolist(), 6)
    s.use(kit.hue(P.WOOD, worn=0.2, vary=0)).tube([(a - w * 0.62, b - 0.03, c + 0.01), (a + w * 0.62, b - 0.03, c + 0.01)], 0.022, 7)


def cloths():
    s = kit.Shape("cloths")
    for x in (190, 470, 1130, 1410):
        banner(s, x, 2, WALL + 1, 44, 43)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def side(r, way):
    """The wall along one side, two blocks broad, its courses level: it comes
    down toward us in steps, each showing its front, to the fallen blocks."""
    edge = 800 + way * 803
    for tier, (wide, over) in enumerate(((46, 0), (52, 24))):
        x = edge + way * (wide / 2 + 47 * tier)
        y, n = -62.0, 0
        # How high each stretch stands; its front, course on course, lies in shade.
        for up, long in ((52, 116), (35, 116), (18, 116)) if tier == 0 else ((52, 128), (30, 128)):
            top, name = up + over, f"side{way}-{tier}-{n}"
            for k, (at_y, deep) in enumerate(pieces(r, y, y + long, 30, 42)):
                course(f"{name}-top-{k}", x, at_y + deep / 2, wide - 1, (deep - 1) / SQUASH, top - 6, top + float(r.uniform(-0.6, 0.6)), P.LIME if (n + k) % 2 else P.LIME_SHADE, shares=((1,), (1,), (3, 2), (1,), (2, 3))[(n + k) % 5], seed=1500 + 400 * (way > 0) + 150 * tier + 6 * n + k, cut=ROUGH)
            y += long
            many = max(1, round((top - 6) / 13))
            for c in range(many):
                course(f"{name}-front-{c}", x, y - 1.5, wide - 3, (long - 3) / SQUASH, (top - 6) * c / many, (top - 6) * (c + 1) / many, P.RISER, shares=((3, 2), (1, 1), (2, 3))[(n + c) % 3], seed=1700 + 400 * (way > 0) + 150 * tier + 6 * n + c, cut=PLAIN)
            n += 1
    # Past it lie the blocks that fell, one against the next, low enough to
    # see over: no way out is left where nobody can pass.
    for n, (y, w) in enumerate(pieces(r, 286, 884, 34, 58)):
        high = 13 + float(r.uniform(-3, 4))
        course(f"fallen{way}-{n}", edge + way * (17 + float(r.uniform(-3, 5))), y + w / 2, 30 + float(r.uniform(-3, 5)), (w + 2) / SQUASH, 0, high, P.LIME if n % 3 else P.LIME_SHADE, turn=float(r.uniform(-0.09, 0.09)), seed=2400 + 40 * (way > 0) + n, cut=ROUGH)
        # Here and there a second one came to rest on it.
        if n % 4 == 1:
            course(f"fallen{way}-{n}-on", edge + way * 19, y + w / 2 - 4, 24, (w - 14) / SQUASH, high - 1, high + 10, P.LIME, turn=float(r.uniform(-0.25, 0.25)), seed=2480 + 40 * (way > 0) + n, cut=ROUGH)


def tower(name, x, y, wide, tops, seed):
    """A corner tower: courses drawn in as they rise, the last ones half gone."""
    low = 0
    for k, top in enumerate(tops):
        w = wide - 5 * k
        shares = (4, 5, 3) if k % 2 else (3, 5, 4)
        gone = k == len(tops) - 1
        # Two rows deep, their joints apart, so its top shows laid blocks too.
        for row in range(2):
            course(f"{name}-{k}-{row}", x - (w * 0.16 if gone else 0), y - 2 * k - row * w * 0.45 * SQUASH, w * (0.62 if gone else 1), w * 0.45 - 1, low, top, P.OLD if k == 0 else P.LIME, shares=shares[row:row + 2] if gone else shares[::1 - 2 * row], seed=seed + 10 * k + 5 * row, cut=ROUGH)
        low = top - 0.5


def front(r):
    """The wall that holds the floor up toward us, down to the yard: its top is
    the floor's own edge, level with it and as dull, so nobody takes it for a
    step; its face lies in shade."""
    high = -YARD
    for k in range(3):
        low, top = YARD + high * k / 3, YARD + high * (k + 1) / 3 - (1.5 if k == 2 else 0)
        for n, (x, w) in enumerate(pieces(r, -60, 1660, 62, 132)):
            course(f"front-{k}-{n}", x, 903 + 2 * (2 - k), w - 1.2, 34, low, top, P.RIM if k == 2 else P.RISER, seed=3000 + 60 * k + n, cut=PLAIN)
    lines = []
    for x in (96, 128, 410, 432, 742, 1008, 1036, 1322, 1508, 1530):
        y, long = 905, float(r.uniform(18, 52))
        lines.append([(x + 3, y - 8, 1), (x, y + 3.5, -2), (x + float(r.uniform(-6, 6)), y + 6, -2 - long * 0.5), (x + float(r.uniform(-8, 8)), y + 8.5, -2 - long)])
    vines("front-vines", lines, 5, big=1.7)


def stand():
    r = np.random.default_rng(8)
    back(r)
    arcade()
    gate()
    cloths()
    frieze("wall-frieze-l", 250, 410, 1.2, 39, 11)
    frieze("wall-frieze-r", 1190, 1350, 1.2, 39, 11)
    for way in (-1, 1):
        side(r, way)
    tower("tower-l", -92, 6, 150, (28, 56, 84, 112, 134), 5000)
    tower("tower-r", 1692, 6, 150, (28, 56, 84, 108), 5100)
    front(r)
