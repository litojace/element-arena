"""The sand the cast stands on, and the sea from its edge outward."""
import numpy as np
from noise import smooth
from shallows_wreck import things

import world_noise as wn
from shallows_light import daylight
from standing import Place, lay_ground, pebbles
from tidal_flats import LEVEL, Flats

from .views import PANEL

SHORE = 9.6  # how far ahead the water begins


class Beach(Flats):
    """Firm sand that goes down into the sea at once, without the Flats' pools."""

    def heights(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        out = k.y + 0.35 * np.sin(k.x * 0.8 + 1) + (k.bank - 0.5) * 0.7
        return super().heights(x, y, k) + 0.03 * smooth(8.9, 8.0, out) - 0.42 * smooth(SHORE - 1.0, SHORE + 2.6, out)


GROUND = Beach(shore=14.0, firm=(5.4, 8.2), pools=0.0)


def strew(p):
    r = np.random.default_rng(12)
    spots = [(float(r.uniform(20, 3580)), float(r.uniform(8.1, 8.8)), float(r.uniform(0.4, 0.6))) for _ in range(20)]
    spots += [(2440, 5.3, 0.6), (2620, 5.6, 0.5), (700, 5.25, 0.55), (3000, 5.5, 0.6), (1960, 5.15, 0.5)]
    things.strewn(p, [s for s in spots if p.on(*p.camera.spot(s[0], s[1]))[2] > LEVEL + 0.02])


def build(camera, look_only=False):
    p = Place(PANEL, GROUND)
    lay_ground(camera, (3.6, 30.0), GROUND)
    pebbles(p, ((float(u), float(a)) for u, a in np.random.default_rng(5).uniform((-50, 5.0), (3650, 8.4), (70, 2))), colour="#a89a8c", light="#d9cbb4")
    strew(p)
    GROUND.pour(camera, reach=(5.0, 120.0))
    daylight()
    return camera
