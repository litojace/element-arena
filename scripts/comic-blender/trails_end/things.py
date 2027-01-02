"""What stands at Trail's End that the trail map has no model of: the well, an
oak, dry stone walls and a field gate, sheep, a windmill, small farmhouses.
Made with the map's kit, in its Vale's materials. Each stands on z = 0 round
its own middle and faces us (-y).
"""
import math

import trailkit  # noqa: F401
import houses
import nature
from kit import TAU, Shape, hue, painted
from vale import palette as P
from vale.props import dark, grey, iron, rope, stone, wood

OAK_LEAVES = ("#587f38", "#7fa646", "#a6c65e")


def field_stone():
    return painted("field-stone", "#b9ab93", second="#98897a", moss="#8a9550", mossy=0.7, mottle=0.2, grain=16, bump=0.5, worn=0.35)


def well(seed=1):
    """A round well of cut stone under a shingled roof, its bucket on a rope
    that winds round the bar between the posts."""
    s = Shape("well", seed)
    R, H = 0.40, 0.46
    # courses of single stones, each a little its own way
    for j in range(4):
        n, z = 15, 0.055 + j * 0.108
        for i in range(n):
            a = (i + 0.5 * (j % 2)) * TAU / n
            s.use(stone(s.rnd.randrange(2)) if s.rnd.random() < 0.7 else field_stone())
            r = R + s.rnd.uniform(-0.008, 0.010)
            s.box((r * math.cos(a), r * math.sin(a), z), (0.13, TAU * R / n * 1.05, 0.103), 0.020, (0, 0, a + s.rnd.uniform(-0.04, 0.04)))
    for i in range(12):  # the coping
        a = i * TAU / 12
        s.use(stone(1)).box((R * math.cos(a), R * math.sin(a), H + 0.012), (0.21, TAU * R / 12 * 1.08, 0.07), 0.022, (0, 0, a))
    s.use(dark()).lathe([(R - 0.075, H - 0.10), (0.01, H - 0.10)], 28, close=False)
    s.use(field_stone())
    for i in range(13):  # its foot, bedded in small stones
        a = i * TAU / 13 + s.rnd.uniform(-0.15, 0.15)
        s.ball(((R + 0.12) * math.cos(a), (R + 0.12) * math.sin(a), 0.01), s.rnd.uniform(0.04, 0.075), (1.2, 1, 0.7), 2, 0.35)
    top = 1.26
    for sx in (-1, 1):
        s.use(wood()).box((sx * 0.42, 0, (H + top) / 2 - 0.06), (0.085, 0.10, top - H + 0.22), 0.014)
        for sy in (-1, 1):  # braces under the roof
            s.use(wood(2)).box((sx * 0.42, sy * 0.13, top - 0.10), (0.045, 0.045, 0.30), 0.008, (sy * -0.85, 0, 0))
    s.use(wood(1)).tube([(-0.50, 0, 0.93), (0.56, 0, 0.93)], 0.036, 10)
    s.use(iron()).tube([(0.56, 0, 0.93), (0.60, 0, 0.93), (0.60, -0.02, 0.80), (0.68, -0.02, 0.80)], 0.014, 6)
    s.use(rope())
    for i in range(7):  # the rope's turns on the bar
        x = -0.075 + i * 0.025
        s.tube([(x + 0.02 * k / 12, 0.047 * math.cos(k * TAU / 12), 0.93 + 0.047 * math.sin(k * TAU / 12)) for k in range(13)], 0.012, 5)
    s.tube([(-0.075, -0.047, 0.93), (-0.075, -0.047, 0.71)], 0.010, 6)
    s.use(wood(1)).lathe([(0.062, 0.50), (0.082, 0.66), (0.070, 0.66), (0.066, 0.60), (0.005, 0.60)], 16, (-0.075, -0.047, 0), close=False)
    s.use(iron())
    for z, r in ((0.53, 0.069), (0.63, 0.081)):
        s.lathe([(r, z - 0.010), (r + 0.004, z), (r, z + 0.010)], 16, (-0.075, -0.047, 0), close=False)
    s.tube([(-0.075 + 0.078 * math.cos(k * math.pi / 10), -0.047, 0.655 + 0.062 * math.sin(k * math.pi / 10)) for k in range(11)], 0.007, 5)
    s.use(wood(2)).box((0, 0, top), (1.10, 0.07, 0.07), 0.01)
    make = houses.Make(wall=wood(1), trim=wood(2), roof=hue("#b5583a", second="#d07a4e", mottle=0.2, grain=18, worn=0.35), ridge=hue("#9a4a33", worn=0.3), door=wood(), glass=dark())
    houses.gable_roof(s, houses.Size(wide=0.98, deep=0.80, wall=top, roof=0.36, eaves=0.09), make)
    return s.mesh()


