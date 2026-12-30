"""The five small dreams that blew off Pillow Port's edge, afloat over the
bridge: glass bubbles, each with what it is a dream of."""
import math

import kit
from kinds import GLASS, THING
from kit import TAU, Shape, hue

from . import palette as P
from .crescent import crescent, star
from .props import cloud_sheep, pillow_house, puff_tree

# What each is of, its middle across and up at size 1, and how wide (lost-dreams.ts).
DREAMS = (("moon", 0.17, 1.62, 0.70), ("stars", -0.51, 1.36, 0.55), ("tree", 0.59, 0.99, 0.62), ("home", -0.18, 0.75, 0.76), ("sheep", 0.44, 0.34, 0.65))


def glass():
    """Almost clear, clouding toward its rim."""
    if "dream-glass" in kit.MATERIALS:
        return kit.MATERIALS["dream-glass"]
    m = kit.D.materials.new("dream-glass")
    n = kit.Nodes(m)
    n.set("Base Color", kit.linear("#e6dcff"))
    n.set("Roughness", 0.1)
    n.set("Emission Color", kit.linear("#e9ddff"))
    n.set("Emission Strength", 0.25)
    rim = n.add("LayerWeight", {"Blend": 0.30}).outputs["Facing"]
    n.set("Alpha", n.ramp(rim, 0.15, 0.95, 0.10, 0.72))
    kit.MATERIALS["dream-glass"] = m
    return m


def lost_dreams(at, k):
    x0, y0, z0 = at
    for i, (of, x, z, wide) in enumerate(DREAMS):
        r = wide / 2 * k
        middle = (x0 + x * k, y0, z0 + z * k)
        s = Shape("bubble", i)
        s.use(glass()).ball((0, 0, 0), r, n=4)
        kit.stand(s.mesh(), middle, index=GLASS)
        # Its rim is light too: the pen breaks a line this thin into dashes.
        rim = Shape("bubble-rim", i)
        rim.use(hue(P.RIM, rough=0.15, glow=0.12, worn=0, vary=0)).tube([(r * math.cos(a), 0, r * math.sin(a)) for a in [m * TAU / 60 for m in range(61)]], 0.021, 9)
        rim.use(hue("#ffffff", glow=1.6, worn=0, vary=0)).tube([(r * 0.80 * math.cos(a), -r * 0.45, r * 0.80 * math.sin(a)) for a in [math.radians(118 + 5 * m) for m in range(9)]], [0.006 + 0.022 * math.sin(math.pi * m / 8) for m in range(9)], 7)
        rim.ball((r * 0.80 * math.cos(math.radians(172)), -r * 0.45, r * 0.80 * math.sin(math.radians(172))), 0.021, n=2)
        kit.stand(rim.mesh(), middle, index=GLASS)
        inside(of, middle, r)


def inside(of, middle, r):
    x, y, z = middle
    if of in ("moon", "stars"):
        s = Shape("dream-" + of)
        s.use(hue("#ffe7a0", second="#fff4cc", glow=0.45, worn=0.2, vary=0))
        if of == "moon":
            crescent(s, (0.05 * r, 0, 0), 0.52 * r, 0.16 * r, 0.35)
        else:
            for dx, dz, q in ((-0.22, -0.02, 0.40), (0.34, 0.30, 0.24), (0.30, -0.34, 0.18)):
                star(s, (dx * r, 0, dz * r), q * r, 0.10 * r)
        kit.stand(s.mesh(), middle, index=THING)
        return
    made = {"tree": lambda: puff_tree(P.VIOLET_LEAF, 9), "home": lambda: pillow_house("dream-home", P.ROSE, P.CREAM, False, 1), "sheep": lambda: cloud_sheep(7)}[of]()
    size, drop = {"tree": (1.02, 0.52), "home": (0.98, 0.50), "sheep": (1.25, 0.28)}[of]
    kit.stand(made, (x, y, z - drop * r), size * r, index=THING)
