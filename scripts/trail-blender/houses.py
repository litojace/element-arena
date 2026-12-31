"""Houses for any land: walls of boards or plaster, a tiled roof, doors and
windows, on the ground or on stilts. A land says how one is made (`Make`) and
how big (`Size`); its ridge runs along x, or toward us with `gable`.
"""
import math
from dataclasses import dataclass

from kit import hue


@dataclass(frozen=True)
class Size:
    wide: float
    deep: float
    wall: float
    roof: float
    lift: float = 0.0      # how high it stands on its stilts
    eaves: float = 0.07
    gable: bool = False    # its gable faces us
    vault: bool = False    # a barrel roof, its round end to us


@dataclass(frozen=True)
class Make:
    wall: object
    trim: object
    roof: object
    ridge: object
    door: object
    glass: object
    stilt: object = None
    boards: float = 0.075  # how wide a board is; 0: plaster
    tile: tuple = (0.085, 0.075)  # a tile's width, and how much of it shows


def house(s, size, make):
    """Its body and roof, standing on z = 0 with its front wall at -deep / 2."""
    w, d, z0, z1 = size.wide, size.deep, size.lift, size.lift + size.wall
    if size.lift:
        stilts(s, w, d, size.lift, make.stilt)
    s.use(make.wall).box((0, 0, (z0 + z1) / 2), (w - 0.02, d - 0.02, size.wall), 0.004)
    if make.boards:
        for face, long in ((0, w), (1, d), (3, d)):
            n = max(3, round(long / make.boards))
            for i in range(n):
                u = (i + 0.5) / n * long - long / 2
                x, y = on_wall(face, w, d, u, s.rnd.uniform(-0.002, 0.004))
                s.box((x, y, (z0 + z1) / 2), (long / n - 0.007, 0.018, size.wall), 0.004, (0, 0, face * math.pi / 2))
    s.use(make.trim)
    for sx in (-1, 1):
        s.box((sx * w / 2, -d / 2, (z0 + z1) / 2), (0.036, 0.036, size.wall), 0.006)
    s.box((0, -d / 2 - 0.006, z0 + 0.018), (w + 0.03, 0.035, 0.036), 0.006)
    (vault_roof if size.vault else gable_roof)(s, size, make)
    return s


def on_wall(face, w, d, u, out):
    """A point `u` along a wall (0 front, 1 right, 3 left), `out` from it."""
    return {0: (u, -d / 2 - out), 1: (w / 2 + out, u), 3: (-w / 2 - out, u)}[face]


def stilts(s, w, d, lift, material):
    s.use(material)
    for i in range(max(3, round(w / 0.28))):
        n = max(3, round(w / 0.28))
        for y in (-d / 2 + 0.05, d / 2 - 0.05):
            x = (i / (n - 1) - 0.5) * (w - 0.09)
            s.tube([(x + s.rnd.uniform(-0.01, 0.01), y, -0.12), (x, y, lift)], 0.024, 8)
    s.box((0, 0, lift - 0.022), (w + 0.06, d + 0.05, 0.036), 0.006)


