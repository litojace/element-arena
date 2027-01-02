"""The whole of the tunnel's end, by the light the hunt carries."""
import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape
from roots_deep import cave
from roots_deep.cave import Hole
from roots_deep.dug import heap
from roots_deep.light import one_light
from roots_deep.matter import gem
from roots_deep.views import PANEL, lying
from roots_deep.wood import wood

from . import moss_bed, overhead

# Where they came down, over its own heap; the way on to the Long Root.
CAME_DOWN, WAY_ON = Hole(1159, 418, 158, 148, 2.2), Hole(3082, 520, 122, 176, 2.4)
STONES = ((0.30, 0.12, 0.40, 14), (0.55, 0.50, 0.90, 13), (0.66, 0.66, 0.95, 9))
BIG_AMBER = ((2333, 330, 46), (2459, 372, 34), (2257, 392, 24), (2524, 322, 20), (2290, 420, 13), (2400, 402, 12))
# Thick as doors: across, foot, lean, half as thick as.
TRUNKS = ((2023, 640, 40, 0.330, 811), (2902, 652, -46, 0.370, 812))


def trunk(unit, row, lean, thick, seed):
    d = PANEL.away_at(row)
    wood([(unit + lean * 2.4, -60, d), (unit + lean * 0.9, 250, d), (unit - lean * 0.3, 440, d), (unit, row, d)], (thick * 0.86, thick), seed, planted=True, near=True)


def gems():
    s = Shape("big-amber", 61)
    for unit, row, size in BIG_AMBER:
        x, y, z = cave.on_wall(unit, row, 0.04)
        s.use(gem()).ball((x, y, z), size * float(cave.away(unit)) / PANEL.focal, (1.1, 0.8, 0.9), 2, 0.40)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build(throws=False):
    cave.wall((CAME_DOWN, WAY_ON), seed=63, top=2.9)
    cave.floor(73)
    cave.seams(STONES, (), 79, (CAME_DOWN, WAY_ON))
    gems()
    for one in TRUNKS:
        trunk(*one)
    x, y, _ = lying(1188, 664)
    kit.stand(heap(9, 2.10, 0.74, 260), (x, y, 0), index=THING)
    moss_bed.stand()
    hung = overhead.stand()
    one_light(0.0, 9.6, 0.75, 7.2, throws, (hung,))
