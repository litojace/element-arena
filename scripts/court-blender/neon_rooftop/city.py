"""The city round the roof: rows of houses behind it that sink into the haze,
a neighbor's roof across an alley on either side, and the street below."""
import math

import courtkit  # noqa: F401
import bpy
import kit
import numpy as np
from kinds import GROUND, THING

from . import palette as P
from .build import Built, at
from .machines import cooler, tank
from .roof import FRONT, STREET

WALLS = "#4a4a86", "#6a4684", "#3f5688", "#74467a", "#4c4080", "#3d4a7c"
ROOFS = "#5a5680", "#4d5078", "#64547e"
GLOW = "#ffcd84", "#ffe3b4", "#8fd8ea", "#ff9fc4"
# The rows behind: where a row's fronts stand (px), how deep its houses are,
# how high (from, to), how wide (from, to), how large a window is.
ROWS = (-64, 74, 6, 80, 110, 220, 1.0), (-206, 84, -30, 120, 80, 170, 0.74), (-350, 90, -20, 90, 60, 130, 0.56), (-480, 120, 0, 70, 50, 110, 0.44)


def windows(tone, big, seed, share=0.42):
    """A wall with rows of windows, some of them lit; `big` 1: a pane 14 px wide."""
    m = bpy.data.materials.new(f"windows-{seed}")
    n = kit.Nodes(m)
    p = n.add("SeparateXYZ", {0: n.add("TexCoord").outputs["Object"]})
    u, v = n.math("MULTIPLY", p.outputs[0], 1 / (0.24 * big)), n.math("MULTIPLY", p.outputs[2], 1 / (0.37 * big))
    cell = n.add("CombineXYZ", {0: n.math("FLOOR", u), 1: n.math("FLOOR", v), 2: float(seed)}).outputs[0]
    chance = n.add("TexWhiteNoise", {"Vector": cell}, noise_dimensions="3D")
    within = lambda t, lo, hi: n.math("MULTIPLY", n.math("GREATER_THAN", n.math("FRACT", t), lo), n.math("LESS_THAN", n.math("FRACT", t), hi))
    pane = n.math("MULTIPLY", within(u, 0.20, 0.80), within(v, 0.24, 0.80))
    lit = n.math("MULTIPLY", pane, n.math("LESS_THAN", chance.outputs["Value"], share))
    hue = n.add("SeparateColor", {0: chance.outputs["Color"]})
    warm = n.blend(kit.linear(GLOW[0]), kit.linear(GLOW[1]), hue.outputs[0])
    cool = n.blend(kit.linear(GLOW[2]), kit.linear(GLOW[3]), n.math("GREATER_THAN", hue.outputs[0], 0.62))
    glow = n.blend(warm, cool, n.math("GREATER_THAN", hue.outputs[1], 0.78))
    mottle = n.add("TexNoise", {"Vector": n.add("TexCoord").outputs["Object"], "Scale": 3, "Detail": 4}).outputs[0]
    wall = n.add("HueSaturation", {"Color": kit.linear(tone), "Value": n.ramp(mottle, 0.3, 0.7, 0.86, 1.12)}).outputs[0]
    sill = n.math("MULTIPLY", within(u, 0.14, 0.86), within(v, 0.17, 0.24))
    wall = n.blend(wall, kit.linear("#a9a6bd"), n.math("MULTIPLY", sill, 0.6))
    n.set("Base Color", n.blend(wall, kit.linear("#2b3052"), pane))
    n.set("Emission Color", glow)
    n.set("Emission Strength", n.math("MULTIPLY", lit, n.ramp(hue.outputs[2], 0, 1, 0.35, 0.95)))
    n.set("Roughness", 0.8)
    return m


def tower(name, x0, x1, front, deep, high, big, seed, low=STREET):
    """A house: its front, a rim round its roof, and what stands on that."""
    roll = np.random.default_rng(seed)
    s = Built(name, seed)
    back = front - deep
    s.use(windows(WALLS[seed % len(WALLS)], big, seed)).block(x0, x1, back, front, low, high, 0.004)
    s.use(P.plain(ROOFS[seed % len(ROOFS)], second="#565a74", mottle=0.16)).block(x0 + 1, x1 - 1, back + 1, front - 1, high - 1, high + 0.6, 0.002)
    s.use(P.plain("#8387a3", worn=0.35))
    for a, b, c, d in ((x0 - 1, x1 + 1, front - 5, front + 1.5), (x0 - 1, x1 + 1, back, back + 5), (x0 - 1, x0 + 4, back + 5.2, front - 5.2), (x1 - 4, x1 + 1, back + 5.2, front - 5.2)):
        s.block(a, b, c, d, high - 2, high + 5, 0.006)
    wide = x1 - x0
    for _ in range(int(roll.integers(1, 4))):
        x, y, w = x0 + float(roll.uniform(0.12, 0.66)) * wide, back + deep * float(roll.uniform(0.35, 0.8)), float(roll.uniform(14, 30)) * big
        s.use(P.steel(int(roll.integers(3)))).block(x, x + w, y - w * 0.6, y, high, high + w * 0.55, 0.01)
    if roll.random() < 0.5:
        x, y, r = x0 + wide * float(roll.uniform(0.25, 0.75)), back + deep * 0.5, 13 * big
        s.use(P.iron())
        for dx, dy in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
            s.rod([(x + dx * r * 0.7, y + dy * r * 0.45, high), (x + dx * r * 0.7, y + dy * r * 0.45, high + r * 1.1)], 1.0 * big, 5)
        s.use(kit.hue("#8d6660", second="#6f5058", vary=0)).round(x, y, [(r, high + r), (r, high + r * 2.4)], 20)
        s.use(P.steel(2)).round(x, y, [(r * 1.12, high + r * 2.4), (0.5, high + r * 3.2)], 20)
    else:
        x, y = x0 + wide * float(roll.uniform(0.2, 0.8)), back + deep * 0.4
        s.use(P.iron()).rod([(x, y, high), (x, y, high + 44 * big)], 0.9 * big, 5)
        for up, half in ((26, 9), (33, 7), (39, 5)):
            s.rod([(x - half * big, y, high + up * big), (x + half * big, y, high + up * big)], 0.6 * big, 4)
    s.done()
    return s