def oak(seed=4, tall=2.7):
    """An old oak: a thick trunk on its roots, boughs that fork, and a crown
    in cushions with sky between them."""
    s = Shape("oak", seed)
    r, leaf = s.rnd, nature.leaves(OAK_LEAVES)
    bark = painted("oak-bark", "#76543a", second="#4a3022", wood=True, bump=0.9, worn=0.15)
    s.use(bark).tube([(0, 0, -0.1), (0.02, 0, 0.12), (-0.03, 0, 0.55), (0.03, 0, 0.95), (0.0, 0, 1.25)], [0.24, 0.165, 0.130, 0.125, 0.10], 14)
    for i in range(7):
        a = i * TAU / 7 + r.uniform(-0.2, 0.2)
        s.tube([(0.10 * math.cos(a), 0.10 * math.sin(a), 0.20), (0.24 * math.cos(a), 0.24 * math.sin(a), 0.04), (0.40 * math.cos(a), 0.40 * math.sin(a), -0.05)], [0.075, 0.050, 0.015], 7)
    bough = lambda x, y, z, thick: s.use(bark).tube([(0.0, 0, 1.0 + 0.1 * (z - 1.6)), (x * 0.45, y * 0.45, (1.15 + z) / 2 - 0.02), (x * 0.9, y * 0.9, z)], [thick, thick * 0.65, thick * 0.3], 7)
    middle, room = 1.93, (0.98, 0.84, 0.74)
    s.use(leaf[0]).ball((0, 0, middle), 0.66, (1.0, 0.85, 0.72), 4, 0.35)  # the shade within
    for i in range(9):
        a = i * TAU / 9 + r.uniform(-0.2, 0.2)
        bough(0.72 * math.cos(a), 0.60 * math.sin(a), 1.62 + 0.3 * (i % 3), 0.06)
    for i in range(74):  # cushions of leaves all round it, evenly spread
        up = 1 - 1.62 * (i + 0.5) / 74
        a, flat = i * 2.39996 + r.uniform(-0.25, 0.25), math.sqrt(1 - up * up)
        out = r.uniform(0.78, 1.0)
        at = (room[0] * out * flat * math.cos(a), room[1] * out * flat * math.sin(a), middle + room[2] * out * up)
        q = r.uniform(0.15, 0.24)
        light = leaf if up > -0.1 else (leaf[0], leaf[0], leaf[1])
        nature.leafy(s, at, q, light, (1.1, 1.0, 0.72), int(5200 * q * q), (0.050, 0.080), -0.5)
    return s.mesh()


def wall(name, line, tall, thick=0.17, size=0.15, seed=1):
    """A dry stone wall along points (x, y, z): courses of rough stones, a row
    of upright ones on top."""
    s = Shape(name, seed)
    r, mats = s.rnd, (field_stone(), grey(), stone(0))
    courses = max(1, round(tall / (size * 0.62)))
    for (x0, y0, z0), (x1, y1, z1) in zip(line, line[1:]):
        long, turn = math.hypot(x1 - x0, y1 - y0), math.atan2(y1 - y0, x1 - x0)
        n = max(1, round(long / size))
        for j in range(courses + 1):
            cope = j == courses
            for i in range(n):
                u = (i + (0.5 if j % 2 else 0.0) + r.uniform(-0.1, 0.1)) / n
                x, y, z = x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u
                s.use(mats[0 if r.random() < 0.6 else r.randrange(3)])
                w, h = long / n * r.uniform(0.75, 1.35), tall / courses * r.uniform(1.0, 1.25)
                up = (j + 0.45) * tall / courses + r.uniform(-0.01, 0.01)
                if cope:
                    w, h, up = w * 0.62, h * 1.25, tall + h * 0.28
                    s.box((x, y, z + up), (w, thick * 1.1, h), 0.025, (r.uniform(-0.08, 0.08), r.uniform(-0.28, 0.28), turn))
                    continue
                s.box((x, y, z + up), (w, thick * r.uniform(0.9, 1.1), h), 0.024, (r.uniform(-0.05, 0.05), r.uniform(-0.07, 0.07), turn + r.uniform(-0.08, 0.08)))
    return s.mesh()


