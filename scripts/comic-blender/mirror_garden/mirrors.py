"""The garden's mirrors: an oval glass in a moulded gilt frame, hung in a yoke
on a turned stem. What the glass shows is painted on it, as from a little below:
the sky over us, the pale gravel at its foot, two long streaks of light."""
import math

import trailkit  # noqa: F401
import kit
from glass_town.stone import polished
from kinds import THING
from kit import Shape
from promenade.props import gilt, sunburst

from .views import Spot

MID, WIDE, HIGH = 0.645, 0.150, 0.262      # of a mirror one unit tall


def _glass():
    m = kit.D.materials.get("looking-glass")
    if m:
        return m
    m = kit.D.materials.new("looking-glass")
    n = kit.Nodes(m)
    at = n.add("SeparateXYZ", {0: n.add("TexCoord").outputs["Object"]})
    up = at.outputs[2]
    sky = n.blend(kit.linear("#f3f6ee"), kit.linear("#8ea6c4"), n.ramp(up, MID - 0.06, MID + HIGH, 0, 1))
    seen = n.blend(kit.linear("#cbbd9c"), sky, n.ramp(up, MID - 0.20, MID - 0.10, 0, 1))
    slant = n.math("SUBTRACT", at.outputs[0], n.math("MULTIPLY", n.math("SUBTRACT", up, MID), 0.55))
    for mid, half in ((-0.030, 0.026), (0.022, 0.009)):
        near = n.math("ABSOLUTE", n.math("SUBTRACT", slant, mid))
        seen = n.blend(seen, (1, 1, 1, 1), n.ramp(near, half, half + 0.004, 0.72, 0))
    n.set("Base Color", seen)
    n.set("Emission Color", seen)
    n.set("Emission Strength", 0.34)
    n.set("Roughness", 0.5)
    return m


def _oval(grow, n=56):
    return [((WIDE + grow) * math.cos(t), MID + (HIGH + grow) * math.sin(t)) for t in [i * math.tau / n for i in range(n)]]


def mirror(seed):
    s = Shape("garden-mirror", seed)
    s.use(polished(0)).box((0, 0, 0.014), (0.255, 0.20, 0.040), 0.008)
    s.use(polished(1)).box((0, 0, 0.044), (0.205, 0.16, 0.028), 0.006)
    s.use(gilt()).lathe([(0.066, 0.055), (0.070, 0.066), (0.050, 0.082), (0.024, 0.100), (0.020, 0.125), (0.040, 0.158), (0.046, 0.182), (0.030, 0.212), (0.018, 0.232), (0.030, 0.246), (0.030, 0.256), (0.016, 0.272), (0.018, 0.335)], 28)
    # the yoke: from the stem round under the frame, up to its two pins
    out, reach = 0.046, [math.pi * (1 + i / 24) for i in range(25)]
    s.tube([((WIDE + out) * math.cos(t), 0.004, MID + (HIGH + out) * math.sin(t)) for t in reach], [0.0085 + 0.0055 * math.sin(t - math.pi) for t in reach], 10)
    for side in (-1, 1):
        x = side * (WIDE + out)
        s.ball((x, 0.004, MID), 0.019, n=3)
        s.lathe([(0.008, 0.0), (0.013, 0.014), (0.006, 0.030), (0.001, 0.046)], 12, (x, 0.004, MID + 0.012))
        s.tube([(x, 0.002, MID), (side * (WIDE + 0.012), 0.0, MID)], 0.007, 8)
    # the frame: a back, two mouldings, a row of beads between them
    s.slab(_oval(0.020), 0.006, 0.026)
    for grow, thick, y in ((0.018, 0.0125, -0.002), (-0.004, 0.0062, -0.006)):
        ring = _oval(grow)
        s.tube([(x, y, z) for x, z in ring + ring[:1]], thick, 10)
    for x, z in _oval(0.0070, 32):
        s.ball((x, -0.010, z), 0.0098, n=2)
    sunburst(s, 0, -0.004, MID + HIGH + 0.020, 0.066)
    s.ball((0, -0.006, MID - HIGH - 0.022), 0.020, (1.5, 0.7, 0.8), 2)
    s.use(_glass()).slab(_oval(-0.004), -0.004, 0.006)
    return s.mesh()


def stand(camera, unit, row, tall, turn, seed):
    at = Spot(camera, unit, row)
    return kit.stand(mirror(seed), at.on, tall * at.k, turn, THING)
