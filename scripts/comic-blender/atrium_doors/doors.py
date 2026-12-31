"""The whole of it (atrium-doors)."""
import math

import trailkit  # noqa: F401
import bpy
import kit
import marblework
from glass_town import potted
from glass_town.bronze_door import bronze, panel
from glass_town.stone import bands, cream, polished, rose, slabs, _seam
from kinds import LAMP, LITTLE, THING
from kit import Shape, hue
from lantern_yard.lamps import glow
from promenade.props import gilt, sunburst

import promenade_plan as plan
from promenade_hours import DOORS

from .views import AWAY, BACK, K, PANEL, foot, wall

TOP, SILL, LEAF, GAP, JAMB = 112, 706, 262, 30, 74
COLUMNS, PALMS = (-1290, -470, 470, 1290), (-880, 880)
THICK = 0.10


def wall_blocks():
    s = Shape("wall", 3)
    for row in range(6):
        for i in range(-6, 6):
            u0 = i * 430 + (215 if row % 2 else 0)
            (x0, z1), (x1, z0) = wall(u0, 748 - (row + 1) * 149), wall(u0 + 430, 748 - row * 149)
            s.use(polished(s.rnd.randrange(3))).box(((x0 + x1) / 2, AWAY + 0.15, (z0 + z1) / 2), (x1 - x0 - 0.008, 0.30, z1 - z0 - 0.008), 0.014)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def box(s, off0, off1, r0, r1, out, chamfer=0.012):
    (x0, z1), (x1, z0) = wall(off0, r0), wall(off1, r1)
    s.box(((x0 + x1) / 2, AWAY - out / 2 + 0.01, (z0 + z1) / 2), (x1 - x0, out + 0.02, z1 - z0), chamfer)


def doorcase():
    s, half = Shape("doorcase", 5), LEAF + GAP
    for side in (-1, 1):
        a, b = sorted((side * half, side * (half + JAMB)))
        s.use(polished(1))
        box(s, a, b, TOP, SILL, 0.22)
        a, b = sorted((side * (half + 14), side * (half + JAMB - 14)))
        s.use(polished(2))
        box(s, a, b, TOP + 16, SILL - 24, 0.25)
    s.use(polished(0))
    box(s, -half - JAMB - 22, half + JAMB + 22, TOP - JAMB, TOP, 0.28, 0.02)
    s.use(gilt())
    box(s, -half - JAMB - 30, half + JAMB + 30, TOP - JAMB - 16, TOP - JAMB, 0.32)
    x, z = wall(0, TOP - JAMB - 14)
    sunburst(s, 0, AWAY - 0.30, z, 62 * BACK * K)
    for side in (-1, 1):
        inner = side * GAP
        a, b = sorted((inner, side * half))
        s.use(bronze())
        box(s, a, b, TOP, SILL, THICK)
        tall = (SILL - TOP) / 900
        for r0, r1 in ((34, 290), (329, 585), (624, 880)):
            (x0, z1), (x1, z0) = wall(a + 26, TOP + r0 * tall), wall(b - 26, TOP + r1 * tall)
            panel(s, (x0, x1), (z0, z1), AWAY - THICK, 0.6 * BACK * K)
        s.use(gilt())
        a, b = sorted((inner, inner + side * 9))
        box(s, a, b, TOP, SILL, THICK + 0.03)
        x, z = wall(inner + side * 38, TOP + (SILL - TOP) * 0.56)   # the ring to pull it by
        s.ball((x, AWAY - THICK - 0.03, z + 0.05), 0.026, n=3)
        ring(s, x, AWAY - THICK - 0.055, z)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    g = Shape("gap").use(hue("#fffdf2", glow=2.2, worn=0, vary=0))
    box(g, -GAP, GAP, TOP, SILL, 0.02, 0.0)
    kit.stand(g.mesh(), (0, 0, 0), index=LAMP)


def ring(s, x, y, z, r=0.062):
    s.tube([(x + r * math.sin(a), y, z + r * math.cos(a)) for a in [math.tau * i / 28 for i in range(29)]], 0.013, 8)


def steps():
    s = Shape("steps", 2)
    sill = wall(0, SILL)[1]
    for off, front, high in ((1010, (PANEL.away_at(790 * BACK) + AWAY) / 2, sill), (1130, PANEL.away_at(790 * BACK), sill / 2)):
        half = off / 2 * BACK * front / PANEL.focal
        s.use(polished(2)).box((0, (front + AWAY) / 2 + 0.05, high / 2), (2 * half, AWAY - front + 0.1, high), 0.016)
        s.use(gilt()).box((0, front - 0.002, high - 0.020), (2 * half - 0.05, 0.012, 0.012), 0.002)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def court():
    u = plan.UNIT
    inner, outer = 420 / u, 496 / u
    y0, y1, long = 3.6, AWAY + 0.1, 210 / u * plan.DEEP
    _seam(-10, 10, y0, y1)
    s = Shape("court", 3)
    slabs(s, -inner, inner, 3, y0, y1, long, rose())
    for side in (-1, 1):
        a, b = sorted((side * outer, side * 10))
        slabs(s, a, b, 10, y0, y1, long, cream())
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
    bands(inner, outer, y0, y1)


def furnish():
    for i, off in enumerate(COLUMNS):
        x, y, k = foot(off, 806)
        s = Shape("column", i)
        marblework.column(s, 0, 0, 0, 70 * k, 770 * k, polished, flutes=20)
        s.use(gilt()).lathe([(1.10 * 70 * k, 0.150), (1.16 * 70 * k, 0.170), (1.10 * 70 * k, 0.195)], 40, close=False)
        kit.stand(s.mesh(), (x, y, 0), index=THING)
    for i, off in enumerate(PALMS):
        x, y, k = foot(off, 830)
        potted.stand((x, y, 0), 800 * k, 0 if off < 0 else 3.1416, 371 + i)


def build(camera, look_only=False):
    court()
    wall_blocks()
    doorcase()
    steps()
    furnish()
    glow((0, AWAY - 1.0, 1.3), 48, "#fff0cc", 0.35)
    for o in bpy.data.objects:
        if o.type == "LIGHT":
            o.visible_glossy = False
    DOORS.light()
    return camera
