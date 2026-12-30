"""Coilworks' near land: the street, the depot's roof, the dark street, the
tram, the works, the Magnet Yard, and the Conductor Ring."""
import numpy as np

import kit
import lamps
from camera import GROUND, UNIT
from kinds import THING
from kit import Shape, hue
from nature import scree
from placing import place
from terrain import Terrain

from . import depot, palette as P, ring, works
from .land import DECK, ROOF, Yard
from .light import stormlight
from .machines import cart
from .props import KINDS, LAMPS
from .town import street

TOP = 110
TURNS = {"cableSpool": 0.4, "goldSpool": 0.4, "tinBucket": 3.0, "warningCone": 0.5, "steelCrate": 0.3, "laundryBasket": 0.4}
SHAPES = {"bluePuddle": 3, "goldPuddle": 3}
YARD = (27.75, 32.25)
# Each row of houses: from x to x, how far off, how large, the share with light.
ROWS = (
    (-0.4, 7.35, 4.75, 0.84, 0.80), (-0.7, 7.5, 3.72, 0.98, 0.85),
    (ROOF[0], ROOF[1], 6.0, 0.95, 0.75),
    (12.4, 17.8, 4.75, 0.84, 0.0), (12.8, 17.4, 3.72, 0.98, 0.0),
    (17.8, 22.7, 4.75, 0.84, 0.8), (17.7, 22.9, 3.90, 0.90, 0.65),
    (27.4, 32.1, 4.75, 0.84, 0.75), (27.5, 32.0, 3.95, 0.92, 0.7),
)


def rows(terrain):
    """Houses shoulder to shoulder behind the road."""
    lit, dark = street(True), street(False)
    r = np.random.default_rng(840)
    for i, (x0, x1, y, k, share) in enumerate(ROWS):
        x, n = x0 + k * 0.5, i * 3
        while x < x1 - k * 0.35:
            alight = r.random() < share
            size, py = k * float(r.uniform(0.94, 1.08)), y + float(r.uniform(-0.05, 0.10))
            kit.stand((lit if alight else dark)[n % 8], (x, py, float(terrain.ground(x, py)) - 0.01), size, 0, THING)
            if alight and i % 2 and r.random() < 0.6:
                lamps.light((x, py - 0.65, 0.35), 1.7, "#ffb95e", 0.15)
            x += size * 1.04
            n += int(r.integers(1, 4))


def magnet_yard(terrain, stop):
    """A fence of rail ends, and the carts flung against it in two heaps."""
    s = Shape("yardFence", 7)
    y = 3.22
    z = float(terrain.ground(stop, y))
    x = YARD[0]
    while x < YARD[1]:
        s.use(P.iron()).box((x, y, 0.24 + s.rnd.uniform(-0.02, 0.02)), (0.055, 0.055, 0.56), 0.008)
        x += 0.17
    for up in (0.42, 0.15):
        s.use(P.steel(1)).box((sum(YARD) / 2, y - 0.035, up), (YARD[1] - YARD[0] + 0.1, 0.035, 0.05), 0.006)
    kit.stand(s.mesh(), (0, 0, z), index=THING)
    paints = (hue("#a96a58", second="#d59478", mottle=0.2, worn=0.4), hue("#5b9a8c", second="#8accb4", mottle=0.2, worn=0.4), P.steel(0))
    carts = [cart(850 + i, m) for i, m in enumerate(paints)]
    heap = ((-0.46, 0.0, 0.0, 0), (0.0, 0.0, 0.0, 1), (0.46, 0.0, 0.0, 2), (-0.24, 0.10, 0.36, 1), (0.24, 0.06, 0.355, 0), (0.02, 0.10, 0.70, 0))
    for side, middle in ((-1, stop - 0.80), (1, stop + 0.78)):
        for i, (dx, dy, dz, m) in enumerate(heap):
            o = kit.stand(carts[(m + (side > 0)) % 3], (middle + side * dx, y - 0.36 + dy, z + dz), 0.98, 0, THING)
            o.rotation_euler.y = 0.0 if dz == 0 else side * (0.10, -0.14, 0.42)[i - 3]


def build(layout):
    terrain = Terrain(layout)
    yard = Yard(terrain)
    yard.heights()
    terrain.mesh(yard.colours(), (P.CINDER_DARK, P.CINDER, 4))
    yard.pave()
    placements = layout["placements"]
    stops = [x / UNIT for x, _ in layout["stops"]]
    rows(terrain)
    depot.roof_edge(stops[1])
    depot.track(terrain, stops[3])
    works.hall(stops[4])
    magnet_yard(terrain, stops[5])
    ring.wall(32.33, stops[6], stops[7])
    ring.deck(terrain, stops[8])

    foot = lambda p: (p["x"] / UNIT, GROUND.y_at(p["y"]), 0.0) if p["x"] / UNIT > DECK else terrain.foot(p["x"], p["y"], 40)
    place(terrain, placements, KINDS, turns=TURNS, shapes=SHAPES, little=("bluePuddle", "goldPuddle"), foot=foot)
    yard.litter([scree(1, hue(P.CINDER_LIT, worn=0.3)), scree(2, hue(P.CINDER_DARK, worn=0.3))], placements)
    ring.current(placements, foot)
    lamps.light_props(placements, foot, LAMPS)
    stormlight()
    lamps.kindle()
    return GROUND, (0, layout["width"], TOP, layout["height"])