def field_gate(wide, tall=0.46, seed=1, posts=True, leaf=True):
    """A five-barred gate, shut, hung on the left one of its two posts; or only
    its posts, or only its leaf, to stand it open."""
    s = Shape("field-gate", seed)
    h = wide / 2
    for sx in (-1, 1) if posts else ():
        s.use(wood()).tube([(sx * h, 0, -0.1), (sx * h, 0, tall + 0.13)], [0.058, 0.050], 10)
        s.lathe([(0.050, 0), (0.004, 0.05)], 10, (sx * h, 0, tall + 0.13))
    if not leaf:
        return s.mesh()
    for i in range(5):
        z = 0.08 + i * (tall - 0.10) / 4
        s.use(wood(1)).box((0, -0.01, z + s.rnd.uniform(-0.004, 0.004)), (wide - 0.13, 0.026, 0.046), 0.007)
    s.use(wood())
    for x in (-h + 0.09, h - 0.09):
        s.box((x, -0.016, tall / 2), (0.05, 0.034, tall), 0.008)
    a = math.atan2(tall - 0.1, wide - 0.22)
    s.box((0, -0.034, tall / 2), (math.hypot(tall - 0.1, wide - 0.22), 0.022, 0.044), 0.007, (0, -a, 0))
    s.use(iron())
    for z in (0.12, tall - 0.06):
        s.box((-h + 0.06, -0.045, z), (0.14, 0.016, 0.030), 0.004)
    s.tube([(h - 0.09, -0.045, tall * 0.7), (h - 0.0, -0.062, tall * 0.7)], 0.011, 6)
    return s.mesh()


def sheep(seed=1, grazing=False):
    """A woolly sheep in profile, facing right: curls all over, a pale muzzle
    on a tan face, two ears, four short legs under it."""
    s = Shape("sheep", seed)
    r = s.rnd
    wool = hue("#fbf1dd", second="#e8d8bd", mottle=0.08, grain=34, bump=0.5, worn=0, vary=0.03)
    face = hue("#c79a78", second="#a87c60", mottle=0.08, worn=0.1)
    hoof = hue("#5a4238", worn=0.1)
    for x, y in ((-0.13, -0.07), (0.12, -0.07), (-0.10, 0.07), (0.15, 0.07)):
        s.use(face).tube([(x, y, 0.20), (x, y, 0.03)], [0.030, 0.024], 8)
        s.use(hoof).tube([(x, y, 0.045), (x, y, -0.01)], [0.028, 0.030], 8)
    s.use(wool).ball((0, 0, 0.29), 0.2, (1.22, 0.82, 0.80), 3, 0.1)
    for _ in range(110):
        a, up = r.uniform(0, TAU), r.uniform(-0.55, 1)
        flat = math.sqrt(1 - up * up)
        s.ball((0.235 * flat * math.cos(a), 0.155 * flat * math.sin(a), 0.29 + 0.155 * up), r.uniform(0.032, 0.050), n=1)
    hx, hz = (0.31, 0.17) if grazing else (0.30, 0.42)
    s.ball((hx - 0.085, 0, (hz + 0.33) / 2), 0.095, (1, 0.9, 1), 2, 0.1)
    s.use(face).ball((hx, 0, hz), 0.07, (1.25, 0.82, 0.86) if not grazing else (0.95, 0.82, 1.2), 3)
    s.use(wool)
    for i in range(6):
        s.ball((hx - 0.045 + 0.018 * i * 0.6, 0.03 * math.sin(i * 2.1), hz + 0.060), 0.030, n=1)
    s.use(face)
    for sy in (-1, 1):  # both ears stand out sideways, the far one seen over the brow
        s.ball((hx - 0.050 + (0.012 if sy > 0 else 0), sy * 0.082, hz + 0.034 + (0.022 if sy > 0 else 0)), 0.034, (0.7, 1.5, 0.55), 2)
    s.use(hue("#f0d3b4", worn=0, mottle=0)).ball((hx + (0.062 if not grazing else 0.022), 0, hz - (0.018 if not grazing else 0.062)), 0.042, (0.9, 0.95, 0.8), 3)  # its pale muzzle
    ink, gleam = hue("#3a2a26", rough=0.3, worn=0), hue("#fffaf0", worn=0, mottle=0)
    ex, ez = (hx + 0.022, hz + 0.020) if not grazing else (hx - 0.012, hz + 0.022)
    s.use(ink).ball((ex, -0.054, ez), 0.0165, (1, 0.5, 1.15), 2)
    s.use(gleam).ball((ex + 0.005, -0.0625, ez + 0.007), 0.0055, n=1)
    mx, mz = (hx + 0.082, hz - 0.012) if not grazing else (hx + 0.034, hz - 0.080)
    s.use(ink).ball((mx, -0.028, mz), 0.0075, n=1)
    s.tube([(mx - 0.004, -0.030, mz - 0.018), (mx - 0.018, -0.037, mz - 0.024), (mx - 0.032, -0.037, mz - 0.019)], 0.0035, 5)
    return s.mesh()


