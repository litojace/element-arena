"""Pearlwater Shallows' ground: the Flats, banks of pale sand with channels
between them, and the sea over them. Before Tidelotl is won the tide is out
and water lies only in the channels; after, it stands just under the
boardwalk."""
import cv2
import numpy as np

import water
from camera import GROUND, UNIT
from noise import mix, rgb, smooth

from . import palette as P
from .sandbank import COURT

F = np.float32
SAND = -0.27                   # the Flats' middle height, under the deck
LEVEL = {"out": -0.300, "in": -0.105}
# How much lower than the rest each scene's sand lies.
WET = {"lilyPans": 0.045, "current": 0.055, "marsh": 0.035}
# What stands in a pool of its own: how deep, how far to each side (widths).
FOOTING = {"reef": (0.09, 0.75), "reeds": (0.05, 0.6), "reedBed": (0.05, 0.6), "seedling": (0.07, 1.1), "ruinColumn": (0.10, 1.4),
           "ruinStump": (0.10, 1.4), "tidePool": (0.13, 0.50), "lilyPan": (0.12, 0.62), "frostPool": (0.12, 0.55), "wreck": (0.07, 0.5)}
# What lies flat has its foot at its near bank.
FLAT = ("tidePool", "lilyPan", "frostPool")
# Sandy islets that no tide covers: along the trail (0 to 1), row, half-sizes.
# Further off than row 388 their sand would melt away with the sea (air.py).
ISLETS = ((0.205, 392, 1.5, 0.62), (0.435, 397, 1.15, 0.5), (0.565, 396, 1.7, 0.66), (0.93, 388, 1.6, 0.62))


class Flats:
    def __init__(self, terrain, layout, causeway, bar):
        self.t, self.layout, self.causeway, self.bar = terrain, layout, causeway, bar
        self.tide = "out" if layout["before"] else "in"
        self.level = LEVEL[self.tide]
        self.islets = [(u * terrain.width, GROUND.y_at(row, -0.1), a, b) for u, row, a, b in ISLETS]
        self.stops = {p["scene"]: layout["stops"][p["stop"]][0] / UNIT for p in layout["placements"]}
        lair = next(p for p in layout["placements"] if p["kind"] == "idolSteps")
        self.lair = lair["x"] / UNIT

    def _lie(self, x, y):
        """The sand's height, from the same noise at any fineness."""
        t = self.t
        n = lambda size, seed, octaves=5, flat=1.0: t.noise(x.shape, size, seed, octaves, flat)
        bank, mid, fine = n(1.9, 101, 5, 2.4), n(0.7, 102, 4, 1.6), n(0.16, 103, 3, 2.0)
        z = SAND + (bank - 0.47) * 0.42 + (mid - 0.5) * 0.10
        for scene, deep in WET.items():
            z -= deep * np.exp(-(((x - self.stops[scene]) / 1.9) ** 2))
        # the Lagoon round the idol lies deeper
        z -= 0.09 * smooth(self.lair - 4.4, self.lair - 1.8, x)
        # and the Flats go down to the open sea
        z -= 0.10 * smooth(4.6, 7.2, y)
        for p in self.layout["placements"]:
            if p["kind"] in FOOTING:
                deep, reach = FOOTING[p["kind"]]
                row = p["y"] - (p["h"] * p["k"] / 2 if p["kind"] in FLAT else 0)
                a, b = p["w"] * p["k"] * reach / UNIT, max(0.34, p["h"] * p["k"] / UNIT * 1.35 if p["kind"] in FLAT else 0)
                d = np.hypot((x - p["x"] / UNIT) / a, (y - GROUND.y_at(row, SAND)) / b) + (mid - 0.5) * 0.5
                hole = smooth(1.35, 0.55, d)
                z = z * (1 - hole) + np.minimum(z, SAND - deep) * hole
        z = np.minimum(z, -0.125 + (mid - 0.5) * 0.02)
        isle = np.zeros(x.shape, F)
        for cx, cy, a, b in self.islets:
            isle = np.maximum(isle, smooth(1.35, 0.25, np.hypot((x - cx) / a, (y - cy) / b) + (mid - 0.5) * 0.55))
        z = np.maximum(z, -0.34 + isle * 0.52)
        # the edge of Crabalot's court, before his idol
        court = self.bar.rise(x, y, mid)
        z = np.maximum(z, z + (self.bar.heights(x, y, mid) - z) * court)
        # the tide's own marks: ripples along the banks
        ripple = np.sin((y * 21 + (mid - 0.5) * 16 + (bank - 0.5) * 22)) * 0.5 + 0.5
        return (z + ripple * 0.010 + (fine - 0.5) * 0.012).astype(F), dict(bank=bank, mid=mid, fine=fine, ripple=ripple, isle=isle, court=court)

    def heights(self):
        self.t.z = self._lie(*self.t.grid())[0]

    def colours(self):
        x, y = self.t.grid(fine=True)
        z, k = self._lie(x, y)
        grain = self.t.noise(x.shape, 0.08, 109, 3, 1.4)
        # wet by how far it stands over the water that lies there at low tide
        high = z - LEVEL["out"] + (k["mid"] - 0.5) * 0.05
        col = mix(rgb(P.SAND_DEEP), rgb(P.SAND_WET), smooth(-0.02, 0.02, high))
        col = mix(col, rgb(P.SAND), smooth(0.02, 0.07, high))
        col = mix(col, rgb(P.SAND_DRY), smooth(0.07, 0.16, high))
        # the court's own honey sand, dark at its edge where the sea has just been
        col = mix(col, rgb(COURT), 0.45 * k["court"])
        lapped = smooth(0.105, 0.025, z - self.level + (k["mid"] - 0.5) * 0.06) * smooth(0.02, 0.2, k["court"])
        col = mix(col, rgb(P.SAND_DEEP), 0.80 * lapped)
        col = col * (0.93 + 0.10 * k["ripple"][..., None]) * (0.86 + 0.28 * grain[..., None])
        return np.dstack([np.clip(col, 0, 1), np.zeros(x.shape, F)]).astype(F)

    def pour(self, spots):
        """The sea or the pools; `spots` are what stands in it."""
        t = self.t
        deep = self.level - t.z
        x, y = t.grid()
        if self.tide == "in":
            # channels show deep between pale banks
            shown = np.clip((deep - 0.02) * 1.15, 0, 1)
        else:
            shown = np.clip(deep * 2.1, 0, 1)
        col = water.depths(shown, P.SEA)
        col = mix(col, rgb(P.HORIZON), smooth(5.0, 8.0, y) * 0.25)
        shore = np.exp(-((np.clip(deep, 0, 1) / (0.009 if self.tide == "out" else 0.022)) ** 2)) * 0.95
        # a puddle too small to have waves has no foam
        shore *= smooth(0.10, 0.26, cv2.GaussianBlur((deep > 0).astype(F), (0, 0), 9))
        crest = self.t.noise(t.shape, 0.15, 120, 3, 5.0) * (0.35 + 0.65 * self.t.noise(t.shape, 1.1, 121, 3, 2.5))
        torn = smooth(0.47, 0.56, crest) * (0.60 if self.tide == "in" else 0.0)
        foam = np.maximum.reduce([shore, torn, water.froth(t.xs, t.ys, spots)])
        water.pour(t.xs, t.ys, self.level, col, foam)
