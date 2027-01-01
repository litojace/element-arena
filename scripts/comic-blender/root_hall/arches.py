"""Three of the Coliseum's oldest arches in the round wall, earth slumped into
them (roots-cavern.ts ARCHES)."""
import math

import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape, hue
from roots.hall import stone_arch
from roots_deep.cave import Hole, faces_us, on_wall
from roots_deep.matter import pebble, slab_stone

# Across, half its opening, how high its ring starts, which wedges are gone,
# how much of it is filled, which way the earth slopes.
ARCHES = ((1260, 0.60, 1.06, (), 0.42, 0.22, 1), (2347, 0.55, 1.00, (1, 2, 3), 0.62, -0.20, 2), (2923, 0.62, 0.46, (), 0.30, 0.12, 3))
HOLES = tuple(Hole(unit, 598 - (spring + half * 0.5) * 96, half * 188, (spring + half * 0.6) * 118, 1.1, True) for unit, half, spring, *_ in ARCHES)


def slump(half, high, slope, seed):
    s = Shape("slump", seed)
    r = s.rnd
    soils = [hue(c, second="#5a4538", mottle=0.24, grain=14, bump=0.9, worn=0.05, vary=0) for c in ("#7a604c", "#8f735a")]
    for i in range(110):
        u, v = r.uniform(-1, 1), r.random()
        top = high * (1 + slope * 2.2 * u)
        s.use(soils[i % 2]).ball((u * (half + 0.05), -0.12 + 0.85 * v, top * min(1.0, 0.18 + 1.1 * v) - 0.13), r.uniform(0.12, 0.21), (1.25, 1, 0.8), 2, 0.4)
    for i in range(14):
        s.use(pebble(i)).ball((r.uniform(-half, half), r.uniform(-0.32, -0.05), 0.03), r.uniform(0.02, 0.06), (1.3, 1, 0.8), 2, 0.4)
    return s.mesh()


def stand():
    for unit, half, spring, missing, filled, slope, seed in ARCHES:
        x, y, _ = on_wall(unit, 500, 0.10)
        turn = faces_us(unit)
        kit.stand(stone_arch("old-arch", half, spring, pier=0.30, deep=0.42, course=0.25, missing=missing, seed=seed, made=slab_stone, loose=0).mesh(), (x, y, -0.02), 1, turn, THING)
        kit.stand(slump(half, (spring + half) * filled, slope, seed), (x - 0.22 * math.sin(turn), y + 0.22 * math.cos(turn), 0), 1, turn, THING)
