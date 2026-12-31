"""The Lagoon Court with the tide out, in the evening: the star in its floor,
sand blown up in four heaps, the low wall behind (`court` in
backdrops/shallows-ground.ts names each heap's place and foot)."""
import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from shallows_dusk import dusk
from shallows_marsh import plants
from shallows_wreck.things import strewn
from standing import Place, lay_ground, pebbles

from drifts import Drifts

from . import medallion, wall
from .views import PANEL

# Across, the row its near foot shows on, half as wide (the picture's units), how high, how deep.
HEAPS = ((722, 747, 290, 0.29, 1.05), (1205, 639, 158, 0.25, 1.0), (2485, 634, 122, 0.21, 0.9), (2917, 760, 295, 0.23, 1.0))
STAR = (*medallion.MIDDLE, medallion.WIDE)
REEDS = ((0, 0.10, 0.44, 0), (1, -0.08, 0.50, 1), (3, -0.16, 0.42, 2))  # on which heap, how far off its middle, how tall


def heaps():
    for u, row, half, high, deep in HEAPS:
        away = PANEL.away_at(row) + deep * 0.86
        x, y = PANEL.spot(u, away)
        yield x, y, half * away / PANEL.focal * 1.06, deep, high


def on_the_heaps(p):
    """Reeds on the sand, a little this side of each heap's top."""
    places = tuple(heaps())
    for i, off, tall, seed in REEDS:
        x, y, *_ = places[i]
        x, y, z = p.on(x + off, y - 0.16)
        kit.stand(p.mesh(plants.reeds, seed), (x, y, z - 0.02), tall, 0.5 * seed, index=THING)


def floor(p, spots, seed):
    """The paving and wall, the ground laid over it, what the tide left."""
    lay_ground(PANEL, (3.3, wall.FOOT + 0.4), p.ground)
    medallion.lay(wall.FOOT)
    wall.build()
    r = np.random.default_rng(seed)
    pebbles(p, [(float(r.uniform(-50, 3650)), float(4.6 + 12 * r.random() ** 1.6)) for _ in range(90)], colour="#a89a8c", light="#d9cbb4")
    strewn(p, spots)


def build(camera, look_only=False):
    p = Place(PANEL, Drifts(heaps=tuple(heaps()), bare=STAR, seed=4))
    r = np.random.default_rng(61)
    floor(p, [(1420, 5.32, 0.75)] + [(float(r.choice((r.uniform(60, 1000), r.uniform(2650, 3540)))), float(9.5 + 8 * r.random()), float(r.uniform(0.6, 0.9))) for _ in range(14)], 62)
    on_the_heaps(p)
    dusk()
    return camera
