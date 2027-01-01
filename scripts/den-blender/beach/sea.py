"""What the window looks out on: the sea two units below the hut's floor, a
far island, a sand islet with a palm and two gulls, a sailboat. Things on the
water are placed by where their waterline shows."""
import math

import comickit  # noqa: F401
import bpy
import clouds
import kit
import numpy as np
from kinds import GROUND, LITTLE, THING
from kit import TAU, Shape, hue, linear
from mathutils import Vector
from pictures import places
from room import EYE, FOCAL, HORIZON, MIDDLE

from . import palette as P

LEVEL = -2.0
CLOUD = (407.0, 243.0)
PALM = places("beach")["palm"]


def afloat(u, row):
    """The world's (x, y) of a place on the water, and how much of it one
    drawing unit takes there."""
    away = FOCAL * (EYE - LEVEL) / (row - HORIZON)
    return (u - MIDDLE) / FOCAL * away, away, away / FOCAL


def water():
    """Turquoise over the sand near us, deep blue toward the horizon. Its
    waves are the Lobby's own (lobby-dens/paint/beach.ts)."""
    rows = np.concatenate([np.linspace(432, 372, 40), [370.5, 369.6, 369.15]])
    stops = ((369, "#2d6d98"), (376, "#21648f"), (392, "#25779a"), (412, "#3a95a5"), (432, "#69b3ab"))
    at, colours = [r for r, _ in stops], np.array([linear(c)[:3] for _, c in stops])
    co, tint = [], []
    for row in rows:
        y = FOCAL * (EYE - LEVEL) / (row - HORIZON)
        for x in (-0.75, -0.1):
            co.append((x * y, y, LEVEL))
            tint.append([np.interp(row, at, colours[:, k]) for k in range(3)])
    n = len(rows)
    faces = np.array([(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n - 1)])
    kit.stand(kit.raw_mesh("sea", np.array(co), faces, kit.tinted("sea", rough=0.9), np.array(tint)), (0, 0, 0), index=GROUND)


def far_island():
    """Low hills in the haze."""
    s = Shape("far-island", 2)
    for u, wide, tall, colour in ((432, 34, 15, "#6fa58c"), (466, 40, 22, "#7bb091"), (498, 30, 13, "#6fa58c")):
        x, y, unit = afloat(u, 373.5)
        s.use(hue(colour, second="#5c937c", mottle=0.18, grain=0.05, worn=0, vary=0, bump=0))
        s.ball((x, y, LEVEL), 1, (wide * unit, 20 * unit, tall * unit), 4, 0.10)
    s.use(hue("#f0dcae", worn=0, vary=0, bump=0))
    x, y, unit = afloat(464, 374)
    s.ball((x, y - 10 * unit, LEVEL), 1, (62 * unit, 10 * unit, 2.2 * unit), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND)


def islet():
    """Sand with grass at its top, foam round it."""
    x, y, unit = afloat(PALM["x"], PALM["y"] + 5)
    s = Shape("islet", 3)
    s.use(hue("#ffffff", worn=0, vary=0, bump=0, mottle=0.02))
    s.lathe([(1.0, 0.0), (0.96, 0.012)], 60, close=True)
    s.v = [Vector((p.x * 80 * unit * (1 + 0.02 * math.sin(5 * math.atan2(p.y, p.x))), p.y * 44 * unit, p.z)) for p in s.v]
    s.use(P.sand()).ball((0, 0, -0.05), 1, (74 * unit, 38 * unit, 15 * unit), 5, 0.03)
    s.use(hue("#c9ab72", worn=0, vary=0)).ball((0, 0, -0.02), 1, (76.5 * unit, 40 * unit, 2.6 * unit), 4)
    kit.stand(s.mesh(), (x, y, LEVEL + 0.02), index=THING)
    g = Shape("islet-grass", 4)
    for k in range(70):
        a, q = g.rnd.uniform(0, TAU), g.rnd.uniform(0, 1) ** 0.5
        gx, gy = 30 * q * math.cos(a) - 4, 10 * q * math.sin(a)
        gz = 15 * math.sqrt(max(0.0, 1 - (gx / 74) ** 2 - (gy / 38) ** 2)) - 1.5
        lean = g.rnd.uniform(-3, 3)
        g.use(P.leaf(k % 3)).sheet([[(gx - 1.0, gy, gz), (gx + 1.0, gy, gz)], [(gx + lean * 0.4 - 0.7, gy, gz + 4), (gx + lean * 0.4 + 0.7, gy, gz + 4)], [(gx + lean, gy, gz + 7), (gx + lean + 0.1, gy, gz + 7)]], both=True)
    kit.stand(g.mesh(), (x, y, LEVEL + 0.02), unit, index=LITTLE)
    return x, y, unit