def skyline():
    seed = 40
    for r, (front, deep, low, high, narrow, wide, big) in enumerate(ROWS):
        roll = np.random.default_rng(90 + r)
        x = -900.0 - 40 * r
        while x < 2480:
            w = float(roll.uniform(narrow, wide))
            seed += 1
            tower(f"tower-{seed}", x, x + w, front + float(roll.uniform(-14, 14)), deep + float(roll.uniform(-12, 20)), float(roll.uniform(low, high)), big, seed)
            x += w + float(roll.uniform(8, 34))


def lifted(o, up):
    o.location.z += at(0, 0, up)[2]
    return o


def neighbor(name, x0, x1, high, seed):
    """A roof across the alley, lower than ours, with its own things on it."""
    s = Built(name, seed)
    s.use(windows(WALLS[seed % 6], 1.5, 300 + seed, 0.36)).block(x0, x1, 40, FRONT + 8, STREET, high, 0.004)
    s.use(P.plain("#4f5272", second="#434665", mottle=0.18, grain=9)).block(x0 + 2, x1 - 2, 42, FRONT + 6, high - 1, high + 0.8, 0.002)
    s.use(P.plain("#8b8da6", worn=0.35))
    for a, b, c, d in ((x0 - 2, x1 + 2, FRONT - 3, FRONT + 10), (x0 - 2, x1 + 2, 38, 48), (x0 - 2, x0 + 9, 48.2, FRONT - 3.2), (x1 - 9, x1 + 2, 48.2, FRONT - 3.2)):
        s.block(a, b, c, d, high - 2, high + 8, 0.008)
    # Seams of the tarred sheet, and pipes.
    s.use(P.plain("#7b7f98"))
    for y in range(120, FRONT, 118):
        s.block(x0 + 9, x1 - 9, y, y + 3, high, high + 1.6, 0.002)
    s.done()
    roll = np.random.default_rng(seed)
    inner = x1 - 150 if x0 < 0 else x0 + 40
    for k, (dx, y, w, h) in enumerate(((0, 180, 110, 70), (-10, 430, 80, 110), (6, 700, 110, 70))):
        lifted(cooler(f"{name}-cooler-{k}", dict(x=inner + dx, y=y, w=w, h=h), seed + k), high)
    side = -1 if x0 < 0 else 1
    lifted(tank(f"{name}-tank", dict(x=inner + side * 210, y=300, w=110, h=110), seed), high)
    for k in range(3):
        skylight(f"{name}-sky-{k}", inner + side * (180 + 170 * k), 560 + 40 * float(roll.uniform(-1, 1)), high)


def skylight(name, x, y, high):
    """A pitched window in a roof, warm from the room below."""
    s = Built(name)
    s.use(P.plain("#8387a3", worn=0.3)).block(x, x + 96, y - 62, y, high, high + 8, 0.01)
    s.use(P.lit("#ffb868", 0.30)).block(x + 5, x + 91, y - 57, y - 5, high + 7, high + 9.5, 0.004)
    s.use(P.steel(2))
    for k in range(5):
        s.block(x + 4 + k * 21, x + 7 + k * 21, y - 58, y - 4, high + 8, high + 11, 0.003)
    s.block(x + 4, x + 92, y - 33, y - 30, high + 8, high + 11, 0.003)
    s.done()


def bulbs():
    """Strings of bulbs over the alleys."""
    tones = P.AMBER, P.CYAN, P.AMBER, P.ROSE
    for k, (x0, x1, y, a, b) in enumerate(((-128, -20, 240, -30, 7), (-128, -20, 610, -34, 7), (1620, 1728, 330, 7, -12), (1620, 1728, 720, 7, -16))):
        n = 7
        line = [(x0 + (x1 - x0) * i / 14, y, a + (b - a) * i / 14 - 22 * math.sin(math.pi * i / 14)) for i in range(15)]
        s = Built(f"string-{k}")
        s.use(P.iron()).rod(line, 0.6, 5)
        s.done()
        for i in range(n):
            x, yy, up = line[2 * i + 1]
            g = Built(f"bulb-{k}-{i}")
            g.use(P.lit(tones[(i + k) % 4], 2.6)).ball(at(x, yy, up - 3.4), 0.028, (1, 1, 1.2), 2)
            g.done()


