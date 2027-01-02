"""The Lantern Yard's great lantern, as the fight draws it: its measures and
colors are drawPost's (apps/client/src/raid-yard-pieces.ts), in the fight's
pixels from the floor up, so the map and the comic show the same one."""
import math

import bpy
import kit
from kit import TAU, hue

PX = 1.14 / 101  # 1.14 tall at k 1


def bronze():
    return hue("#b98d4a", second="#e6c47e", rough=0.4, metal=0.35, worn=0.4, vary=0)


def iron():
    return hue("#1f1b2e", second="#2e2a45", rough=0.5, mottle=0.08, worn=0.25, vary=0)


def frame():
    """Blacker than the post: the flame is right behind it."""
    return hue("#07060c", rough=1.0, mottle=0, worn=0, vary=0)


def roof():
    return hue("#2b2741", second="#4a4470", rough=0.5, mottle=0.10, worn=0.30, vary=0)


def foot():
    return hue("#aeabbd", second="#8a87a0", mottle=0.18, grain=30, worn=0.35, vary=0.02)


OUT, GLOWING, BURNING = range(3)  # cold; another lamp's light caught in its glass; its own flame
# The lit glass and its flame are light alone, drawPost's and drawFlame's
# gradients: (how far out, color), read at the lamp's own (x, z). Yellower than
# theirs, for the night turns every color a little to violet.
PANE = ((0, "#fffb84"), (0.5, "#fff478"), (0.8, "#ffd048"), (1, "#e69628"))
HOT = ((0, "#fffff4"), (0.5, "#ffffdc"), (1, "#fffcb0"))
PANE_MIDDLE, PANE_REACH = 62.0, 20.0
FLAME_FOOT, FLAME_TALL, FLAME_HALF = 53.5, 18.0, 5.2


def shining_glass(burning, foot, px):
    """One material, so no line is ever drawn round the flame; `foot` and `px`:
    where the lantern stands in its thing, and how large."""
    name = f"yard lantern glass {burning} {foot} {px}"
    if name in kit.MATERIALS:
        return kit.MATERIALS[name]
    m = bpy.data.materials.new(name)
    n = kit.Nodes(m)
    at = n.add("SeparateXYZ", {0: n.add("TexCoord").outputs["Object"]}).outputs
    x = n.math("ABSOLUTE", n.math("DIVIDE", n.math("SUBTRACT", at[0], foot[0]), px))
    z = n.math("DIVIDE", n.math("SUBTRACT", at[2], foot[2]), px)
    up = n.math("SUBTRACT", z, PANE_MIDDLE)
    far = n.math("DIVIDE", n.math("SQRT", n.math("ADD", n.math("MULTIPLY", x, x), n.math("MULTIPLY", up, up))), PANE_REACH)
    colour = _gradient(n, far, PANE)
    if burning:  # a drop: widest a third of the way up, closing to a point
        v = n.math("DIVIDE", n.math("SUBTRACT", z, FLAME_FOOT), FLAME_TALL)
        held = n.math("MINIMUM", n.math("MAXIMUM", v, 0.0001), 0.9999)
        half = n.math("MULTIPLY", n.math("MULTIPLY", n.math("POWER", held, 0.5), n.math("SUBTRACT", 1, held)), FLAME_HALF * 2.6)
        edge = n.math("DIVIDE", x, n.math("MAXIMUM", half, 0.05))
        there = n.math("MULTIPLY", n.ramp(v, 0, 0.06, 0, 1), n.ramp(v, 0.90, 1, 1, 0))
        colour = n.blend(colour, _gradient(n, edge, HOT), n.math("MULTIPLY", n.ramp(edge, 0.55, 1.15, 1, 0), there))
    n.set("Base Color", (0, 0, 0, 1))
    n.set("Specular IOR Level", 0.0)
    n.set("Emission Color", colour)
    n.set("Emission Strength", 1.0)
    kit.MATERIALS[name] = m
    return m


def _gradient(n, t, stops):
    colour = kit.linear(stops[0][1])
    for (a, _), (b, tone) in zip(stops, stops[1:]):
        colour = n.blend(colour, kit.linear(tone), n.ramp(t, a, b, 0, 1))
    return colour


def glass(state, foot, px):
    if state == OUT:
        return hue("#5c629a", second="#454a7c", rough=0.35, mottle=0.10, worn=0, vary=0)
    return shining_glass(state == BURNING, foot, px)


def yard_lantern(s, at, k, state):
    """It stands at `at`, its two stone steps' front toward us. `state`: OUT,
    GLOWING or BURNING."""
    px = PX * k
    to = lambda x, y, z: (at[0] + x * px, at[1] + y * px, at[2] + z * px)
    turned = lambda profile, n=16: s.lathe([(r * px, z * px) for r, z in profile], n, at, n > 6)
    band = lambda half, low, high, n=6: turned([(half - 0.8, low), (half, low + 0.8), (half, high - 0.8), (half - 0.8, high)], n)
    s.use(foot()).box(to(0, 0, 4.5), (42 * px, 34 * px, 13 * px), 1.2 * px)
    s.use(foot()).box(to(0, 0, 14), (27 * px, 22 * px, 6.4 * px), 1.0 * px)
    s.use(iron())
    turned([(3.6, 15), (3.6, 50)])
    turned([(1, 45.5), (4, 48), (4, 50)])
    for side in (-1, 1):  # the scrolls under the lamp
        s.tube([to(side * x, 0, z) for x, z in ((3, 39), (7.5, 40.5), (11, 44), (11.5, 47.5), (11, 50.5))], 1.0 * px, 6)
        s.tube([to(side * 9.6 + 1.9 * math.cos(i * TAU / 10), 0, 41.6 + 1.9 * math.sin(i * TAU / 10)) for i in range(11)], 0.8 * px, 6)
    s.use(bronze())
    band(6.2, 17, 21, 16)
    band(5.0, 33, 35.6, 16)
    band(16.4, 48, 52)
    band(18.6, 77, 81.5)
    s.use(glass(state, at, px))
    turned([(13, 51.5), (16, 77.5)], 6)
    s.use(frame())
    for i in range(6):
        c, q = math.cos(i * TAU / 6), math.sin(i * TAU / 6)
        s.tube([to(13.4 * c, 13.4 * q, 51.5), to(16.4 * c, 16.4 * q, 77.5)], 1.2 * px, 6)
    s.use(roof())
    turned([(21.5, 81), (20.5, 82.2), (12.5, 84.6), (8.6, 89), (3, 95), (0.5, 95.4)], 6)
    s.use(bronze()).ball(to(0, 0, 95.8), 1.6 * px, n=2)
    s.tube([to(2.7 * math.cos(i * TAU / 16), 0, 98.9 + 2.7 * math.sin(i * TAU / 16)) for i in range(17)], 0.8 * px, 6)
