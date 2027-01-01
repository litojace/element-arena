"""The Long Root: out of the tunnel's mouth, down along the wall, round, and
out onto the floor, wide enough to walk on (roots-cavern.ts LONG_ROOT)."""
import trailkit  # noqa: F401
from roots_deep.cave import Hole
from roots_deep.views import PANEL
from roots_deep.wood import wood

MOUTH = Hole(396, 286, 92, 88, 1.9)
# Half its thickness at each of its points: it comes out of the side
# of the tunnel, round its bend, and is then as the floor strips of backdrops/roots.ts know it.
BODY = (0.110, 0.140, 0.165, 0.160, 0.141, 0.122, 0.104, 0.085, 0.067, 0.048, 0.018)
on_floor = lambda unit, row, high: (unit, row, PANEL.away_at(row, high))


def frame():
    """Two roots frame the mouth, crossing over its top."""
    x, y, d = MOUTH.unit, MOUTH.row, 11.6
    wood([(x - 190, y + 215, 13.0), (x - 140, y + 84, d - 0.1), (x - 118, y - 14, d - 0.1), (x - 66, y - 100, d - 0.1), (x + 26, y - 122, d), (x + 118, y - 120, d + 0.3), (x + 200, y - 150, d + 1.6)], (0.006, 0.036, 0.066, 0.072, 0.058, 0.040, 0.016), 521, tone=1)
    wood([(x - 190, y - 160, d + 1.4), (x - 62, y - 122, d + 0.1), (x + 50, y - 108, d), (x + 112, y - 40, d), (x + 134, y + 60, d + 0.1), (x + 162, y + 104, d + 0.7)], (0.012, 0.050, 0.062, 0.052, 0.038, 0.014), 527, tone=2)


def stand():
    frame()
    # two thinner ones hold it up where it leaves the wall
    for unit, row, low, seed in ((626, 404, 645, 541), (842, 490, 664, 542)):
        d = PANEL.away_at(low)
        wood([(unit + 14, row, d), (unit - 8, (row + low) / 2, d), (unit, low, d)], (0.050, 0.058), seed, planted=True)
    wood([(312, 268, 15.2), (424, 322, 12.9), (565, 384, 11.6), (745, 424, 10.9), (853, 494, 10.3), (790, 566, 9.8), (682, 628, 9.3), on_floor(706, 700, 0.10), on_floor(884, 742, 0.10), on_floor(1080, 774, 0.05), on_floor(1246, 786, -0.03)], BODY, 507)
    wood([on_floor(850, 734, 0.09), on_floor(950, 768, 0.05), on_floor(1062, 812, 0.02), on_floor(1190, 836, -0.03)], (0.045, 0.054, 0.042, 0.012), 505)
    wood([on_floor(780, 718, 0.09), on_floor(936, 720, 0.055), on_floor(1066, 718, 0.03), on_floor(1160, 730, -0.03)], (0.025, 0.060, 0.040, 0.012), 503, tone=1)
