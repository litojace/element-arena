"""The wishing fountain: the Plaza's own basin, and the two bowls over it, which
are a picture of their own, for the live water runs behind and before them."""
import math

import kit
from kinds import THING

from . import borrowed

from plaza import fountain as stone
from plaza.cutting import above

ROUND, TALL = 0.775, 0.60          # its size here: across, and up (it is drawn from lower down)
RX, RY, WALL = 126, 80, 24         # px: its key in the Plaza
RIM = WALL / 76 * TALL             # how high the coping lies
POOL = (WALL - 8) / 76 * TALL      # and the water
GEM, LONG = 1.247, 0.120           # the gem's middle, half its height


def size():
    return ROUND, ROUND * (RX * 0.65 / RY), TALL   # the Plaza's is a little oval


def basin():
    borrowed.move(borrowed.made_by(lambda: stone.basin(f"fountain-basin:{RX}:{RY}:{WALL}")), (0, WALL / 65 * size()[1], 0), size())


def tiers():
    """From the water up."""
    things = borrowed.move(borrowed.made_by(lambda: stone.tiers("fountain-tiers")), (0, 0, 0), size())
    for o in things:
        o.data = above(o.data, POOL / TALL)
    return things


def shade_of_the_tiers():
    """What they take from the basin's light, themselves unseen: every panel
    sets them there."""
    for o in tiers():
        o.visible_camera = o.visible_glossy = False


def gem(glow=0.55):
    """A long cut stone that turns over the water, held by nothing."""
    s = kit.Shape("gem").use(kit.hue("#7fe6ff", second="#d8fbff", rough=0.12, mottle=0.10, grain=3, bump=0, worn=0.5, vary=0, glow=glow))
    belt = lambda z, r, turn: [(r * math.cos(a), r * math.sin(a), GEM + z) for a in [turn + i * math.tau / 6 for i in range(6)]]
    points = [(0, 0, GEM + LONG), *belt(LONG * 0.34, LONG * 0.56, 0.3), *belt(-LONG * 0.10, LONG * 0.56, 0.3), (0, 0, GEM - LONG)]
    ring = [(i, (i + 1) % 6) for i in range(6)]
    faces = [(0, 1 + a, 1 + b) for a, b in ring] + [(7 + a, 7 + b, 1 + b, 1 + a) for a, b in ring] + [(13, 7 + b, 7 + a) for a, b in ring]
    s.add(points, faces)
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)
