"""The sunburst window from inside: seven panes cut like gems, gilt bars
between, a brass fan at the foot, a gem over each, a marble reveal and sill
(scenery/paint/sun-atrium-window.ts). `k` is its glass's radius in Blender."""
import math

import trailkit  # noqa: F401
import bpy
import kit
from glass_town.stone import polished
from kinds import LITTLE, THING
from kit import Shape, hue
from promenade.props import gilt

PANES = ("#e8405e", "#f0762c", "#f2b524", "#38ac66", "#2d9fda", "#5f68e2", "#b355e2")
HUB, FRAME = 0.36, 1.1
ACROSS, OUT = (0.0, 0.035, 0.1, 0.3, 0.5, 0.7, 0.9, 0.965, 1.0), (0, 0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95, 1)
SIDES = [math.pi - math.pi * i / len(PANES) for i in range(len(PANES) + 1)]    # from the left


def panes(k, y):
    """Each facet leans its own way, so each takes the light its own way."""
    s = Shape("panes", 12)
    for i, col in enumerate(PANES):
        a0, a1, r0, r1 = SIDES[i], SIDES[i + 1], HUB + 0.01, 0.975
        tones = [hue(col, second=white, rough=0.10, glow=g, mottle=0.03, bump=0.0, worn=0, vary=0) for white, g in ((col, 0.12), (col, 0.22), (col, 0.36), ("#ffffff", 0.40))]
        at = lambda u, v, lift: ((r0 + (r1 - r0) * v) * k * math.cos(a0 + (a1 - a0) * u), y - lift * k, (r0 + (r1 - r0) * v) * k * math.sin(a0 + (a1 - a0) * u))
        for p, (u0, u1) in enumerate(zip(ACROSS, ACROSS[1:])):
            for q, (v0, v1) in enumerate(zip(OUT, OUT[1:])):
                inner = 0 < p < len(ACROSS) - 2 and 0 < q < len(OUT) - 2
                peak = at((u0 + u1) / 2, (v0 + v1) / 2, 0.035 if inner else 0.012)
                corners = [at(u0, v0, 0), at(u1, v0, 0), at(u1, v1, 0), at(u0, v1, 0)]
                for f in range(4):
                    s.use(tones[(1, 0, 2, 3)[f]]).add([corners[f], corners[(f + 1) % 4], peak], [(0, 1, 2)])
    return s.mesh()


def frame(k, y):
    s, arc = Shape("window-frame", 4), lambda r, n=60: [(r * k * math.cos(math.pi * i / n), r * k * math.sin(math.pi * i / n)) for i in range(n + 1)]
    n = 15
    for i in range(n):  # the marble reveal in its wedges
        a, b = math.pi * (i + 0.03) / n, math.pi * (i + 0.97) / n
        ring = lambda r, t: (r * k * math.cos(t), r * k * math.sin(t))
        turns = [a + (b - a) * j / 6 for j in range(7)]
        s.use(polished(i % 3)).slab([ring(FRAME, t) for t in turns][::-1] + [ring(FRAME + 0.09, t) for t in turns], y - 0.10 * k, y + 0.02)
    s.use(gilt())
    for r, thick in ((1.045, 0.052), (0.995, 0.014), (FRAME, 0.014)):
        s.tube([(x, y - 0.03 * k, z) for x, z in arc(r)], thick * k, 12)
    for a in SIDES[1:-1]:
        s.tube([(r * k * math.cos(a), y - 0.035 * k, r * k * math.sin(a)) for r in (HUB - 0.01, 0.99)], 0.016 * k, 8)
    s.slab(arc(HUB), y - 0.03 * k, y)
    s.tube([(x, y - 0.03 * k, z) for x, z in arc(HUB)], 0.018 * k, 8)
    s.ball((0, y - 0.03 * k, 0.03 * k), 0.10 * k, (1, 0.5, 1), 4)
    for i in range(13):  # the brass fan's flutes
        a = math.pi * (i + 0.5) / 13
        s.tube([(r * k * math.cos(a), y - 0.032 * k, r * k * math.sin(a)) for r in (0.11, 0.33)], [0.008 * k, 0.026 * k], 8)
    for i in range(len(PANES)):  # a gem over each pane, set in dark
        a = (SIDES[i] + SIDES[i + 1]) / 2
        x, z = 1.045 * k * math.cos(a), 1.045 * k * math.sin(a)
        s.use(hue("#3a3048", worn=0, vary=0)).ball((x, y - 0.075 * k, z), 0.046 * k, (1, 0.4, 1), 3)
        d = 0.036 * k
        s.use(hue("#dff4ff", second="#ffffff", rough=0.08, glow=0.5, worn=0, vary=0)).add([(x - d * 0.75, y - 0.095 * k, z), (x, y - 0.095 * k, z + d), (x + d * 0.75, y - 0.095 * k, z), (x, y - 0.095 * k, z - d), (x, y - 0.115 * k, z)], [(1, 0, 4), (2, 1, 4), (3, 2, 4), (0, 3, 4)])
    s.use(polished(2)).box((0, y - 0.10 * k, -0.045 * k), (2 * (FRAME + 0.13) * k, 0.24 * k, 0.09 * k), 0.02)
    s.use(gilt()).box((0, y - 0.225 * k, -0.075 * k), (2 * (FRAME + 0.13) * k, 0.012, 0.02 * k), 0.004)
    return s.mesh()


def stand(at, k):
    """It lets the light through, so it throws no shade itself."""
    x, y, z = at
    for mesh, kind in ((panes(k, 0), LITTLE), (frame(k, 0), THING)):
        kit.stand(mesh, at, index=kind).visible_shadow = False


def shine(at, k, power):
    """Each pane's own color, on the floor before it."""
    x, y, z = at
    for i, col in enumerate(PANES):
        a = (SIDES[i] + SIDES[i + 1]) / 2
        lamp = bpy.data.lights.new("pane", "AREA")
        lamp.energy, lamp.color, lamp.size = power, kit.linear(col)[:3], 0.55 * k
        o = bpy.data.objects.new("pane", lamp)
        o.location = (x + 0.7 * k * math.cos(a), y - 0.4, z + 0.7 * k * math.sin(a))
        o.rotation_euler = (math.radians(62), 0, 0)
        bpy.context.scene.collection.objects.link(o)
