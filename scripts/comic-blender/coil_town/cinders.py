"""The yards' ground: cinders and gravel trodden flat, wheel ruts through
them."""
import trailkit  # noqa: F401
import numpy as np
from coilworks import palette as P
from noise import mix, rgb, smooth

import world_noise as wn
from coil_town import wet
from standing import Place, lay_ground, pebbles

F = np.float32


class Cinders:
    def __init__(self, level=()):
        self.level = level              # where a pool lies: (x, y, how far round)

    def Lie(self, x, y):  # noqa: N802 (a ground's noise goes by this name)
        x, y = np.asarray(x, F), np.asarray(y, F)
        n = lambda size, k, octaves=4: wn.at(x, y, size, k, octaves)
        lie = lambda: None
        lie.x, lie.y, lie.wide, lie.mid, lie.fine = x, y, n(3.4, 21), n(0.9, 22), n(0.13, 23, 3)
        lie.gap = np.full_like(x, -1.0)
        return lie

    def heights(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        rise = (k.mid - 0.5) * 0.05 + (k.fine - 0.5) * 0.030
        for at_x, at_y, half in self.level:
            off = np.hypot(k.x - at_x, (k.y - at_y) / wet.DEEP) / half
            rise = rise * smooth(0.8, 1.5, off) + 0.012 * np.exp(-((off - 1.25) / 0.16) ** 2)
        return rise

    def colours(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        col = mix(rgb(P.CINDER), rgb(P.CINDER_LIT), smooth(0.45, 0.70, k.mid * 0.5 + k.wide * 0.5))
        col = mix(col, rgb(P.CINDER_DARK), smooth(0.50, 0.32, k.mid * 0.6 + k.fine * 0.4) * 0.8)
        return np.clip(col * (0.82 + 0.36 * k.fine[..., None]), 0, 1), np.ones_like(k.x)


def lay(camera, pools=(), far=42.0):
    """Down to the houses' street, with its stones; `pools` (across, row, half
    as wide as it shows) lie level in it."""
    at = [(*camera.spot(unit, camera.away_at(row)), half * camera.away_at(row) / camera.focal) for unit, row, half in pools]
    ground = Cinders(at)
    lay_ground(camera, (4.2, far), ground)
    place = Place(camera, ground)
    for i, (unit, row, half) in enumerate(pools):
        wet.pool(camera, unit, row, half, 190 + i)
    r = np.random.default_rng(47)
    rows = r.uniform(585, 895, 620)
    pebbles(place, [(u, camera.away_at(row)) for u, row in zip(r.uniform(-20, 3620, 620), rows)], 48, P.CINDER_LIT, "#a9a5b8")
    return place
