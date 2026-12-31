"""The two grounds of the finale: the night meadow with the hill Pangrove dug
into, and under it the way down and the hall's floor of packed earth."""
import math

import numpy as np

import kit
import meadow
from camera import GROUND, UNIT
from kinds import LITTLE
from noise import mix, rgb, smooth, wave
from terrain import Terrain, grass
from vale import palette as V

from . import palette as P
from .cut import CREST, EDGE, FOOT, MEADOW, WEST, edge, face, fall, high, hill, line, wall

F = np.float32
NONE = -99.0  # where a ground isn't
# The way down's steps, across.
STEPS = (12.72, 13.16, 13.62, 14.10, 14.62, 15.20, 15.86, 16.50, 17.12, 17.70)
# What is left of the hall's round wall: across, how high.
BANKS = ((17.0, 0.0), (19.0, 1.9), (19.6, 1.5), (20.6, 0.55), (21.3, 0.70), (24.0, 0.95), (24.7, 0.60), (25.4, 0.40), (27.8, 0.85), (28.8, 0.50), (30.1, 0.30), (31.8, 0.55),
         (33.0, 1.20), (33.5, 1.25), (36.1, 1.25), (36.9, 1.35), (37.8, 0.65), (40.4, 1.0), (41.4, 2.2), (42.6, 4.2), (44.0, 5.6), (46.0, 6.0))
# What the night leaves of the meadow's day colours.
BY_NIGHT = (0.60, 0.74, 0.90)
GATE = 34.76  # the old stair's gate (hall.py), clear of the banks


def bow(across):
    """How far a step's edge swings out, worn round: `across` is -1 to 1 over
    the road."""
    return 0.26 * np.clip(1 - np.asarray(across) ** 2, 0, 1)


def on_slope(terrain):
    """The road where it shows in the picture, though the land it lies on is
    higher in the west."""
    lift = np.where(terrain._rx < WEST, MEADOW, fall(terrain._rx))
    terrain._ry = terrain._ry - lift * GROUND.cos / GROUND.sin
    return terrain


class Night:
    """The meadow where chapter 1 began."""

    def __init__(self, layout):
        self.t = on_slope(Terrain(layout))

    def _here(self, x, y):
        return np.where(y < FOOT + 0.1, x < edge(y), (x < WEST) | (y > face(x)))

    def heights(self):
        t = self.t
        x, y = t.grid()
        mid, fine = t.noise(x.shape, 1.4, 801), t.noise(x.shape, 0.3, 802, 4)
        gap = np.abs(y - t.road_y(x)) - t.road_half(x)
        z = hill(x, y) + ((mid - 0.5) * 0.16 + (fine - 0.5) * 0.03) * smooth(0.0, 0.8, gap) * smooth(3.4, 2.4, np.where(x > WEST - 0.5, y, 0))
        z -= 0.03 * smooth(0.1, -0.05, gap)
        z -= 0.95 * smooth(-3.7, -5.7, y)  # it runs on past the picture's foot
        z -= np.clip(y - 6.0, 0, None) * GROUND.sin / GROUND.cos * 0.95 * (x < 21)
        z += (0.20 * wave(x[0], 803, 8.0))[None] * smooth(5.5, 7.5, y)
        t.z = np.where(self._here(x, y) & (x < 20.6), z, NONE).astype(F)

    def colours(self):
        t = self.t
        x, y = t.grid(fine=True)
        mid, fine, grain = t.noise(x.shape, 1.2, 804), t.noise(x.shape, 0.24, 805, 4), t.noise(x.shape, 0.08, 806, 3)
        col = mix(rgb(V.GRASS), rgb(V.GRASS_LIT), smooth(0.42, 0.70, mid * 0.5 + fine * 0.5))
        col = mix(col, mix(rgb(V.GREEN), rgb(V.GREEN_LIT), fine), smooth(0.44, 0.62, t.noise(x.shape, 3.0, 807, 4, 1.8)) * 0.8)
        gap = np.abs(y - t.road_y(x)) - t.road_half(x) + (fine - 0.5) * 0.24
        across = np.abs(y - t.road_y(x)) / t.road_half(x)
        sand = mix(rgb(V.ROAD), rgb(V.ROAD_LIT), smooth(0.7, 0.0, across + (mid - 0.5) * 0.6))
        sand = mix(sand, rgb(V.ROAD_RUT), np.exp(-(((across - 0.42 - (mid - 0.5) * 0.1) / 0.08) ** 2)) * 0.6)
        col = mix(col, rgb(V.SOIL), smooth(0.36, 0.0, gap) * 0.6)
        col = mix(col, sand, smooth(0.05, -0.05, gap))
        col = col * (0.86 + 0.28 * grain[..., None]) * np.array(BY_NIGHT, F)
        gone = ~self._here(x, y) | (x > 20.4)
        self._bare = np.maximum(smooth(0.12, 0.0, gap), gone)
        self._paint = np.clip(col, 0, 1).astype(F)
        return np.dstack([self._paint, np.zeros(x.shape, F)])

    def build(self):
        self.heights()
        self.t.mesh(self.colours(), (V.ROCK, V.ROCK_LIT, 9), floor=NONE / 2)
        meadow.sow(self.t, self._paint, self._bare, self._bare, count=170_000, top=60)
        self.fringe()

    def fringe(self, many=5200):
        """Long grass hanging over the broken edge, all along the hole."""
        r = np.random.default_rng(808)
        n = many // 3
        ys = r.uniform(-5.2, FOOT, n).astype(F)
        xs = np.concatenate([edge(ys) - np.abs(r.normal(0, 0.05, n)), r.uniform(WEST, 18.6, many - n)]).astype(F)
        ys = np.concatenate([ys, face(xs[n:]) + np.abs(r.normal(0, 0.05, many - n))]).astype(F)
        z = hill(xs, ys)
        tint = np.array([kit.linear(c)[:3] for c in (V.GREEN, V.GREEN_LIT, V.GRASS)])[r.integers(3, size=many)]
        grass("fringe", np.stack([xs, ys], -1), z.astype(F), r.uniform(0.07, 0.19, many), tint * np.array(BY_NIGHT) * 0.9, 809, lean=0.8)


