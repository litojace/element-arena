"""The crater behind the camp: a lake of fire far down, half under a dark crust
that drifts on it in plates. All the arena's glow is here."""
import math

import courtkit  # noqa: F401

from built import Built, at
from . import palette as P
from . import plan
from .columns import roll


def lake():
    c = plan.CRATER
    s = Built("lake")
    s.use(P.fire()).face([(c["x"] + c["wide"] * math.cos(-t), c["y"] + c["deep"] * math.sin(-t), c["up"]) for t in (2 * math.pi * k / 60 for k in range(60))][::-1])
    s.done()


def plates():
    """Crust, in rough polygons; less of it toward the lake's middle."""
    c = plan.CRATER
    s = Built("crust")
    s.use(P.crust())
    for j in range(-6, 7):
        for i in range(-12, 13):
            x = c["x"] + (i + 0.5 * (j % 2) + 0.3 * (roll(i, j, 21) - 0.5)) * 112
            y = c["y"] + (j + 0.3 * (roll(i, j, 22) - 0.5)) * 62
            far = math.hypot((x - c["x"]) / c["wide"], (y - c["y"]) / c["deep"])
            if far > 1.04:
                continue
            r = 30 + 34 * far + 14 * float(roll(i, j, 23))
            n, turn = 5 + int(3 * roll(i, j, 24)), 6.28 * float(roll(i, j, 25))
            ring = [(x + r * (0.8 + 0.4 * float(roll(i * 9 + k, j, 26))) * math.cos(turn + 6.2832 * k / n), y + 0.65 * r * (0.8 + 0.4 * float(roll(i * 9 + k, j, 26))) * math.sin(turn + 6.2832 * k / n)) for k in range(n)][::-1]
            low, high = c["up"] - 4, c["up"] + 5
            s.add([at(a, b, up) for up in (low, high) for a, b in ring], [*((k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)), tuple(range(n, 2 * n))])
    s.done()


def build():
    lake()
    plates()
