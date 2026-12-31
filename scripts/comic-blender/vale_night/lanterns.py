"""The lamps the hunt carries: each a small glass one hung from a crook, held
up over somebody's head behind the crowd (chapters/finale-hunt.ts)."""
import math

import trailkit  # noqa: F401
import kit
import lamps
import things
from kinds import THING
from standing import Place
from trails_end import ground
from vale.props import iron, wood

from .views import PANEL

AWAY = 11.6  # before the signpost, behind the crowd
# Across the picture, the row its glass shows on, its size, the crook's side.
# Three on each side of the signpost, whose boards reach from 752 to 1021.
HELD = ((470, 424, 0.92, 1), (598, 384, 0.96, -1), (676, 430, 1.02, 1), (1070, 390, 0.92, 1), (1208, 432, 1.02, 1), (1338, 402, 0.92, 1))
TALL = 0.215  # a lantern, from its foot to its ring


def lantern(s, at):
    """Four bars round a glass, under a brass cap with a ring."""
    x, y, z = at
    s.use(kit.painted("lantern-brass", "#b98a4a", second="#8a6234", rough=0.5, metal=0.4, worn=0.4))
    s.lathe([(0.062, -0.012), (0.070, 0.0), (0.060, 0.016), (0.02, 0.018)], 14, at)
    s.lathe([(0.072, 0.138), (0.066, 0.150), (0.036, 0.176), (0.020, 0.182), (0.018, 0.196), (0.004, 0.198)], 14, at)
    for i in range(4):
        a = math.pi / 4 + i * math.pi / 2
        s.tube([(x + 0.056 * math.cos(a), y + 0.056 * math.sin(a), z + 0.010), (x + 0.060 * math.cos(a), y + 0.060 * math.sin(a), z + 0.142)], 0.0085, 6)
    s.tube([(x + 0.016 * math.cos(t * kit.TAU / 10), y, z + 0.208 + 0.016 * math.sin(t * kit.TAU / 10)) for t in range(11)], 0.004, 5)
    s.use(things.lantern_glass("#ffc868", 1.25)).lathe([(0.004, 0.018), (0.040, 0.020), (0.050, 0.060), (0.050, 0.105), (0.038, 0.138), (0.004, 0.139)], 14, at)


def crook(s, top, side):
    """A bent staff, thick at the hand, from the ground to over the lamp."""
    r = s.rnd
    lean = r.uniform(-0.03, 0.03)
    bend = [(side * 0.062 * (1 + math.cos(a)), 0, top - 0.055 + 0.070 * math.sin(a)) for a in (i * math.pi / 14 for i in range(13))]
    s.use(wood(2)).tube([(side * 0.15 + lean, 0, -0.05), (side * 0.14 + lean * 0.4, 0, top * 0.45), (side * 0.126, 0, top - 0.14), *bend],
                        [0.019, 0.017, 0.0145, *(0.014 - 0.0005 * i for i in range(13))], 8)
    s.use(iron()).tube([(0, 0, top - 0.030), (0, 0, top - 0.004)], 0.005, 5)
    # Where it stands, the road is trodden dark round its foot.
    s.use(kit.painted("trodden-earth", "#6e5a58", rough=1.0, worn=0.0)).lathe([(0.066, -0.004), (0.044, 0.008), (0.024, 0.016), (0.004, 0.018)], 18, (side * 0.15 + lean, 0, 0))


def hold_up():
    """Stands them all, each with its light."""
    p = Place(PANEL, ground)
    for i, (unit, row, size, side) in enumerate(HELD):
        x, y, z = p.at(unit, AWAY)
        glass = PANEL.eye - (row - PANEL.horizon) * AWAY / PANEL.focal - z  # over the ground
        s = kit.Shape(f"held-lamp-{i}", i + 1)
        lantern(s, (0, 0, glass / size - 0.08))
        crook(s, glass / size - 0.08 + TALL, side)
        kit.stand(s.mesh(), (x, y, z), size, 0.0, THING)
        lamps.light((x, y - 0.16, z + glass), 8.5, "#ffb565", 0.05)
