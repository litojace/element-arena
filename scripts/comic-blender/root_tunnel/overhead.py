"""The roof in front of all of it: an arch of clods and stones, low at the
sides, and the two roots that hold it up (roots-burrow.ts roofEdge)."""
import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from kit import Shape
from noise import fbm
from roots.earth import amber, stone
from roots_deep.views import PANEL, world
from roots_deep.wood import hanging, wood

F = np.float32
AWAY = 6.0
# Across (of the width), row, how big, amber.
BEDDED = ((0.272, 96, 24, 0), (0.293, 74, 14, 0), (0.41, 60, 18, 0), (0.532, 72, 22, 1), (0.55, 50, 13, 1), (0.70, 62, 26, 0), (0.724, 88, 13, 0), (0.85, 104, 22, 0))
RIBS = (([(-250, 1500), (-20, 1000), (190, 680), (330, 450), (660, 285), (1190, 186), (1690, 146), (2090, 128), (2420, 60)], (0.205, 0.040), 821),
        ([(3860, 1500), (3650, 1000), (3500, 680), (3350, 450), (3040, 275), (2560, 180), (2090, 168), (1760, 150), (1500, 80)], (0.225, 0.040), 823))


def edge(unit):
    """The row its near edge hangs at."""
    across = np.minimum(1, np.abs(np.asarray(unit, float) - 1872) / 1800)
    return 900 * (0.185 + 0.30 * across ** 2.6)


def roof():
    """It comes on toward us as it goes up, over our heads."""
    units = np.arange(-120, 3721, 8, F)
    rows = 60
    v = np.linspace(0, 1, rows, dtype=F)[:, None]
    lump = fbm((rows, len(units)), (5, 60), 91, 5) - 0.5
    jag = (fbm((3, len(units)), (2, 70), 93, 3)[1] - 0.5) * 46
    row = (edge(units) + jag)[None] * (1 - v) - 60 * v
    d = AWAY + 0.9 * (1 - np.minimum(1, v * 9)) ** 2 - 1.3 * v + lump * 0.42
    x = (units - 1800)[None] / PANEL.focal * d
    z = PANEL.eye - (row - PANEL.horizon) * d / PANEL.focal
    n = len(units)
    k = np.arange(rows - 1)[:, None] * n + np.arange(n - 1)[None]
    kit.stand(kit.raw_mesh("burrow-roof", np.stack([x, d, z], -1).reshape(-1, 3).astype(F), np.stack([k, k + 1, k + n + 1, k + n], -1).reshape(-1, 4), kit.painted("roof-earth", "#69503f", second="#4a3634", mottle=0.24, grain=12, bump=0.8, worn=0.05, vary=0)), (0, 0, 0), index=THING).visible_shadow = False


def stand():
    roof()
    s = Shape("roof-stones", 7)
    for i, (at, row, size, gem) in enumerate(BEDDED):
        d = AWAY - 1.3 * (1 - row / float(edge(at * 3600))) - 0.05
        s.use(amber(0.16) if gem else stone(i)).ball(world(at * 3600, row, d), size * d / PANEL.focal, (1.25, 0.8, 0.85), 2, 0.38)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    for points, thick, seed in RIBS:
        wood([(unit, row, AWAY - 0.35 + 0.2 * i / len(points)) for i, (unit, row) in enumerate(points)], thick, seed, strands=2)
    r = np.random.default_rng(840)
    spots = [(float(u), AWAY + 0.55, PANEL.eye - (float(edge(u)) - 16 - PANEL.horizon) * (AWAY + 0.55) / PANEL.focal) for u in r.uniform(430, 3170, 34)]
    hanging("roof-fringe", spots, 841, (0.06, 0.22))
