"""What several of these props share: grass at a foot, a crack in a stone."""
import math

import trailkit  # noqa: F401
import kit
from kinds import GRASS


def tufts(spots, tall=0.10, seed=3):
    """A few blades each at these (x, y), as grass keeps to a stone's foot."""
    s = kit.Shape("tufts", seed)
    r = s.rnd
    greens = [kit.hue(c, worn=0, mottle=0.1) for c in ("#8f9c45", "#b3a44f", "#cdb75c")]
    for x, y in spots:
        for _ in range(7):
            a, lean, high = r.uniform(0, math.tau), r.uniform(0.1, 0.5), tall * r.uniform(0.5, 1.1)
            x0, y0 = x + r.uniform(-0.03, 0.03), y + r.uniform(-0.02, 0.02)
            dx, dy = lean * high * math.cos(a), lean * high * math.sin(a)
            s.use(r.choice(greens)).tube([(x0, y0, -0.02), (x0 + dx * 0.35, y0 + dy * 0.35, high * 0.6), (x0 + dx, y0 + dy, high)], [0.006, 0.005, 0.001], 5)
    kit.stand(s.mesh(), (0, 0, 0), index=GRASS)


def flat_foot(mesh, z=0.0):
    """Cuts a round thing's underside flat, so that it stands on the ground."""
    for v in mesh.vertices:
        v.co.z = max(v.co.z, z)
    return mesh


def crack(s, points, wide):
    """A line down a stone: points on its face, widest in the middle."""
    n = len(points) - 1
    s.tube(points, [max(0.002, wide * math.sin(math.pi * (i + 0.35) / (n + 0.7))) for i in range(n + 1)], 6)
