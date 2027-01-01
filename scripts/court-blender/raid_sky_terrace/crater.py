"""The crater behind the camp: a lake of fire far down, half under a dark crust
that drifts on it in plates. All the arena's glow is here."""
import math

import courtkit  # noqa: F401

from built import Built, at
from . import palette as P
from . import plan
from .columns import SQUASH, middle, outline, roll


def lake():
    c = plan.CRATER
    s = Built("lake")
    s.use(P.fire()).face([(c["x"] + c["wide"] * math.cos(-t), c["y"] + c["deep"] * math.sin(-t), c["up"]) for t in (2 * math.pi * k / 60 for k in range(60))][::-1])
    s.done()


def plates():
    """Crust in big plates with fire in the cracks between them; toward the
    lake's middle the cracks open."""
    c = plan.CRATER
    s = Built("crust")
    s.use(P.crust())
    for j in range(-16, -1):
        for i in range(-4, 17):
            mx, my = (float(v) for v in middle(i, j))
            far = math.hypot((mx - c["x"]) / c["wide"], (my * SQUASH - c["y"]) / c["deep"])
            if far > 1.1:
                continue
            k = 1 - (1.5 + 9 * float(roll(i, j, 23)) ** 2 + 20 * max(0.0, 0.45 - far)) / 62
            corners = outline(i, j)
            # Broken edges: each side has a dent or a bulge of its own.
            broken = []
            for m, ((a, b), (u, d)) in enumerate(zip(corners, corners[1:] + corners[:1])):
                bend = k - 0.13 * float(roll(i * 9 + m, j, 27)) ** 2
                broken += [(a, b, k), ((a + u) / 2, (b + d) / 2, bend)]
            ring = [(mx + (a - mx) * q, (my + (b - my) * q) * SQUASH) for a, b, q in broken]
            if sum(a * d - u * b for (a, b), (u, d) in zip(ring, ring[1:] + ring[:1])) > 0:
                ring = ring[::-1]
            n, low, high = len(ring), c["up"] - 4, c["up"] + 4
            s.add([at(a, b, up) for up in (low, high) for a, b in ring], [*((m, (m + 1) % n, n + (m + 1) % n, n + m) for m in range(n)), tuple(range(n, 2 * n))])
    s.done()


def build():
    lake()
    plates()
