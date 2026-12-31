"""Glacelle's ice near us at dusk: a cold blue-white body that keeps its own
color under the rose sky (it says ICE at the size of a phone), white where it
cracked, frosted along its rims, deep blue where it broke through."""
import math

import trailkit  # noqa: F401
import kit
from kit import hue

BLUE, DEEP, WHITE = "#a9dcf5", "#5ea9dc", "#f4fcff"
SIDE = "#3f8fca"  # a broken face of it
GLOW = 0.34       # its own light: without it the dusk turns it to rose


def ice():
    return hue(BLUE, second=DEEP, rough=0.22, mottle=0.22, grain=5, bump=0.10, worn=0.35, glow=GLOW, vary=0)


def broken():
    return hue(SIDE, second=BLUE, rough=0.18, mottle=0.35, grain=9, bump=0.2, worn=0.5, glow=0.26, vary=0)


def frost():
    return hue(WHITE, worn=0, mottle=0.04, glow=0.30, vary=0)


def painted():
    """The same ice where each point tells its own color."""
    m = kit.D.materials.new("painted-ice")
    n = kit.Nodes(m)
    tint = n.add("Attribute", attribute_name="tint").outputs["Color"]
    n.set("Base Color", tint)
    n.set("Emission Color", tint)
    n.set("Emission Strength", GLOW)
    n.set("Roughness", 0.24)
    n.set("Specular IOR Level", 0.35)
    return m


def crack(s, at, way, long, z, thick=0.004, bends=4, forks=1):
    """A white crack that runs off from a point in straight pieces, as ice
    breaks, and forks; its end."""
    x, y = at
    points = [(x, y, z)]
    for i in range(bends):
        turn = s.rnd.choice((-1, 1)) * s.rnd.uniform(0.25, 0.75)
        x, y = x + math.cos(way + turn) * long / bends, y + math.sin(way + turn) * long / bends
        points.append((x, y, z))
        if forks and i and s.rnd.random() < 0.6:
            crack(s, (x, y), way - turn * 1.6, long * s.rnd.uniform(0.25, 0.45), z, thick * 0.7, 2, forks - 1)
    for i, (a, b) in enumerate(zip(points, points[1:])):
        s.tube([a, b], [thick * (1 - 0.8 * i / bends), thick * (1 - 0.8 * (i + 1) / bends)], 4)
    return x, y


def bubbles(s, at, z, many=9, spread=0.16, big=0.016):
    """Air caught in it as it froze: small pale rounds in a cluster."""
    for _ in range(many):
        a, d = s.rnd.uniform(0, math.tau), spread * math.sqrt(s.rnd.random())
        r = big * s.rnd.uniform(0.35, 1.0)
        s.ball((at[0] + math.cos(a) * d * 1.5, at[1] + math.sin(a) * d, z), r, (1, 1.5, 0.06), 2)
