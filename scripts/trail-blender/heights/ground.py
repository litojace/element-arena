"""Dozy Heights' near land: the dock, the floating stones and the bridges
between them, and the sea of cloud they float in."""
import math

import cloudsea
import kit
import lamps
import meadow
from apart import stand_apart
from camera import GROUND, UNIT
from decking import boardwalk, rope_bridge
from kinds import THING
from kit import Shape, hue
from nature import flowers
from paving import cobbles, landing
from placing import place
from terrain import Terrain, stand_landmark

from . import nest, props
from . import palette as P
from .dreams import lost_dreams
from .land import Islands
from .light import evening

TOP = 110
TURNS = {"puffTree": math.pi, "crystals": 0.4, "barrel": math.pi}
SHAPES = {"puffTree": 6, "crystals": 3, "barrel": 2, "pillows": 3, "cloudSheep": 2}
AFLOAT = ("airship", "perch", "lostDreams")
FAR_EDGE = 60
# Trees right behind the star globe and the mortar's sign: how far each moves
# along the stone (painting units).
TREES_APART = {("starGarden", "puffTree", 530): 118, ("nestFoot", "puffTree", 514): 54}
SEA = -1.35         # the cloud's level under the stones
INTO = 0.24         # how far a bridge reaches over the turf at both its ends


def marble_steps(terrain, x0, x1):
    """Marble slabs floating one after another over the last gap."""
    n = max(2, round((x1 - x0) / 0.56))
    s = Shape("marble-steps")
    for i in range(n):
        x = x0 + (i + 0.5) * (x1 - x0) / n
        w, up = (x1 - x0) / n * 0.45, 0.02 * (-1) ** i
        s.move((x, float(terrain.road_y(x)), up), (0, 0, 0), (1, 1.75, 1))
        s.use(props.marble(0)).lathe([(w, -0.09), (w * 1.02, -0.02), (w * 0.95, 0.0), (0.02, 0.004)], 28)
        s.use(hue(P.ROCK, second=P.ROCK_LIT, strata=(P.ROCK_DEEP, 9), worn=0.35)).lathe([(0.015, -0.52), (w * 0.35, -0.32), (w * 0.72, -0.17), (w * 0.94, -0.085)], 16, wobble=0.3, smooth=False)
    s.move()
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def kerbs(terrain, *ends):
    """A marble kerb where the road stops at a stone's edge: (x, side)."""
    s = Shape("kerbs")
    for x, side in ends:
        y, half = float(terrain.road_y(x)), float(terrain.road_half(x))
        for j in range(5):
            s.use(props.marble(j % 2)).box((x + side * 0.05, y - half + (j + 0.5) * 2 * half / 5, 0.0), (0.14, 2 * half / 5 - 0.015, 0.11), 0.016)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def cross(terrain, islands):
    """The dock, the road on each stone, and what joins them."""
    spans = islands.spans
    quay = spans[0][0] + 0.46
    boardwalk(terrain, quay, bed=SEA - 1.0)
    flags = [hue(c, second=P.MARBLE_LIT, mottle=0.10, worn=0.4, vary=0) for c in P.FLAGS]
    for i, (x0, x1) in enumerate(spans):
        start = quay + 0.06 if i == 0 else x0 + INTO - 0.06
        end = islands.road_end - 0.1 if i == len(spans) - 1 else x1 - INTO + 0.06
        cobbles(terrain, start, end, flags, seed=560 + i, size=0.33, gap=0.022, up=0.03)
    for (_, x0), (x1, _) in list(zip(spans, spans[1:]))[:-1]:
        rope_bridge(terrain, x0 - INTO, x1 + INTO)
    x0, x1 = spans[-2][1], spans[-1][0]
    kerbs(terrain, (x0 - INTO, 1), (x1 + INTO, -1))
    marble_steps(terrain, x0 - INTO + 0.16, x1 + INTO - 0.16)


def build(layout):
    terrain = Terrain(layout)
    islands = Islands(terrain, layout)
    islands.heights()
    islands.mesh()
    islands.sow()
    islands.hang()
    cross(terrain, islands)

    def foot(p):
        x, y = p["x"] / UNIT, GROUND.y_at(p["y"])
        if p["kind"] in AFLOAT:
            return x, y, 0.0
        if p["x"] / UNIT < islands.spans[0][0] + 0.4:  # on the dock
            return x, y, 0.0
        return terrain.foot(p["x"], p["y"], FAR_EDGE)

    placements = stand_apart(layout["placements"], TREES_APART)
    lair = next(p for p in placements if p["kind"] == "nest")
    x, y, k = lair["x"] / UNIT, GROUND.y_at(lair["y"]), lair["k"]
    landing(terrain, x, y - 0.45, 2.75 * k, props.marble, up=0.10)  # over the grass it stands in
    stand_landmark(nest.nest(), (x, y, 0.02), k, layout)
    place(terrain, placements, props.kinds(), turns=TURNS, shapes=SHAPES, skip=("nest", "lostDreams"), foot=foot)
    kit.stand(props.moorings(placements, foot), (0, 0, 0), index=THING)
    for p in placements:
        if p["kind"] == "lostDreams":
            lost_dreams(foot(p), p["k"])
    meadow.drifts(terrain, [flowers(70 + i, P.BLOSSOM[i:] + P.BLOSSOM[:i], "#5f9a80") for i in range(3)], placements, islands.open, 70, seed=561, size=(0.5, 0.85))
    x0, x1 = -2.0, terrain.width + 2.0
    cloudsea.spread(x0, x1, -4.0, 11.4, SEA, seed=700, swell=0.85, every=2.6)
    cloudsea.bank(x0, x1, -4.35, -0.02)
    evening()
    lamps.light_props(placements, foot, {**props.LAMPS, "nest": nest.LAMPS})
    lamps.kindle()
    return GROUND, (0, layout["width"], TOP, layout["height"])
