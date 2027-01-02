"""The court from the top of its wall: the last of the tide lying still in a
hollow of his sand, the sand blown up round it (shallows-below), and the same
from nearer (shallows-below-near)."""
from dataclasses import replace

import trailkit  # noqa: F401
import bpy
import numpy as np

import still_water
from kinds import LITTLE
from lagoon_court.court import heaps, on_the_heaps
from lagoon_court.floor import MIDDLE
from lagoon_court.views import PANEL
from shallows_dusk import IN_WATER, IN_WATER_STRONG, dusk
from shallows_wreck.things import little
from standing import Place, pebbles

from . import sand
from .views import ABOVE, OUT, SEEN

# Its edge catches no light of its own (`light`): a bright line all round would
# close it off like a ring on the floor.
# The evening sky in it, from its near side, that shows what is high up, to its
# far one; the climbs we see there (tangents of how steeply we look down).
SKY = replace(IN_WATER, colours=("#7d78c4", "#a585c6", "#d98fb4", "#f3a896", "#fccf9c"))
CLIMBS = (0.70, 1.16)

# What the tide left: across, away, how large. A scallop lies aslant, its far
# edge up: so far into the sand, or its shadow starts clear of it.
LEFT = ((1420, 5.32, 0.75), (2300, 5.6, 0.7), (900, 6.2, 0.8), (2700, 7.0, 0.7), (1130, 9.0, 0.7), (2330, 10.2, 0.7), (1440, 11.2, 0.6))
SHELL_IN = 0.036


def pool(ground):
    """A level sheet over the hollow: it ends where the sand comes up."""
    x, y = np.meshgrid(MIDDLE[0] + np.linspace(-2.1, 2.1, 900, dtype=np.float32), MIDDLE[1] + np.linspace(-2.1, 2.3, 900, dtype=np.float32))
    deep = np.maximum(sand.LEVEL - ground.heights(x, y), 0) * 0.75
    water = still_water.over("tide-pool", x, y, np.full(x.shape, sand.LEVEL, np.float32), deep, np.zeros_like(x), still_water.mirror("tide-pool", bed="#e2b9a0", light="#c08a70", waves=0.10, most=0.92))
    water.visible_shadow = False  # or the sand under it lies in its shade


def build(camera, look_only=False, seen=SEEN["panel"]):
    ground = sand.Sand(heaps=tuple(heaps()), seed=4)
    p = Place(PANEL, ground)
    sand.lay(ground, *seen)
    pool(ground)
    on_the_heaps(p)
    r = np.random.default_rng(64)
    pebbles(p, [(float(r.uniform(-200, 3800)), float(r.uniform(4.6, 12))) for _ in range(150)], colour="#8f7f78", light="#dccab2", size=1.5)
    for i, (unit, away, size) in enumerate(LEFT):
        pressed = SHELL_IN * size if little(i).name.startswith("scallop") else 0.0
        p.stand(little, i, unit, away, size, float(p.r.uniform(-1.2, 1.2)), LITTLE, sink=pressed)
    for thing in bpy.context.scene.objects:
        thing.location.y += OUT
    dusk()
    still_water.reflect_sky(ABOVE, SKY, IN_WATER_STRONG, CLIMBS)
    return camera
