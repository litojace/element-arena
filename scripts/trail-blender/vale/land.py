"""Stonefleece Vale's ground: rolling golden grass with greener hollows, the
sand road, red rock where the mine and the canyon are, hills running off to
the horizon, and the paving round the Coliseum.
"""
import math
from dataclasses import dataclass

import numpy as np

import kit
from camera import GROUND, UNIT
from kinds import LITTLE, PAVING
from noise import mix, rgb, smooth, to_linear, wave
from terrain import NORTH, SOUTH, grass

from . import palette as P
from .built import track_line, yards
from .coliseum import GATE

F = np.float32
# Where the plain starts to fall away toward the horizon.
PLAIN_END = 6.0
# The Coliseum against its size in the layout: under the star bar, flags and all.
COLISEUM = 0.72


@dataclass(frozen=True)
class Rock:
    """A rise of red rock in the land: its middle against a stop's (along the
    road, and away from us), its half-sizes and its height."""
    scene: str
    along: float
    y: float
    a: float
    b: float
    h: float


ROCKS = (
    Rock("dig", -1.70, 3.85, 1.75, 1.15, 1.25),
    Rock("canyon", -1.95, 5.75, 1.75, 0.95, 1.55),
    Rock("canyon", 2.05, 6.2, 1.6, 0.9, 1.30),
    Rock("columns", -0.1, 7.6, 1.5, 0.7, 0.85),
)


def butte(d):
    """A butte's height, 0 to 1, by how far out a point lies (its own edge is
    at 1): a flat top, sheer sides with a ledge, a skirt of fallen stone."""
    return smooth(1.02, 0.93, d) * 0.55 + smooth(1.22, 1.13, d) * 0.27 + smooth(1.75, 1.15, d) * 0.18


