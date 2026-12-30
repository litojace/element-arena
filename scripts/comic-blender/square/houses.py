"""Pillarfoot's stone houses close to: single stones, a tiled roof, an arched
door, shuttered windows with flowers under them. Each is made twice: awake,
its door and shutters open, and asleep, everything shut."""
import math
from dataclasses import dataclass

import trailkit  # noqa: F401
import houses
import kit
from vale.props import dark, stone, wood

from roofing import tiled_roof
from stonework import courses, mortar, trim
from trails_end.things import field_stone


@dataclass(frozen=True)
class House:
    """One house: where it stands (across, away), how it is turned, how big,
    and the colors of its roof and its painted wood."""
    unit: float
    away: float
    turn: float
    wide: float
    wall: float
    roof: float
    seed: int
    tiles: str
    paint: str
    deep: float = 0.95
    open: bool = True


RED, RUST = "#b5583a", "#a5563f"
BLUE, GREEN, TERRACOTTA, TEAL = "#6d86b0", "#7f9a62", "#b8694f", "#5f8f84"
HOUSES = (
    House(1262, 20.4, 0.10, 1.42, 0.88, 0.62, 3, RED, TEAL),
    House(2380, 20.6, -0.10, 1.38, 0.86, 0.60, 4, RUST, TERRACOTTA),
    House(958, 13.4, 0.22, 1.32, 0.90, 0.62, 5, RUST, BLUE),
    House(2690, 13.5, -0.22, 1.32, 0.88, 0.60, 6, RED, GREEN),
    House(480, 8.3, 0.30, 1.26, 0.92, 0.62, 7, RED, TERRACOTTA),
    House(3140, 8.4, -0.30, 1.24, 0.90, 0.60, 8, RUST, TEAL, open=False),
)
DOOR_HALF, DOOR_SPRING = 0.155, 0.42


def leaf(s, colour):
    """The door's leaf, hung on its left post."""
    s.use(kit.timber(colour, worn=0.3))
    n, w, h = 4, DOOR_HALF * 2, DOOR_SPRING
    top = lambda x: h + math.sqrt(max(0.0, DOOR_HALF ** 2 - (x - DOOR_HALF) ** 2))
    for i in range(n):
        a, b = w * i / n + 0.004, w * (i + 1) / n - 0.004
        s.slab([(a, 0.02), (b, 0.02), (b, top(b)), ((a + b) / 2, top((a + b) / 2)), (a, top(a))], -0.014, 0.014)
    s.use(kit.painted("door-iron", "#4f4a56", rough=0.5, metal=0.4))
    for z in (0.12, 0.38):
        s.box((w * 0.36, -0.019, z), (w * 0.66, 0.010, 0.026), 0.003)
    s.use(kit.painted("vale-gold", "#f2c14a", rough=0.35, metal=0.5, worn=0.4))
    for side in (-1, 1):
        s.ball((w * 0.84, side * 0.026, 0.27), 0.014, n=2)


def doorway(s, o, open_, y):
    """Its opening: a ring of cut stones, the warm dark of the hall behind."""
    s.move((0, 0, 0))
    s.use(kit.painted("hall", "#6b4630", second="#3f2a22", glow=0.10, worn=0)).sheet([[(-0.24, y + 0.14, 0), (0.24, y + 0.14, 0)], [(-0.24, y + 0.14, 0.66), (0.24, y + 0.14, 0.66)]])
    n = 9
    for i in range(n):
        t0, t1 = math.pi * (i + 0.05) / n, math.pi * (i + 0.95) / n
        s.use(trim() if i % 2 == 0 else stone(1))
        r0, r1, d = DOOR_HALF, DOOR_HALF + 0.085, y - 0.045
        ring = [(-r * math.cos(t), DOOR_SPRING + r * math.sin(t)) for r, t in ((r0, t0), (r1, t0), (r1, t1), (r0, t1))]
        v = [(u, d, z) for u, z in ring] + [(u, y + 0.14, z) for u, z in ring]
        s.add(v, [(0, 1, 2, 3), (1, 0, 4, 5), (2, 1, 5, 6), (3, 2, 6, 7), (0, 3, 7, 4)])
    for side in (-1, 1):
        for j in range(3):
            w = 0.085 if j % 2 else 0.105
            s.use(stone(1) if j % 2 else trim()).box((side * (DOOR_HALF + w / 2), y + 0.045, DOOR_SPRING * (j + 0.5) / 3), (w, 0.19, DOOR_SPRING / 3 - 0.008), 0.010)
    s.use(field_stone()).box((0, y - 0.10, 0.012), (0.50, 0.26, 0.05), 0.014)  # its step
    if open_:  # swung out, short of the window's flowers
        s.move((-DOOR_HALF, y - 0.055, 0.03), (0, 0, -math.pi + 1.2))
    else:
        s.move((-DOOR_HALF, y + 0.05, 0.03))
    leaf(s, o.paint)
    s.move()


