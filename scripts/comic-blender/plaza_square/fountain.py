"""The wishing fountain: the Plaza's own basin, and the two bowls over it, which
are a picture of their own, for the live water runs behind and before them."""
import math

import kit
import numpy as np
from kinds import THING

from . import borrowed, water

from plaza import fountain as stone
from plaza.cutting import above
from plaza.turned import turned

ROUND, TALL = 0.775, 0.60          # its size here: across, and up (it is drawn from lower down)
RX, RY, WALL = 126, 80, 24         # px: its key in the Plaza
RIM = WALL / 76 * TALL             # how high the coping lies
POOL = (WALL - 8) / 76 * TALL      # and the water
# How far each tips toward us, so that its water is seen as wide as it was
# painted before: from our height a level bowl shows its edge, or its belly.
# (How much higher it lies for each unit farther from us; by its height.)
TIPS = ((0.0, RIM, 0.355, 0.52, 0.76, 1.0), (0.0, 0.068, 0.155, 0.155, 0.26, 0.26))
GEM, LONG = 1.247, 0.120           # the gem's middle, half its height


def size():
    return ROUND, ROUND * (RX * 0.65 / RY), TALL   # the Plaza's is a little oval


def tipped(things):
    """What is built level, each part of it by its height."""
    for o in things:
        to = o.matrix_basis.copy()
        at = np.array([tuple(to @ v.co) for v in o.data.vertices])
        up = np.interp(at[:, 2], *TIPS) * at[:, 1] / to.to_scale().z
        for v, d in zip(o.data.vertices, up):
            v.co.z += float(d)
        o.data.update()
    return things


def basin(evening):
    things = tipped(borrowed.move(borrowed.made_by(lambda: stone.basin(f"fountain-basin:{RX}:{RY}:{WALL}")), (0, WALL / 65 * size()[1], 0), size()))
    water.fill_all(things, evening)


def _under_the_lip():
    """The Plaza sees its bowls from above; from down here the gap under the
    top one's lip shows, so a ring of stone closes it."""
    s = kit.Shape("under-lip").use(stone.marble()[2])
    turned(s, [(34 * k, 16 * k, 108 - down) for k, down in ((0.78, 3.1), (1.0, 2.5))], n=128)
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)


def tiers(evening):
    """From the water up."""
    things = borrowed.move(borrowed.made_by(lambda: (stone.tiers("fountain-tiers"), _under_the_lip())), (0, 0, 0), size())
    for o in things:
        o.data = above(o.data, POOL / TALL)
    water.fill_all(tipped(things), evening)
    return things


def shade_of_the_tiers(evening):
    """What they take from the basin's light, themselves unseen: every panel
    sets them there."""
    for o in tiers(evening):
        o.visible_camera = o.visible_glossy = False


# The gem's faces, from the one the evening falls on round to the one in its own shade.
CUT = ("#e4fbff", "#a5ecff", "#5fd3f4", "#2fa9dc", "#2c93cf", "#46c0ea")


def gem(glow=0.42):
    """A long cut stone that turns over the water, held by nothing: each face
    its own blue, as the Plaza's (apps/client/src/plaza/plaza-fountain-water.ts)."""
    s = kit.Shape("gem")
    belt = lambda z: [(LONG * 0.56 * math.cos(a), LONG * 0.56 * math.sin(a), GEM + z) for a in [0.3 + math.pi + i * math.tau / 6 for i in range(6)]]
    top, high, low, foot = (0, 0, GEM + LONG), belt(LONG * 0.34), belt(-LONG * 0.10), (0, 0, GEM - LONG)
    for i in range(6):
        j = (i + 1) % 6
        for part, (corners, faces) in enumerate((((top, high[i], high[j]), [(0, 1, 2)]), ((low[i], low[j], high[j], high[i]), [(0, 1, 2, 3)]), ((foot, low[j], low[i]), [(0, 1, 2)]))):
            s.use(kit.hue(CUT[(i + part) % 6], rough=0.12, mottle=0.03, bump=0, worn=0, vary=0, glow=glow)).add(list(corners), faces)
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)