class Vale:
    """The Vale's ground, laid on a Terrain."""

    def __init__(self, terrain, layout):
        self.t = terrain
        self.stops = {}
        for p in layout["placements"]:
            self.stops.setdefault(p["scene"], layout["stops"][p["stop"]][0] / UNIT)
        lair = next(p for p in layout["placements"] if p["kind"] == "coliseum")
        self.lair_k = lair["k"] * COLISEUM
        r = lair["w"] / UNIT / 2 * self.lair_k
        self.lair = (lair["x"] / UNIT, GROUND.y_at(lair["y"]) + r, r)
        self.rocks = [(self.stops[q.scene] + q.along, q) for q in ROCKS if q.scene in self.stops]
        self.yards = yards(layout)

    # ---------------------------------------------------------- the masks
    def _masks(self, x, y):
        """What the heights and the colours both need, over the same points."""
        t, s = self.t, x.shape
        n = lambda size, seed, octaves=5, flat=1.0: t.noise(s, size, seed, octaves, flat)
        wide, mid, fine = n(4.2, 1), n(1.3, 2), n(0.28, 3, 4)
        off = np.abs(y - t.road_y(x))
        edge = t.road_half(x) + (mid - 0.5) * 0.34 + (fine - 0.5) * 0.22
        rock, wall = np.zeros(s, F), np.zeros(s, F)
        for at, q in self.rocks:
            d = np.hypot((x - at) / q.a, (y - q.y) / q.b)
            # buttresses and gullies: the rock's own outline wanders sharply
            rib = np.abs(np.sin(x * 5.1 + mid * 7)) * 0.10
            d = d + (mid - 0.5) * 0.75 + (fine - 0.5) * 0.12 + rib
            rock = np.maximum(rock, q.h * butte(d))
            wall = np.maximum(wall, smooth(1.7, 1.2, d))
        lx, ly, lr = self.lair
        # the Coliseum's own ground, and the forecourt from its gate to the road
        court = np.hypot((x - lx - math.cos(GATE) * lr) / 1.7, np.clip(y - ly - math.sin(GATE) * lr, 0, None))
        court = 0.55 + court * 0.75 + 4 * (y < t.road_y(x))
        lair = np.minimum(np.hypot(x - lx, y - ly) / lr, court)
        return dict(x=x, y=y, wide=wide, mid=mid, fine=fine, off=off, edge=edge, rock=rock, wall=wall, lair=lair)

    def heights(self):
        x, y = self.t.grid()
        k = self._masks(x, y)
        # the plain rolls, more so away from the road
        clear = smooth(0.15, 2.2, k["off"] - k["edge"])
        z = clear * ((k["wide"] - 0.5) * 0.95 + (k["mid"] - 0.5) * 0.22)
        z += clear * 0.16 * smooth(1.5, 5.0, y)
        # beyond it the land falls away as fast as we look down on it, so far
        # hills close up under the horizon: long backs, one behind the other
        away = np.clip(y - PLAIN_END, 0, None)
        z -= away * GROUND.sin / GROUND.cos * 0.93
        line = x[0]
        for i, (at, rise, thick) in enumerate(((6.7, 0.34, 0.9), (8.8, 0.42, 1.0), (11.2, 0.46, 1.2), (14.2, 0.50, 1.4))):
            crest = at + 0.5 * wave(line, 40 + i, 9.0)
            tall = rise * (0.62 + 0.5 * wave(line, 50 + i, 13.0 - i))
            z += tall[None, :] * np.exp(-(((y - crest[None, :]) / thick) ** 2))
        z += (k["fine"] - 0.5) * 0.035 * smooth(-0.1, 0.4, k["off"] - k["edge"])
        z += k["rock"]
        for yard in self.yards:  # a yard's floor is level
            z *= 1 - smooth(1.6, 1.1, yard.out(x, y))
        # the road lies in the land, a low bank on each side, ruts worn in
        lane = smooth(0.10, -0.06, k["off"] - k["edge"])
        bank = np.exp(-(((k["off"] - k["edge"] - 0.12) / 0.13) ** 2))
        across = (y - self.t.road_y(x)) / self.t.road_half(x)
        rut = sum(np.exp(-(((across - r - (k["mid"] - 0.5) * 0.10) / 0.07) ** 2)) for r in (-0.42, 0.40))
        z = z * (1 - lane) + bank * 0.05 * (0.4 + k["mid"]) - lane * (0.035 + 0.028 * rut)
        # level ground under the Coliseum and its forecourt
        flat = smooth(1.75, 1.22, k["lair"])
        z = z * (1 - flat) + 0.0 * flat
        self.t.z = z.astype(F)
        self.track = track_line(self.t, self.t.layout)

    def _trodden(self, x, y, uneven):
        """Bare earth, 0 to 1: the yards' floors and the track's bed."""
        bare = np.zeros(x.shape, F)
        for yard in self.yards:
            bare = np.maximum(bare, smooth(1.10, 0.84, yard.out(x, y) + uneven * 0.5))
        near = (np.abs(x - self.track[:, 0].mean()) < np.ptp(self.track[:, 0]) / 2 + 0.5) & (np.abs(y - self.track[:, 1].mean()) < 1.0)
        points = np.stack([x[near], y[near]], -1)
        away = np.full(len(points), 9.0, F)
        for spot in self.track[::2]:
            away = np.minimum(away, np.hypot(*(points - spot).T))
        bare[near] = np.maximum(bare[near], smooth(0.30, 0.16, away + uneven[near] * 0.12))
        return bare

    # --------------------------------------------------------- the colours
    def colours(self):
        x, y = self.t.grid(fine=True)
        k = self._masks(x, y)
        wide, mid, fine = k["wide"], k["mid"], k["fine"]
        grain = self.t.noise(x.shape, 0.09, 9, 3, 1.4)
        col = mix(rgb(P.GRASS), rgb(P.GRASS_LIT), smooth(0.45, 0.72, mid * 0.6 + fine * 0.4))
        col = mix(col, rgb(P.GRASS_LOW), smooth(0.52, 0.30, mid * 0.5 + wide * 0.5) * 0.75)
        green = smooth(0.52, 0.66, self.t.noise(x.shape, 3.4, 12, 4, 1.8))
        col = mix(col, mix(rgb(P.GREEN), rgb(P.GREEN_LIT), fine), green * 0.72)
        col = col * (0.84 + 0.32 * grain[..., None])
        # red earth spills round the rock; the rock itself is banded
        z = self.t.ground(x, y)
        gy, gx = np.gradient(z, (NORTH - SOUTH) / z.shape[0], (self.t.x1 - self.t.x0) / z.shape[1])
        steep = smooth(0.55, 1.2, np.hypot(gx, gy))
        earth = smooth(0.25, 0.9, k["wall"] + (mid - 0.5) * 0.9)
        col = mix(col, rgb("#c98a58") * (0.82 + 0.36 * grain[..., None]), earth * 0.62)
        bare_rock = steep * smooth(0.02, 0.3, k["rock"])
        # the road: packed sand, paler where feet and wheels go
        across = (y - self.t.road_y(x)) / self.t.road_half(x)
        sand = mix(rgb(P.ROAD), rgb(P.ROAD_LIT), smooth(0.75, 0.0, np.abs(across) + (mid - 0.5) * 0.7))
        for r in (-0.42, 0.40):
            d = np.abs(across - r - (mid - 0.5) * 0.10)
            sand = mix(sand, rgb(P.ROAD_RUT), smooth(0.13, 0.02, d) * (0.35 + 0.5 * fine))
        sand = sand * (0.84 + 0.20 * fine[..., None] + 0.14 * grain[..., None])
        gap = k["off"] - k["edge"]
        col = mix(col, rgb(P.SOIL), smooth(0.42, 0.02, gap + (fine - 0.5) * 0.3) * 0.55)
        col = mix(col, sand, smooth(0.05, -0.05, gap))
        # trodden sand round the Coliseum
        worn = smooth(1.55, 1.2, k["lair"] + (mid - 0.5) * 0.35)
        col = mix(col, rgb(P.ROAD) * (0.84 + 0.32 * fine[..., None]), worn * 0.85)
        trodden = self._trodden(x, y, mid - 0.5)
        col = mix(col, rgb(P.SOIL) * (0.92 + 0.30 * fine[..., None]), trodden * 0.62)
        self._worn = np.maximum(worn, trodden)
        self._bare = np.clip(np.maximum.reduce([smooth(0.12, 0.0, gap), steep * 0.9, earth * 0.75, self._worn]), 0, 1)
        self._paint = np.clip(col, 0, 1).astype(F)
        return np.dstack([self._paint, bare_rock * (1 - smooth(0.05, -0.05, gap))])

    def _painted_at(self, field, x, y):
        h, w = field.shape[:2]
        i = np.clip((y - SOUTH) / (NORTH - SOUTH) * (h - 1), 0, h - 1).astype(int)
        j = np.clip((x - self.t.x0) / (self.t.x1 - self.t.x0) * (w - 1), 0, w - 1).astype(int)
        return field[i, j]

    # ----------------------------------------------------------- the grass
    def sow(self, thick=1.0):
        """Clumps of grass over everything we can see that isn't bare: tall
        along the picture's foot, shorter with distance."""
        r = np.random.default_rng(31)
        count = int(330_000 * thick)
        x = r.uniform(0, self.t.width, count).astype(F)
        row = 776 - 440 * r.random(count) ** 1.35  # more of it near us
        y = GROUND.y_at(row).astype(F)
        near = smooth(420, 774, row)
        clump = self._painted_at(self.t.noise(self._bare.shape, 0.55, 71, 4), x, y)
        keep = r.random(count) < smooth(0.36, 0.66, clump) * (1 - self._painted_at(self._bare, x, y)) + 0.05 * near * (self._painted_at(self._bare, x, y) < 0.5)
        gap = np.abs(y - self.t.road_y(x)) - self.t.road_half(x)
        keep |= (r.random(count) < 0.55) & (gap > 0.04) & (gap < 0.34) & (clump > 0.42) & (self._painted_at(self._worn, x, y) < 0.5)  # the road's verge
        x, y, near, clump = x[keep], y[keep], near[keep], clump[keep]
        tall = (0.035 + 0.115 * near) * (0.6 + 0.9 * clump) * r.uniform(0.7, 1.35, len(x))
        tint = self._painted_at(self._paint, x, y)
        tint = to_linear(tint)
        grass("grass", np.stack([x, y], -1), self.t.ground(x, y), tall, tint, 32)

    def pave(self, material):
        """Flagstones round the Coliseum's foot and from its gate to the road."""
        lx, ly, lr = self.lair
        lie = lambda x, y: float(self.t.ground(x, y)) + s.rnd.uniform(-0.016, -0.004)
        s = kit.Shape("paving")
        s.use(material)
        for ring, r in enumerate((lr + 0.20, lr + 0.47)):
            n = int(2 * math.pi * r / 0.36)
            for i in range(n):
                a = (i + 0.5 * (ring % 2)) * math.tau / n
                if s.rnd.random() < 0.06 + ring * 0.16:
                    continue
                s.box((lx + r * math.cos(a), ly + r * math.sin(a), lie(lx + r * math.cos(a), ly + r * math.sin(a))), (0.25, 0.33, 0.05), 0.014, (s.rnd.uniform(-0.02, 0.02), 0, a + s.rnd.uniform(-0.03, 0.03)))
        gx, gy = lx + math.cos(GATE) * lr, ly + math.sin(GATE) * lr
        end = float(self.t.road_y(gx - 0.3)) + float(self.t.road_half(gx)) - 0.35
        rows = max(3, int((gy - end) / 0.27))
        for j in range(rows + 1):
            u = j / rows
            wide = 0.62 + 0.75 * u
            cols = int(wide * 2 / 0.40)
            y = gy + 0.1 + (end - gy) * u
            for i in range(cols + 1):
                x = gx - 0.30 * u + (i / cols - 0.5) * 2 * wide + (0.1 if j % 2 else -0.1)
                if math.hypot(x - lx, y - ly) < lr + 0.62 or s.rnd.random() < 0.05 + 0.4 * max(0, u - 0.75):
                    continue
                s.box((x, y, lie(x, y)), (2 * wide / cols - 0.035, 0.24, 0.05), 0.014, (0, 0, s.rnd.uniform(-0.05, 0.05)))
        kit.stand(s.mesh(), (0, 0, 0), index=PAVING)

    def pebbles(self, material, many=1500):
        """Small stones along the road: most at its edges, where wheels and
        feet have pushed them, a few in the middle."""
        r = np.random.default_rng(35)
        s = kit.Shape("pebbles")
        s.use(material)
        for _ in range(many):
            x = float(r.uniform(0, self.t.width))
            edge = float(self.t.road_half(x))
            side = r.choice((-1, 1))
            across = side * edge * (1 - abs(r.normal(0, 0.10))) if r.random() < 0.72 else r.uniform(-0.9, 0.9) * edge
            y = float(self.t.road_y(x)) + across
            q = float(r.uniform(0.010, 0.030) * (1.3 if r.random() < 0.1 else 1))
            s.ball((x, y, float(self.t.ground(x, y)) + q * 0.25), q, (1.3, 1, 0.7), 1, 0.4)
        kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
