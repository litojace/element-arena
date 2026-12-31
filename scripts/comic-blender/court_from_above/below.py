"""The court from the top of its wall: the star, the last of the tide lying
still on it, the sand blown up round it (shallows-below)."""
from dataclasses import replace

import trailkit  # noqa: F401
import bpy
import numpy as np
from kinds import LITTLE
from noise import mix, rgb, smooth

import sheets
import world_noise as wn
from drifts import Drifts
from lagoon_court import medallion
from lagoon_court.court import STAR, heaps, on_the_heaps
from lagoon_court.views import PANEL
from shallows_dusk import dusk
from shallows_wreck.things import strewn
from standing import Place, lay_ground

from .views import OUT

SIDE = 11.0
WIDE_VIEW = replace(PANEL, focal=900.0)  # lays the sand as far to each side as we see from here
POOL = (1.43, 1.52)                      # how far the water lies over the star, across and away
LEVEL = 0.028
# The evening sky in it, from its far side to its near one.
SKY = ((-1.0, "#fbd0a0"), (-0.35, "#f3a79a"), (0.25, "#dc93b0"), (0.8, "#a58ac4"), (1.05, "#8d80bf"))


def edge(turn):
    return 1 + 0.050 * np.sin(2 * turn + 0.6) + 0.040 * np.sin(5 * turn + 2.1) + 0.022 * np.sin(9 * turn)


def pool():
    turn = np.linspace(0, 2 * np.pi, 480)
    out = np.linspace(0, 1, 160)[:, None] ** 0.8
    reach = out * edge(turn)[None]
    x, y = medallion.MIDDLE[0] + POOL[0] * np.cos(turn) * reach, medallion.MIDDLE[1] + POOL[1] * np.sin(turn) * reach
    down = -np.sin(turn) * reach + (wn.at(x / 2.4, y, 0.5, 521, 4) - 0.5) * 0.35
    col = np.stack([np.interp(down, [d for d, _ in SKY], [rgb(c)[i] for _, c in SKY]) for i in range(3)], -1)
    cloud = smooth(0.54, 0.66, wn.at(x / 3.0, y, 0.42, 522, 5))
    col = mix(col, rgb("#ffe2c4"), cloud * 0.45)
    rim = np.broadcast_to(out, x.shape)
    col = mix(col, rgb("#b98a86"), smooth(0.86, 1.0, rim) * 0.55)  # so thin there that the stones show
    foam = smooth(0.965, 0.985, rim) * smooth(0.34, 0.52, wn.at(x, y, 0.18, 523, 3))
    sheets.lay("tide-pool", x, y, np.full(x.shape, LEVEL), col, index=LITTLE, foam=foam, rough=0.35, still=0.7)


def build(camera, look_only=False):
    p = Place(PANEL, Drifts(heaps=tuple(heaps()), bare=STAR, seed=4))
    lay_ground(WIDE_VIEW, (2.6, 17.0), p.ground)
    medallion.star()
    medallion.rings(16.5, near=2.8, sides=lambda y: SIDE, unpenned=20.0)
    pool()
    on_the_heaps(p)
    strewn(p, [(1420, 5.32, 0.75), (2300, 5.6, 0.7), (900, 6.2, 0.8), (2700, 7.0, 0.7)])
    for thing in bpy.context.scene.objects:
        thing.location.y += OUT
    dusk()
    return camera