def windmill(seed=1):
    """A stone tower mill, its cap and four latticed sails turned to us."""
    s = Shape("windmill", seed)
    s.use(painted("mill-wall", "#ead9b8", second="#d6bf95", blocks=(0.16, 0.08, P.STONE_JOINT, 0.36), mottle=0.12, worn=0.3, vary=0))
    s.lathe([(0.40, -0.1), (0.38, 0.1), (0.27, 1.12), (0.27, 1.15)], 28)
    s.use(wood(2)).lathe([(0.30, 1.13), (0.31, 1.17), (0.29, 1.20)], 28)
    s.use(hue("#b5583a", second="#8f4430", mottle=0.18, worn=0.25)).lathe([(0.305, 1.19), (0.24, 1.36), (0.12, 1.48), (0.01, 1.52)], 24)
    s.use(wood(2)).box((0, -0.375, 0.17), (0.17, 0.05, 0.34), 0.01)
    s.use(dark())
    for z, y in ((0.60, -0.335), (0.90, -0.300)):
        s.box((0, y, z), (0.09, 0.03, 0.12), 0.008)
    hub = (0, -0.42, 1.27)
    s.use(wood(2)).tube([(0, -0.2, 1.27), hub], 0.035, 8)
    s.ball(hub, 0.055, n=2)
    for i in range(4):
        a = 0.42 + i * TAU / 4
        ca, sa = math.cos(a), math.sin(a)
        p = lambda out, side, y=0.0: (hub[0] + ca * out - sa * side, hub[1] + y, hub[2] + sa * out + ca * side)
        s.use(wood(2)).tube([p(0, 0), p(0.92, 0)], [0.022, 0.014], 6)
        s.use(hue(P.CREAM, mottle=0.08, worn=0.1)).sheet([[p(0.20, 0.02, 0.012), p(0.90, 0.02, 0.012)], [p(0.20, 0.17, 0.012), p(0.90, 0.17, 0.012)]], both=True)
        s.use(wood(1))
        for k in range(7):
            s.tube([p(0.20 + 0.70 * k / 6, 0, -0.004), p(0.20 + 0.70 * k / 6, 0.175, -0.004)], 0.008, 4)
        s.tube([p(0.20, 0.175, -0.004), p(0.90, 0.175, -0.004)], 0.008, 4)
    return s.mesh()


def farmhouse(seed=1):
    """A small plastered house under a red roof."""
    s = Shape("farmhouse", seed)
    size = houses.Size(wide=(0.86, 0.72, 0.95)[seed % 3], deep=0.56, wall=0.40, roof=0.34)
    make = houses.Make(wall=hue("#f0dfbd", second="#dcc49a", mottle=0.12, grain=20, worn=0.2), trim=wood(2), roof=hue("#b9593b", second="#d17f55", mottle=0.2, worn=0.3), ridge=hue("#96452f", worn=0.3), door=wood(), glass=dark(), boards=0)
    houses.house(s, size, make)
    houses.door(s, size, make, -0.14)
    houses.window(s, size, make, 0.19, 0.24)
    houses.chimney(s, size.wide * 0.27, 0.05, size.wall + 0.16, 0.30, field_stone(), stone(1))
    return s.mesh()