def street():
    """Wet road far below, with the lights of the cars on it."""
    s = Built("street")
    low = STREET + 1
    s.use(kit.hue("#4a4f6c", second="#525775", mottle=0.08, grain=8, glow=0.30, worn=0, vary=0)).block(-1400, 3000, -1500, 1500, low - 4, low, 0.002)
    s.use(P.plain("#6f7390", worn=0.2)).block(-1400, 3000, FRONT, FRONT + 46, low, low + 5, 0.01)
    s.use(P.plain("#c9c4c4", worn=0))
    for x in range(-1000, 2700, 74):
        s.block(x, x + 36, FRONT + 122, FRONT + 126, low, low + 0.6, 0.001)
    s.done(GROUND)
    roll = np.random.default_rng(77)
    for lane, way in ((78, -1), (166, 1)):
        x = -900.0
        while x < 2600:
            car(f"car-{lane}-{int(x)}", x, FRONT + lane, way, low, int(roll.integers(5)))
            x += float(roll.uniform(130, 420))
    lamps()


def alleys():
    """Life between the houses: washing on its lines, and lamps over doors."""
    roll = np.random.default_rng(21)
    cloth = "#d8c9c4", "#7fb0b8", "#c98a86", "#d9b56e", "#8f8fc0"
    for side, (x0, x1) in enumerate(((-128, -22), (1622, 1728))):
        for k in range(5):
            y, up = 60 + k * 190 + 40 * side, -110 - 46 * (k % 3)
            s = Built(f"washing-{side}-{k}")
            s.use(P.iron()).rod([(x0 + (x1 - x0) * i / 8, y, up - 9 * math.sin(math.pi * i / 8)) for i in range(9)], 0.7, 5)
            x = x0 + 12.0
            while x < x1 - 22:
                w, long = float(roll.uniform(9, 17)), float(roll.uniform(14, 27))
                top = up - 9 * math.sin(math.pi * (x + w / 2 - x0) / (x1 - x0))
                s.use(kit.hue(cloth[int(roll.integers(5))], worn=0.1, vary=0)).block(x, x + w, y - 0.8, y + 0.8, top - long, top, 0.006)
                x += w + float(roll.uniform(4, 9))
            s.done()
            low = STREET + 1
            d = Built(f"door-{side}-{k}")
            wall = x0 + 3 if k % 2 else x1 - 3
            d.use(P.lit(P.AMBER, 3)).ball(at(wall, y - 60, low + 64), 0.07, (1, 1, 0.8), 2)
            d.use(P.plain(cloth[k], worn=0.3)).block(min(wall, wall + 26 * (1 if k % 2 else -1)), max(wall, wall + 26 * (1 if k % 2 else -1)), y - 90, y - 34, low + 46, low + 51, 0.01)
            d.done()


def car(name, x, y, way, low, k):
    s = Built(name)
    paint = P.plain(("#b8604f", "#5d86a8", "#d3b066", "#8d8fa6", "#57797a")[k], worn=0.15)
    s.use(paint).block(x, x + 62, y - 34, y, low + 3, low + 12, 0.035)
    s.use(P.plain("#2f3654", worn=0)).block(x + 14, x + 50, y - 31, y - 3, low + 11, low + 19, 0.03)
    s.use(paint).block(x + 19, x + 45, y - 30, y - 4, low + 17.5, low + 20.5, 0.02)
    s.use(P.plain("#262b45", worn=0))
    for wheel in (x + 12, x + 49):
        s.ball(at(wheel, y - 0.5, low + 4), 0.058, (1, 0.4, 1), 2)
    head, tail = (x + 61, x) if way > 0 else (x, x + 61)
    for yy in (y - 27, y - 5):
        s.use(P.lit("#fff0c8", 3)).block(head, head + 1.6, yy - 4, yy + 4, low + 6, low + 10, 0.002)
        s.use(P.lit("#ff7a78", 1.6)).block(tail, tail + 1.6, yy - 4, yy + 4, low + 6, low + 10, 0.002)
    s.done()


def lamps():
    low = STREET + 1
    for k, x in enumerate(range(-820, 2500, 300)):
        s = Built(f"post-{k}")
        s.use(P.iron()).rod([(x, FRONT + 40, low), (x, FRONT + 40, low + 74), (x + 14, FRONT + 46, low + 80)], 1.6, 6)
        s.use(P.lit(P.AMBER, 3)).ball(at(x + 16, FRONT + 47, low + 77), 0.06, (1.3, 1, 0.6), 2)
        s.done(THING)


def stand():
    skyline()
    neighbor("west", -1000, -128, -52, 3)
    neighbor("east", 1728, 2600, -30, 8)
    bulbs()
    street()
    alleys()
