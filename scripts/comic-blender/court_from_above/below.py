"""The court from the top of its wall: the last of the tide
lying still on the shell drawn in it, the sand blown up round it (shallows-below)."""
from dataclasses import replace

import trailkit  # noqa: F401
import bpy
import numpy as np
from noise import smooth

import still_water
import world_noise as wn
from lagoon_court.court import heaps, on_the_heaps
from lagoon_court.floor import MIDDLE, Floor
from lagoon_court.views import PANEL
from shallows_dusk import IN_WATER, IN_WATER_STRONG, dusk
from shallows_wreck.things import strewn
from standing import Place, lay_ground

from .views import ABOVE, OUT

WIDE_VIEW = replace(PANEL, focal=900.0)  # lays the sand as far to each side as we see from here
POOL = (1.43, 1.52)                      # how far the water lies over the shell, across and away
FAR_SIDE = 1.20                           # so much further there: up to the claws of whoever looks in, or it is mirrored on dry sand
LEVEL = 0.028
# The evening sky in it, from its near side, that shows what is high up, to its
# far one; the climbs we see there (tangents of how steeply we look down).
SKY = replace(IN_WATER, colours=("#7d78c4", "#a585c6", "#d98fb4", "#f3a896", "#fccf9c"))
CLIMBS = (0.70, 1.16)


def edge(turn):
    return 1 + 0.050 * np.sin(2 * turn + 0.6) + 0.040 * np.sin(5 * turn + 2.1) + 0.022 * np.sin(9 * turn)


def pool():
    turn = np.linspace(0, 2 * np.pi, 480)
    out = np.linspace(0, 1, 160)[:, None] ** 0.8
    reach = out * edge(turn)[None]
    long = POOL[1] * np.where(np.sin(turn) > 0, FAR_SIDE, 1.0)
    x, y = MIDDLE[0] + POOL[0] * np.cos(turn) * reach, MIDDLE[1] + long * np.sin(turn) * reach
    rim = np.broadcast_to(out, x.shape)
    deep = 0.12 * np.clip((1 - rim) / 0.34, 0, 1) ** 1.3  # so thin at its edge that the sand shows
    lit = smooth(0.984, 0.992, rim) * smooth(0.56, 0.68, wn.at(x, y, 0.30, 523, 3)) * 0.35
    way = slice(None, None, -1)
    water = still_water.over("tide-pool", x[way], y[way], np.full(x.shape, LEVEL), deep[way], lit[way], still_water.mirror("tide-pool", bed="#c8a07c", light="#dfae88", waves=0.10, most=0.92))
    water.visible_shadow = False  # or the shell under it lies in its shade


def build(camera, look_only=False):
    p = Place(PANEL, Floor(slant=1.0, heaps=tuple(heaps()), seed=4))
    lay_ground(WIDE_VIEW, (2.6, 17.0), p.ground)
    pool()
    on_the_heaps(p)
    strewn(p, [(1420, 5.32, 0.75), (2300, 5.6, 0.7), (900, 6.2, 0.8), (2700, 7.0, 0.7)])
    for thing in bpy.context.scene.objects:
        thing.location.y += OUT
    dusk()
    still_water.reflect_sky(ABOVE, SKY, IN_WATER_STRONG, CLIMBS)
    return camera
