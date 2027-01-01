"""Its floor: marble in seams of gold, a sun of rose and gold let into the
middle, and what the prism lances singed on it."""
import math

import trailkit  # noqa: F401
import bpy
import kit
from glass_town.stone import _seam, cream, slabs, veined
from kinds import LITTLE
from kit import Shape

import promenade_plan as plan

from .views import BACK, HALF, HEART, LANE_HALF, LANES, NEAR, SUN


def disc(s, r0, r1, up, n=96):
    """A ring of the inlay, `r0` to `r1`."""
    at = lambda r, i: _at(r * math.sin(math.tau * i / n), r * math.cos(math.tau * i / n), up)
    s.sheet([[at(r, i) for i in range(n + 1)] for r in (r1, r0)], smooth=False)


def _at(x, z, up):
    px, py, _ = plan.at(x, HEART + z)
    return px, py, 0.0022 * up


def laid_sun():
    s, gold = Shape("laid-sun", 6), veined("#d8a94e", "#efcf86", much=0.05)
    s.use(gold)
    disc(s, 0.0, SUN + 5, 1)
    s.use(veined("#bd8068", "#cf9a80", "#8a5a4a", 0.25))
    disc(s, 0.945 * SUN, SUN - 4, 2)
    s.use(veined("#fbf4e6", "#ffffff", much=0.3))
    disc(s, 0.0, 0.93 * SUN, 2)
    hub = 0.26 * SUN
    lit, dim = veined("#dda06a", "#ebbd8c", "#a0663c", 0.2), veined("#c07f58", "#d29a70", "#8a5434", 0.2)
    for i in range(16):
        a, long = math.tau * (i + 0.5) / 16, SUN * (0.90 if i % 2 else 0.70)
        tip = _at(long * math.sin(a), long * math.cos(a), 3)
        mid = _at(0, 0, 3)
        for side, look in ((-1, dim), (1, lit)):
            b = a + side * math.tau / 32
            root = _at(1.12 * hub * math.sin(b), 1.12 * hub * math.cos(b), 3)
            s.use(look).add([mid, root, tip] if side > 0 else [mid, tip, root], [(0, 1, 2)])
    s.use(gold)
    disc(s, 0.0, hub + 5, 4)
    s.use(veined("#e8c272", "#f6e0a6", "#a87c34", 0.35))
    disc(s, 0.0, hub - 4, 5)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def _singed():
    """A brown breath on the marble, here and there."""
    m = bpy.data.materials.new("singed")
    m.use_nodes = True
    n = kit.Nodes(m)
    at = n.add("NewGeometry").outputs["Position"]
    patchy = n.ramp(n.add("TexNoise", {"Vector": at, "Scale": 1.7, "Detail": 5}).outputs[0], 0.44, 0.70, 0.0, 0.42)
    n.set("Base Color", (*kit.linear("#6a4630")[:3], 1))
    n.set("Roughness", 0.8)
    n.set("Alpha", patchy)
    return m


def scars():
    s = Shape("scars", 2).use(_singed())
    for slope in LANES:
        along = math.hypot(1, slope)
        for side in (-1, 1):
            strip = []
            for d in range(NEAR, BACK - 60, 60):
                mid = slope * (d - HEART) + side * LANE_HALF * along
                if abs(mid) < HALF - 80:
                    strip.append([plan.at(mid + q * along, d, 5) for q in (-9, 9)])
            s.sheet(strip, smooth=False)
    o = kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
    o.visible_shadow = False


def lay():
    u = plan.UNIT
    y0, y1 = plan.at(0, NEAR)[1], plan.at(0, BACK)[1]
    _seam(-HALF / u, HALF / u, y0, y1)
    s = Shape("court-floor", 3)
    slabs(s, -HALF / u, HALF / u, 15, y0, y1, 250 / u * plan.DEEP, cream(), 0.022)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
    laid_sun()
    scars()