def _palm_top():
    """In the islet's own units from the palm's foot."""
    return Vector((20, 0, PALM["y"] - 14 - PALM["top"]))


def palm_trunk(x, y, unit):
    """It leans out over the water and stands still."""
    s = Shape("palm-trunk", 5)
    top = _palm_top()
    s.use(hue("#b08a5e", second="#8a6843", mottle=0.2, grain=3, bump=0.3, worn=0, vary=0))
    line = [Vector((top.x * u ** 1.7, 0, top.z * u - 2)) for u in np.linspace(0, 1.02, 14)]
    s.tube(line, [5.4 - 2.4 * k / 13 for k in range(14)], 12)
    s.use(hue("#7c5c3b", worn=0, vary=0))
    for u in np.linspace(0.08, 0.94, 15):
        p, q = Vector((top.x * u ** 1.7, 0, top.z * u - 2)), 5.4 - 2.4 * u
        s.tube([p - Vector((0, 0, 0.5)), p + Vector((0.1, 0, 0.5))], q * 1.05, 12)
    kit.stand(s.mesh(), (x, y, LEVEL + 14 * unit), unit, index=THING)


def palm_crown():
    """Its fronds, each a rib with long leaflets that hang; it rustles about
    the trunk's top, a picture alone."""
    x, y, unit = afloat(PALM["x"], PALM["y"] + 5)
    s = Shape("palm-crown", 6)
    for i in range(12):
        a = i * TAU / 12 + s.rnd.uniform(-0.12, 0.12)
        out, side = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0))
        long, rise = s.rnd.uniform(58, 72), s.rnd.uniform(0.75, 1.25) if i % 2 else s.rnd.uniform(0.10, 0.45)
        rib = [out * (long * (u - 0.12 * u ** 3)) + Vector((0, 0, long * (rise * u - (0.70 + rise * 0.50) * u ** 2.2))) for u in np.linspace(0, 1, 22)]
        s.use(P.leaf(i)).tube(rib, [1.3 - 0.05 * k for k in range(22)], 6)
        for k in range(2, 22):
            wide = 19 * math.sin(math.pi * min(1, 0.16 + 0.84 * k / 21)) ** 0.7 + 2.5
            way = (rib[k] - rib[k - 1]).normalized()
            for hand in (-1, 1):
                foot = rib[k]
                mid = foot + side * hand * wide * 0.55 + way * wide * 0.35 - Vector((0, 0, wide * 0.10))
                tip = foot + side * hand * wide * 0.85 + way * wide * 0.75 - Vector((0, 0, wide * 0.55))
                s.sheet([[foot - way * 1.0, foot + way * 1.0], [mid - way * 1.25, mid + way * 1.05], [tip, tip + way * 0.1]], both=True)
    s.use(hue("#7a4d2a", second="#5f3a1f", worn=0.2, vary=0))
    for dx, dy in ((-5, -4), (4.5, -5), (-0.5, -7)):
        s.ball((dx, dy, -7.5), 4.8, (1, 1, 1.08), 3)
    top = _palm_top() * unit
    kit.stand(s.mesh(), (x + top.x, y, LEVEL + 14 * unit + top.z), unit, index=THING)