def gable_roof(s, size, make):
    long, across = (size.deep, size.wide) if size.gable else (size.wide, size.deep)
    turn = math.pi / 2 if size.gable else 0.0
    z0 = size.lift + size.wall
    half, reach = across / 2, long / 2 + size.eaves
    slope = math.hypot(half, size.roof)
    ny, nz = size.roof / slope, half / slope       # out of the near slope
    down = size.eaves
    s.move(turn=(0, 0, turn))
    # the gable ends
    s.use(make.wall)
    for sx in (-1, 1):
        x = sx * (long / 2 - 0.012)
        tri = [(x, -half, z0), (x, half, z0), (x, 0, z0 + size.roof)]
        s.add(tri, [(0, 1, 2) if sx > 0 else (2, 1, 0)])
    # what the tiles lie on
    s.use(make.trim)
    for sy in (-1, 1):
        q = lambda v, up: (sy * half * (1 - v) + sy * ny * up, z0 + size.roof * v + nz * up)
        lo, hi = -down / slope, 1.0
        for x0, x1 in ((-reach, reach),):
            a, b, c, e = q(lo, -0.004), q(hi, -0.004), q(hi, 0.012), q(lo, 0.012)
            v = [(x, *p) for x in (x0, x1) for p in (a, b, c, e)]
            s.add(v, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 3, 7, 4), (3, 2, 6, 7), (1, 0, 4, 5)])
        for sx in (-1, 1):  # barge boards along the gable's edge
            a, b = q(lo, 0.004), q(hi, 0.004)
            s.tube([(sx * reach, a[0], a[1]), (sx * reach, b[0], b[1])], 0.017, 6)
    s.use(make.roof)
    tw, show = make.tile
    rows, cols = max(3, round((slope + down) / show)), max(4, round(2 * reach / tw))
    for sy in (-1, 1):
        lean = math.atan2(size.roof, half) * (1 if sy < 0 else -1)
        for j in range(rows):
            v = (j + 0.45) / rows * (1 + down / slope) - down / slope
            for i in range(cols + (j % 2)):
                x = -reach + (i + (0 if j % 2 else 0.5)) * 2 * reach / cols
                x = max(-reach + tw * 0.3, min(reach - tw * 0.3, x))
                up = 0.022 + s.rnd.uniform(0, 0.006)
                y, z = sy * half * (1 - v) + sy * ny * up, z0 + size.roof * v + nz * up
                s.box((x, y, z), (2 * reach / cols - 0.006, show * 1.25, 0.016), 0.005, (lean + (0.10 if sy < 0 else -0.10) * -1, 0, s.rnd.uniform(-0.03, 0.03)))
    s.use(make.ridge)
    n = max(4, round(2 * reach / 0.12))
    for i in range(n):
        s.tube([(-reach + 2 * reach * (i + u) / n, 0, z0 + size.roof + 0.022 + 0.006 * u) for u in (0.0, 1.06)], 0.028, 8)
    s.move()


def vault_roof(s, size, make):
    """Sheets of metal bent over in one curve, a seam between each two."""
    z0, half, y0, y1 = size.lift + size.wall, size.wide / 2 + size.eaves * 0.6, -size.deep / 2 - size.eaves, size.deep / 2 + size.eaves
    curve = lambda k, up=0.0: [(k * half * math.cos(a), z0 + up + k * size.roof * math.sin(a)) for a in [i * math.pi / 22 for i in range(23)]]
    s.use(make.wall).slab([(x * 0.95, z) for x, z in curve(0.97)], -size.deep / 2 + 0.004, size.deep / 2 - 0.004)
    bays = max(3, round((y1 - y0) / 0.20))
    for i in range(bays):
        a, b = (y0 + (y1 - y0) * (i + k) / bays for k in (0, 1))
        s.use(make.roof).sheet([[(x, y, z) for x, z in curve(1.0)] for y in (a, b)], both=True)
        s.use(make.ridge).tube([(x, a, z) for x, z in curve(1.006)], 0.011, 5)
    s.tube([(x, y0, z) for x, z in curve(1.0)], 0.024, 7)


