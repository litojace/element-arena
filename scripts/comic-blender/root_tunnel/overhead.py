"""The roof in front of all of it: an arch of clods and stones, low at the
sides, and the two roots that hold it up (roots-burrow.ts roofEdge)."""
import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from kit import Shape
from noise import fbm
from roots_deep.cave import packed, sheet
from roots_deep.matter import gem as jewel, pebble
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
    cut, colour = packed(x, z + 1.4 * v, 91)
    hung = sheet("burrow-roof", x, d + cut, z, colour * 0.95, THING)
    hung.visible_shadow = False
    return hung


def under_the_ribs(units):
    """The row the nearer rib runs at there: what hangs from it starts behind it."""
    left, right = (np.array([p for p in points if 0 <= p[0] <= 3600][::turn]).T for (points, *_), turn in zip(RIBS, (1, -1)))
    return np.where(units < 1850, np.interp(units, *left), np.interp(units, *right))


def stand():
    """Gives the roof itself, which the lamp behind it must not shine through."""
    hung = roof()
    s = Shape("roof-stones", 7)
    for i, (at, row, size, gem) in enumerate(BEDDED):
        d = AWAY - 1.3 * (1 - row / float(edge(at * 3600))) - 0.05
        s.use(jewel() if gem else pebble(i)).ball(world(at * 3600, row, d), size * d / PANEL.focal, (1.25, 0.8, 0.85), 2, 0.38)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    for points, thick, seed in RIBS:
        wood([(unit, row, AWAY - 0.35 + 0.2 * i / len(points)) for i, (unit, row) in enumerate(points)], thick, seed)
    r = np.random.default_rng(840)
    units = r.uniform(520, 3120, 40)
    far = AWAY - 0.12
    spots = [(float(u), far, PANEL.eye - (float(row) - PANEL.horizon) * far / PANEL.focal) for u, row in zip(units, under_the_ribs(units))]
    hanging("rib-fringe", spots, 841, (0.20, 0.42))
    return hung