class Hall:
    """The way down and the hall, all of packed earth."""

    def __init__(self, layout):
        self.t = on_slope(Terrain(layout))

    def heights(self):
        t = self.t
        x, y = t.grid()
        mid, fine = t.noise(x.shape, 1.1, 811), t.noise(x.shape, 0.26, 812, 4)
        gap = np.abs(y - t.road_y(x)) - t.road_half(x)
        z = ((mid - 0.5) * 0.16 + (fine - 0.5) * 0.05) * smooth(0.0, 0.7, gap)
        z = z * smooth(3.7, 4.3, np.hypot(x - 22.59, y + 0.16))  # level round the paved floor
        # the way down goes in steps, each trodden a little hollow
        down = fall(x)
        edges = np.array([12.0, *STEPS, 19.5], F)
        i = np.clip(np.searchsorted(edges, x - bow((y - t.road_y(x)) / t.road_half(x))) - 1, 0, len(edges) - 2)
        tread = fall((edges[i] + edges[i + 1]) / 2)
        lane = smooth(0.25, -0.05, gap)
        north = smooth(0.0, 1.4, y - t.road_y(x))
        z = z + lane * tread + (1 - lane) * down * (0.45 + 0.45 * north)
        # the wall's banks, but for the gate
        bank = np.interp(x[0], *np.array(BANKS, F).T) * (1 - smooth(1.45, 1.15, np.abs(x[0] - GATE)))
        body = np.exp(-np.clip(np.abs(y - 6.75 - 0.35 * wave(x[0], 813, 5.0)[None]) / 0.70, 0, 3) ** 2.4)
        z += bank[None] * body * (0.72 + 0.56 * mid) * (1 + 0.22 * (fine - 0.5))
        self.bank = bank
        here = (x > edge(np.minimum(y, 2.0)) - 0.25) & (y < np.where(x < 19.8, wall(x) + 0.4, 12.5))
        t.z = np.where(here, z, NONE).astype(F)

    def colours(self):
        t = self.t
        x, y = t.grid(fine=True)
        mid, fine, grain = t.noise(x.shape, 1.0, 814), t.noise(x.shape, 0.2, 815, 4), t.noise(x.shape, 0.07, 816, 3)
        hall = smooth(16.6, 20.0, x + (mid - 0.5) * 2)[..., None]
        shade = lambda warm, cool: rgb(warm) * (1 - hall) + rgb(cool) * hall
        col = mix(shade(P.EARTH, P.FLOOR), shade(P.EARTH_LIT, P.FLOOR_LIT), smooth(0.42, 0.68, mid * 0.45 + fine * 0.55))
        col = mix(col, shade(P.EARTH_DARK, P.FLOOR_DARK), smooth(0.50, 0.34, mid * 0.6 + fine * 0.4) * 0.8)
        gap = np.abs(y - t.road_y(x)) - t.road_half(x) + (fine - 0.5) * 0.30
        col = mix(col, shade("#a07a5c", P.PATH) * (0.86 + 0.28 * fine[..., None]), smooth(0.12, -0.18, gap) * 0.85 * smooth(37.5, 34.5, x))
        moss = smooth(0.58, 0.70, t.noise(x.shape, 0.45, 817, 5)) * smooth(0.15, 0.6, gap)
        col = mix(col, mix(rgb(P.MOSS), rgb(P.MOSS_LIT), fine), moss * 0.26)
        col = mix(col, rgb(P.EARTH) * (0.85 + 0.3 * fine[..., None]), smooth(5.7, 6.3, y) * 0.6)
        col = col * (0.88 + 0.24 * grain[..., None])
        return np.dstack([np.clip(col, 0, 1), np.zeros(x.shape, F)]).astype(F)

    def build(self):
        self.heights()
        self.t.mesh(self.colours(), (P.EARTH_DARK, P.EARTH_LIT, 5), floor=NONE / 2)

    def open(self, x, y):
        """Whether loose things may lie here: off the road, the paved floor
        and the way to the stair."""
        gap = abs(y - float(self.t.road_y(x))) - float(self.t.road_half(x))
        return x > 13.2 and gap > 0.15 and math.hypot(x - 22.59, y + 0.16) > 4.0 and not (abs(x - GATE) < 1.5 and y > -1)

    def pebbles(self, material, many=900):
        """Broken earth and small stones: along the meadow's edge, down the way
        and at the walls' feet."""
        r = np.random.default_rng(818)
        s = kit.Shape("crumbs")
        s.use(material)
        for i in range(many):
            if i % 3 == 0:
                y = float(r.uniform(-5, 1.6))
                x = float(edge(y)) + abs(float(r.normal(0.02, 0.09)))
            else:
                x, y = float(r.uniform(12.4, 43.8)), float(r.uniform(-4.6, 5.8))
            if np.hypot(x - 22.59, y + 0.16) < 3.7:
                continue
            q = float(r.uniform(0.010, 0.032)) * (1.9 if r.random() < 0.07 else 1)
            s.ball((x, y, float(self.t.ground(x, y)) + q * 0.3), q, (1.3, 1, 0.75), 1, 0.4)
        kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