def window(s, size, make, u, z, wide=0.15, tall=0.17, face=0, shutters=None, box=None, arch=False):
    """A window on a wall, its middle `u` along it and `z` up."""
    x, y = on_wall(face, size.wide, size.deep, u, 0.012)
    s.move((x, y, size.lift + z), (0, 0, {0: 0, 1: math.pi / 2, 3: -math.pi / 2}[face]))
    s.use(make.glass).box((0, 0.004, 0), (wide, 0.016, tall), 0.002)
    s.use(make.trim)
    for sx in (-1, 1):
        s.box((sx * wide / 2, -0.008, 0), (0.024, 0.028, tall + 0.03), 0.004)
    s.box((0, -0.008, tall / 2), (wide + 0.045, 0.034, 0.024), 0.004)
    s.box((0, -0.014, -tall / 2), (wide + 0.055, 0.046, 0.022), 0.004)
    s.box((0, -0.006, 0), (0.012, 0.014, tall), 0.002)
    s.box((0, -0.006, 0.01), (wide, 0.014, 0.012), 0.002)
    if arch:
        s.tube([(wide / 2 * math.cos(a), -0.008, tall / 2 + wide * 0.32 * math.sin(a)) for a in [k * math.pi / 8 for k in range(9)]], 0.012, 6)
    if shutters:
        s.use(shutters)
        for sx in (-1, 1):
            for k in range(3):
                s.box((sx * (wide / 2 + 0.042), -0.006, (k - 1) * tall / 3), (0.056, 0.016, tall / 3 - 0.006), 0.003)
    if box:
        s.use(hue("#8f6440", second="#553823", wood=True)).box((0, -0.040, -tall / 2 - 0.035), (wide + 0.03, 0.055, 0.045), 0.006)
        for i in range(9):
            s.use(hue("#5f8f42", worn=0) if i % 2 else hue(box, worn=0)).ball(((i / 8 - 0.5) * wide, -0.045 - 0.012 * (i % 3), -tall / 2 - 0.002 + 0.012 * (i % 2)), 0.021, n=1)
    s.move()


def door(s, size, make, u, wide=0.16, tall=0.27, step=None, face=0, arch=False):
    x, y = on_wall(face, size.wide, size.deep, u, 0.012)
    s.move((x, y, size.lift), (0, 0, {0: 0, 1: math.pi / 2, 3: -math.pi / 2}[face]))
    s.use(make.door)
    for i in range(3):
        s.box(((i - 1) * wide / 3, 0, tall / 2 + 0.01), (wide / 3 - 0.005, 0.024, tall), 0.003)
    s.use(make.trim)
    for sx in (-1, 1):
        s.box((sx * (wide / 2 + 0.010), -0.006, tall / 2 + 0.01), (0.024, 0.032, tall + 0.02), 0.004)
    s.box((0, -0.008, tall + 0.022), (wide + 0.06, 0.038, 0.026), 0.004)
    if arch:
        s.tube([(wide / 2 * math.cos(a), -0.008, tall + wide * 0.34 * math.sin(a)) for a in [k * math.pi / 8 for k in range(9)]], 0.013, 6)
    s.use(hue("#e8b63a", rough=0.35, metal=0.5)).ball((wide * 0.32, -0.018, tall * 0.48), 0.010, n=1)
    if step:
        s.use(step)
        n = max(1, round(size.lift / 0.07))
        for k in range(n):
            s.box((0, -0.05 - 0.055 * k, -size.lift * (k + 0.5) / n + 0.01), (wide + 0.08, 0.075, 0.024), 0.004)
    s.move()


def chimney(s, x, y, z, tall, material, cap, thick=0.11):
    s.use(material).box((x, y, z + tall / 2), (thick, thick, tall), 0.008)
    s.use(cap).box((x, y, z + tall), (thick * 1.3, thick * 1.3, 0.035), 0.008)
    s.box((x, y, z + tall + 0.035), (thick * 0.8, thick * 0.8, 0.05), 0.008)


def awning(s, size, u, z, wide, out, colours, posts=None):
    """Striped cloth over a window or a stall, its edge scalloped."""
    y = -size.deep / 2 - 0.01
    n = max(5, round(wide / 0.07)) | 1
    for i in range(n):
        x0, x1 = u - wide / 2 + wide * i / n, u - wide / 2 + wide * (i + 1) / n
        zt, zb = size.lift + z, size.lift + z - out * 0.55
        s.use(hue(colours[i % 2], mottle=0.06, worn=0.1, vary=0.02))
        s.sheet([[(x0, y - out, zb), (x1, y - out, zb)], [(x0, y - out * 0.5, (zt + zb) / 2 + 0.012), (x1, y - out * 0.5, (zt + zb) / 2 + 0.012)], [(x0, y, zt), (x1, y, zt)]])
        k = [(x0 + (x1 - x0) * (0.5 - 0.5 * math.cos(a)), y - out - 0.002, zb - 0.032 * math.sin(a)) for a in [j * math.pi / 6 for j in range(7)]]
        s.add(k, [tuple(range(7))])
