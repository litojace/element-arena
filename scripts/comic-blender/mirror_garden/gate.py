"""The garden's gate from the road: marble piers and gilt leaves standing open
in a tall hedge, and right behind them the Glare, a wall of white from hedge to
hedge that nobody walks through (mirror-garden-gate)."""
import math

import trailkit  # noqa: F401
import kit
from glass_town.stone import polished
from kinds import GLASS, LITTLE, THING
from kit import Shape
from promenade.props import gilt, sunburst

from promenade_hours import GARDEN_GATE

from . import ground, hedges, mirrors
from .views import PANEL, Spot

X0, X1, FOOT = 1960, 2620, 676
PIER, TALL, MID = 104, 466, 2290
LEAF = 190                                   # how wide an open leaf shows
SHRUBS = ((1560, 722, 250, "balls"), (3070, 722, 260, "cone"))


def pier(unit, seed):
    at, s = Spot(PANEL, unit, FOOT + 10), Shape("pier", seed)
    k, w = at.k, PIER * at.k
    y = at.y + w / 2
    up = lambda a, b, out, n, soft=0.008: s.use(polished(n)).box((at.x, y, (a + b) / 2 * k), (w + out * k, w + out * k, (b - a) * k), soft)
    up(0, 34, 36, 0)
    up(34, 46, 20, 1)
    for i in range(5):                       # five courses, a fine joint between
        up(46 + i * 68, 46 + (i + 1) * 68 - 2.5, 0, i + seed)
    up(386, 398, 14, 1)
    up(398, 418, 34, 2)
    up(418, 428, 16, 0)
    s.use(gilt()).box((at.x, y, 392 * k), (w + 17 * k, w + 17 * k, 5 * k), 0.002)
    for side in (-1, 1):                     # a sunk panel's gilt edge, a sun in it
        s.box((at.x + side * 33 * k, at.y - 1.5 * k, 232 * k), (3.5 * k, 4 * k, 220 * k), 0.001)
    for z in (122, 342):
        s.box((at.x, at.y - 1.5 * k, z * k), (69 * k, 4 * k, 3.5 * k), 0.001)
    sunburst(s, at.x, at.y - 1.5 * k, 232 * k, 27 * k, whole=True)
    s.lathe([(16 * k, 0), (24 * k, 5 * k), (12 * k, 12 * k), (14 * k, 18 * k)], 24, (at.x, y, 428 * k))
    s.ball((at.x, y, 480 * k), 39 * k, n=4)
    s.lathe([(5 * k, 0), (8 * k, 7 * k), (1 * k, 20 * k)], 12, (at.x, y, 516 * k))
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def leaf(side):
    """One of them, swung back along the hedge: bars under a rail that climbs to
    the pier, a sun in its middle."""
    hinge = (X0 - PIER if side < 0 else X1 + PIER)
    at, s = Spot(PANEL, hinge, FOOT + 4), Shape("gate-leaf", side + 2)
    k = at.k
    spot = lambda u, z: (at.x + side * u * LEAF * k, at.y - (10 + 26 * u) * k, z * k)
    high = lambda u: 300 - 120 * u ** 1.7
    s.use(gilt())
    for i in range(10):
        u = i / 9
        end = i in (0, 9)
        top = high(u) + (22 if not end else 34)
        s.tube([spot(u, 6), spot(u, top)], (4.6 if end else 2.7) * k, 10)
        x, y, z = spot(u, top)
        s.lathe([(2.5 * k, 0), (6.5 * k, 7 * k), (3.5 * k, 14 * k), (0.4 * k, 26 * k)], 10, (x, y, z))
    for rail, thick in ((lambda u: 20, 5), (lambda u: 118, 4), (high, 5)):
        s.tube([spot(i / 16, rail(i / 16)) for i in range(17)], thick * k, 10)
    x, y, z = spot(0.5, 190)
    s.ball((x, y, z), 30 * k, (1, 0.35, 1), 3)
    for i in range(16):
        a, far = i * math.tau / 16, (52 if i % 2 else 64) * k
        s.tube([(x + 30 * k * math.cos(a), y, z + 30 * k * math.sin(a)), (x + far * math.cos(a), y, z + far * math.sin(a))], [3.4 * k, 0.8 * k], 6)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _veil(cover, low, top, strong):
    """Light that hides what is behind it, all the less the higher up: `cover`
    of it until `low`, none from `top` on."""
    m = kit.D.materials.new("veil-of-light")
    m.use_nodes = True
    n = kit.Nodes(m)
    n.tree.nodes.remove(n.shader)
    up = n.add("SeparateXYZ", {0: n.add("NewGeometry").outputs["Position"]}).outputs[2]
    white = n.add("Emission", {0: kit.linear("#fffaee"), 1: strong})
    both = n.add("MixShader", {0: n.ramp(up, low, top, cover, 0), 1: n.add("BsdfTransparent").outputs[0], 2: white.outputs[0]})
    n.tree.links.new(both.outputs[0], n.tree.nodes["Material Output"].inputs[0])
    return m


def wall_of_light():
    """A sheet of it between the piers, which lights the road, and a thinner one
    before the two mirrors that are half lost in it."""
    for row, cover, strong in ((FOOT - 6, 1.0, 3.2), (FOOT + 1, 0.30, 1.6)):
        at, s = Spot(PANEL, MID, row), Shape("glare", row)
        w, k = (X1 - X0) / 2 + 30, at.k
        s.use(_veil(cover, 190 * k, 420 * k, strong)).sheet([[(at.x - w * k, at.y, z * k), (at.x + w * k, at.y, z * k)] for z in (0, 440)], smooth=False)
        kit.stand(s.mesh(), (0, 0, 0), index=GLASS).visible_shadow = False   # the light behind it falls through, on to the road
    for x, tall, turn, seed in ((-130, 297, 0.14, 1), (160, 244, -0.14, 2)):
        mirrors.stand(PANEL, MID + x, FOOT - 3, tall, turn, seed).pass_index = LITTLE


def build(camera, look_only=False):
    ground.gravel(PANEL, 905, 640, 2600)
    wall_of_light()
    for side, (x0, x1) in ((-1, (-300, X0 - PIER / 2)), (1, (X1 + PIER / 2, 3900))):
        hedges.wall(PANEL, x0, x1, FOOT - 6, 362, cornice=15, seed=570 + side)
        leaf(side)
        pier(X0 - PIER / 2 if side < 0 else X1 + PIER / 2, side + 2)
    hedges.pilasters(PANEL, (110, 620, 1130, 3330), FOOT - 6, 326, seed=30)
    for i, (x0, x1) in enumerate(((650, 1500), (2960, 3340))):
        hedges.bed(PANEL, x0, x1, 704, 54, 230 if i == 0 else 110, seed=40 + i)
    for i, shrub in enumerate(SHRUBS):
        hedges.clipped(PANEL, *shrub, i)
    GARDEN_GATE.light()
    return camera