def gulls(x, y, unit):
    """Two of them on the islet's sand (still: owner, 8 Dec)."""
    for u, row, way, k in ((34, 2, -1, 1.0), (49, 7, 1, 0.92)):
        s = Shape(f"gull{u}", u)
        s.use(P.plain("#e2893a", worn=0)).tube([(-0.8, 0, 0), (-0.8, 0, 3.4)], 0.45, 6)
        s.tube([(0.9, 0, 0), (0.9, 0, 3.4)], 0.45, 6)
        s.use(P.plain("#fdfcf6", worn=0)).ball((0, 0, 6.0), 1, (5.2, 3.0, 3.1), 3)
        s.ball((-4.6, 0, 9.6), 2.5, n=3).tube([(-3.2, 0, 7), (-4.4, 0, 9.4)], [2.4, 2.0], 10)
        s.use(P.plain("#9fb0c0", worn=0)).ball((1.6, -1.4, 6.9), 1, (4.8, 2.2, 1.9), 3)
        s.use(P.plain("#39424e", worn=0)).ball((6.2, -0.8, 7.1), 1, (2.2, 1.1, 0.8), 2)
        s.ball((-5.4, -2.0, 10.0), 0.55, n=2)
        s.use(P.plain("#f2b43c", worn=0)).tube([(-6.6, 0, 9.5), (-9.4, 0, 9.0)], [1.05, 0.25], 8)
        o = kit.stand(s.mesh(), (x + u * unit, y - (12 + row) * unit, LEVEL + (11.5 - row * 0.25) * unit), unit * k, index=THING)
        o.scale.x *= -way


def isle():
    """The islet and what stands on it, in front of the boat and the waves."""
    at = islet()
    palm_trunk(*at)
    gulls(*at)


def boat():
    """A little sailboat, with the paler water under it."""
    x, y, unit = afloat(440, 388)
    s = Shape("boat", 7)
    rows = []
    for u in np.linspace(-1, 1, 21):
        half, foot = 6.0 * (1 - abs(u) ** 2.4) ** 0.6 + 0.05, -2.0 + 3.4 * abs(u) ** 3
        rows.append([(u * 20, -half, 6.5 + 1.8 * u * u), (u * 18.5, -half * 0.75, 2.5), (u * 16, 0, foot)])
    s.use(P.plain("#d2503f", worn=0.1)).sheet(rows[::-1], both=True)
    s.use(P.plain("#fbf4e4", worn=0)).tube([(u * 20, -(6.0 * (1 - abs(u) ** 2.4) ** 0.6 + 0.3), 6.6 + 1.8 * u * u) for u in np.linspace(-1, 1, 21)], 0.75, 8)
    s.use(P.frame_wood()).tube([(0, 0, 4), (0, 0, 54)], [1.0, 0.7], 8)
    s.tube([(0.5, -0.5, 11), (18, -0.5, 10)], 0.6, 6)

    def sail(corner, tip, foot, belly):
        grid = []
        for v in np.linspace(0, 1, 9):
            a, b = Vector(corner).lerp(Vector(tip), v), Vector(foot).lerp(Vector(tip), v)
            grid.append([tuple(a.lerp(b, t) + Vector((0, -belly * math.sin(math.pi * t) * (1 - v) ** 0.5, 0))) for t in np.linspace(0, 1, 9)])
        s.sheet(grid, both=True)
    s.use(P.cloth("#fffaf0")), sail((1.2, 0, 12), (1.0, 0, 52), (18, 0, 11.5), 3)
    s.use(P.cloth("#f6c452")), sail((-1.4, 0, 12), (-1.0, 0, 46), (-17, 0, 9.5), 2.5)
    s.use(P.plain(P.HOT, worn=0)).slab([(0.4, 54), (0.4, 49.5), (8, 51.8)][::-1], -0.4, 0.4)
    kit.stand(s.mesh(), (x, y, LEVEL), unit, index=THING)


def cloud():
    """It crosses the window behind the palm: a picture alone, no shade."""
    clouds.cloud(4, 0, 0, 5.0, 19, 0.55)
    puff = bpy.context.scene.collection.objects[-1]
    away = 60.0
    puff.location = ((CLOUD[0] - MIDDLE) / FOCAL * away, away, EYE + (HORIZON - CLOUD[1]) / FOCAL * away)
    puff.scale = (0.66,) * 3
    puff.visible_shadow = puff.visible_diffuse = False


def build():
    water()
    far_island()
