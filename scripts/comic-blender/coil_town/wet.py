"""Rain on the town's paving: flags still wet, and pools that hold its
lights."""
import math

import trailkit  # noqa: F401
import kit
from hearth_town import flags
from kinds import PAVING, WATER
from kit import Shape, hue
from paved import courses

SLABS = (("#6e7088", "#83859e"), ("#62647b", "#777990"), ("#7a7c95", "#9092aa"), ("#686a81", "#7e8098"))
JOINT = ("#5a5d78", "#6c6f8a")     # near the slabs' own: a line, not a bar
SETTS = ("#62647c", "#56586e", "#6e7088", "#5c5e74")

DEEP = 1.15                 # a pool from front to back, of its width
LIES = 0.005                # how high: over the slabs' tops, no more


def slabs(area, keep, seed=71, course=0.78, long=0.95):
    flags.lay(area, course, long, seed, keep, SLABS, JOINT)


def setts(x0, x1, y0, y1, seed=72):
    """A road of small stones, a little higher than the slabs."""
    s = Shape("setts", seed)
    paint = [hue(c, second="#8b8da4", rough=0.34, mottle=0.2, grain=16, bump=0.3, worn=0.35, vary=0) for c in SETTS]
    courses(s, x0, x1, y0, y1, round((y1 - y0) / 0.24), 0.32, paint, gap=0.007, uneven=0.003, whole=True, edge=0.005)
    s.use(hue(JOINT[0], second=JOINT[1], rough=0.5, worn=0, vary=0)).box(((x0 + x1) / 2, (y0 + y1) / 2, -0.030), (x1 - x0, y1 - y0, 0.05), 0)
    kit.stand(s.mesh(), (0, 0, 0.012), index=PAVING)


def pool(camera, unit, row, half, seed):
    """Shallow, with an uneven edge; `half` as wide as it shows."""
    away = camera.away_at(row)
    k = half * away / camera.focal
    x, y = camera.spot(unit, away)
    s = Shape("street-pool", seed).use(hue("#23294e", second="#2e3666", rough=0.14, mottle=0.5, grain=5, bump=0.10, worn=0, vary=0))
    a0, n = s.rnd.uniform(0, math.tau), 96
    rim = [1 + 0.13 * math.sin(2 * a + a0) + 0.09 * math.sin(3 * a + 2 * a0) + 0.05 * math.sin(5 * a + a0) for a in (math.tau * i / n for i in range(n))]
    points = [(x + k * r * math.cos(math.tau * i / n), y + DEEP * k * r * math.sin(math.tau * i / n), LIES) for i, r in enumerate(rim)]
    s.add(points, [tuple(range(n))])
    kit.stand(s.mesh(), (0, 0, 0), index=WATER).visible_shadow = False      # it lies on the stone: no dark gap under it
