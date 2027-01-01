"""The flames under the pot, low enough to lick its foot."""
import math

import kit
from kinds import FIRE
from kit import Shape, hue

from .hearth import EMBERS, OUT


def flame(s, x, y, tall, wide, lean):
    """A tongue: round at its foot, drawn out to a point that leans."""
    rows, n = [], 14
    for j in range(13):
        t = j / 12
        r = wide * (math.sin(math.pi * min(1.0, 0.16 + t * 0.95) ** 0.8) if t < 1 else 0.0) * (1 - 0.35 * t)
        mid = x + lean * t * t + 0.018 * math.sin(t * 7 + x * 30)
        rows.append([(mid + r * math.cos(i * kit.TAU / n), y + 0.5 * r * math.sin(i * kit.TAU / n), EMBERS + tall * t) for i in range(n + 1)])
    s.sheet(rows)


def build(camera, look_only=False):
    s = Shape("flames", 4)
    sizes = ((-0.26, 0.15), (-0.15, 0.25), (-0.03, 0.20), (0.09, 0.27), (0.20, 0.19), (0.29, 0.13))
    for colour, glow, k, near in (("#ff7a1c", 2.0, 1.0, 0.0), ("#ffb02e", 2.6, 0.70, -0.08), ("#fff0a0", 3.0, 0.40, -0.14)):
        s.use(hue(colour, glow=glow, worn=0, vary=0, mottle=0, bump=0))
        for i, (x, tall) in enumerate(sizes):
            flame(s, x, near, tall * k, 0.062 * k, (-1) ** i * 0.03)
    kit.stand(s.mesh(), (*OUT, 0), index=FIRE)
    return camera