def window(s, o, u, z, open_, y, wide=0.17, tall=0.25):
    s.use(dark()).box((u, y - 0.024, z), (wide, 0.03, tall), 0.002)
    if open_:
        s.use(kit.painted("lit-pane", "#e9c98d", second="#c99c62", glow=0.10, worn=0, mottle=0.3)).box((u, y - 0.034, z), (wide - 0.05, 0.02, tall - 0.05), 0.002)
    s.use(wood(2))
    for sx in (-1, 0, 1):
        s.box((u + sx * wide / 2, y - 0.045, z), (0.020 if sx else 0.012, 0.03, tall + 0.02), 0.004)
    for sz in (-1, 0.1, 1):
        s.box((u, y - 0.045, z + sz * tall / 2), (wide + 0.02, 0.03, 0.012 if sz == 0.1 else 0.022), 0.004)
    s.use(trim()).box((u, y - 0.05, z + tall / 2 + 0.045), (wide + 0.12, 0.09, 0.055), 0.010)
    s.box((u, y - 0.06, z - tall / 2 - 0.032), (wide + 0.12, 0.11, 0.040), 0.010)
    slat = kit.hue(o.paint, worn=0.3, mottle=0.14)
    for sx in (-1, 1):  # its shutters, folded back or shut
        half = wide / 2
        s.move((u + sx * half, y - 0.055, z), (0, 0, sx * -0.20 if open_ else 0))
        m = sx * half / 2 * (1 if open_ else -1)
        s.use(slat)
        for k in range(7):
            s.box((m, 0, (k - 3) * tall / 7), (half - 0.012, 0.016, tall / 7 + 0.002), 0.003, (0.35, 0, 0))
        for e in (-1, 1):
            s.box((m + e * (half / 2 - 0.006), -0.002, 0), (0.014, 0.024, tall), 0.003)
        s.move()
    s.use(kit.timber("#8f6440", "#553823")).box((u, y - 0.12, z - tall / 2 - 0.035), (wide + 0.06, 0.085, 0.070), 0.008)
    for i in range(16):  # flowers in the box
        s.use(kit.hue("#5f8f42", worn=0)).ball((u + s.rnd.uniform(-0.5, 0.5) * (wide + 0.03), y - 0.12 - s.rnd.uniform(0, 0.045), z - tall / 2 + 0.006), 0.024, n=1)
    for i in range(11):
        s.use(kit.hue(("#e86f6a", "#f7e2ee", "#f2c14a")[(i + o.seed) % 3], worn=0)).ball((u + s.rnd.uniform(-0.5, 0.5) * (wide + 0.04), y - 0.13 - s.rnd.uniform(0, 0.05), z - tall / 2 + s.rnd.uniform(0.015, 0.045)), 0.016, n=1)


def build(o, awake):
    """The house on z = 0, its front at -deep / 2."""
    s = kit.Shape(f"house{o.seed}", o.seed)  # one name for both, so that they get the same stones
    w, d, y = o.wide, o.deep, -o.deep / 2
    # behind the stones: mortar, the doorway left out of the front
    reach = DOOR_HALF + 0.07
    s.use(mortar())
    for a, b, z0 in ((-w / 2, -reach, 0), (reach, w / 2, 0), (-reach, reach, DOOR_SPRING + reach)):
        s.sheet([[(a, y, z0), (b, y, z0)], [(a, y, o.wall), (b, y, o.wall)]], smooth=False)
    s.box((0, 0.10, o.wall / 2), (w - 0.02, d - 0.24, o.wall), 0.004)

    def cut(z):
        r = reach
        return (-r, r) if z < DOOR_SPRING + r * 0.75 else None

    old = lambda x, z: 0.45 if z < 0.2 else 0.18
    size = (0.21, 0.105)
    courses(s, -w / 2, w / 2, 0, o.wall, y, size, cut=cut, old=old, deep=0.09)
    for turn in (-1, 1):  # its two sides
        s.move(turn=(0, 0, turn * math.pi / 2))
        courses(s, -d / 2, d / 2, 0, o.wall, -w / 2, size, old=old, deep=0.09)
        s.move()
    doorway(s, o, awake and o.open, y)
    for u in (-1, 1):
        window(s, o, u * (DOOR_HALF + w / 2) / 2 * 1.06, 0.50, awake, y - 0.03)
    make = houses.Make(wall=field_stone(), trim=wood(2), roof=kit.hue(o.tiles, second="#cf7a50", mottle=0.24, grain=18, worn=0.3), ridge=kit.hue("#96452f", worn=0.3), door=wood(), glass=dark(), tile=(0.125, 0.105))
    tiled_roof(s, houses.Size(wide=w, deep=d + 0.06, wall=o.wall, roof=o.roof, eaves=0.10), make, older=kit.hue("#8f4634", second=o.tiles, mottle=0.3, grain=18, worn=0.2))
    houses.chimney(s, w * (0.27 if o.unit > 1800 else -0.27), 0.10, o.wall + o.roof * 0.55, 0.46, field_stone(), trim(), thick=0.17)
    return s.mesh()


