"""Inkwell Gardens' ground: mown lawns that roll a little, the lake and its
quay at the trail's start, a brook down to the drum bridge and the lily ponds."""
import numpy as np

import kit
import meadow
import water
from camera import GROUND, UNIT
from kinds import PAVING
from noise import mix, rgb, smooth, wave

from . import palette as P

F = np.float32
LEVEL, BED = -0.10, -0.42
PLAIN_END = 6.4
SHORE = 6.3  # where the lake ends, and the garden goes round it
# The brook against the bridge's middle: (along, away), from its fall down.
BROOK = ((0.42, 4.6), (0.52, 4.0), (0.10, 3.4), (0.20, 2.8), (0.0, 2.35))


def quay_x(row):
    """Where the lake meets the quay, on a row of the picture."""
    return (274 - (row - 306) * 0.27) / UNIT


class Lawns:
    def __init__(self, terrain, layout):
        self.t, self.layout = terrain, layout
        pick = lambda kind: [p for p in layout["placements"] if p["kind"] == kind]
        bridge = pick("bridge")[0]
        self.bridge = (bridge["x"] / UNIT, GROUND.y_at(bridge["y"]) + 0.55 * bridge["k"], bridge["k"])
        self.brook = [(self.bridge[0] + dx, dy) for dx, dy in BROOK]
        self.ponds = [(p["x"] / UNIT, GROUND.y_at(p["y"] - p["h"] * p["k"] / 2), p["w"] * p["k"] / UNIT / 2, p["h"] * p["k"] / UNIT / GROUND.sin / 2) for p in pick("lilyPond")]
        self.ponds.append((self.bridge[0], self.bridge[1], 0.92 * bridge["k"], 0.72 * bridge["k"]))
        gate = pick("yardGate")[0]
        self.gate = (gate["x"] / UNIT, GROUND.y_at(gate["y"]), gate["w"] * gate["k"] / UNIT / 2)
        self.mazes = [(p["x"] / UNIT, GROUND.y_at(p["y"]), p["k"], -1 if p["flip"] else 1) for p in pick("hedgeMaze") + pick("mazeCopy")]

    def _wet(self, x, y, mid):
        """How far in the water each point lies: over 0 it is wet."""
        lake = np.minimum(quay_x(GROUND.row(y)) - x, SHORE - y + (mid - 0.5) * 0.7)
        wet = lake
        for cx, cy, a, b in self.ponds:
            wet = np.maximum(wet, (1 - np.hypot((x - cx) / a, (y - cy) / b) - (mid - 0.5) * 0.12) * min(a, b))
        near = (np.abs(x - self.brook[0][0]) < 1.4) & (y > 1.8) & (y < 5.2)
        if near.any():
            px, py = x[near], y[near]
            d = np.full(px.shape, 9.0, F)
            for a, b in zip(self.brook, self.brook[1:]):
                for u in np.linspace(0, 1, 9):
                    d = np.minimum(d, np.hypot(px - a[0] - (b[0] - a[0]) * u, (py - a[1] - (b[1] - a[1]) * u) * 0.6))
            wet[near] = np.maximum(wet[near], 0.17 + (mid[near] - 0.5) * 0.08 - d)
        return wet

    def _masks(self, x, y):
        t = self.t
        n = lambda size, seed, octaves=5, flat=1.0: t.noise(x.shape, size, seed, octaves, flat)
        wide, mid, fine = n(4.2, 401), n(1.2, 402), n(0.26, 403, 4)
        gap = np.abs(y - t.road_y(x)) - t.road_half(x)
        gx, gy, half = self.gate
        yard = np.maximum(np.abs(x - gx) - half, gy - 0.3 - y) * -1
        maze = np.full(x.shape, -9.0, F)
        for mx, my, k, side in self.mazes:
            maze = np.maximum(maze, -np.maximum(np.abs(x - mx) - 0.55 * k, np.abs(y - my - 2.2 * k) - 2.2 * k))
        return dict(wide=wide, mid=mid, fine=fine, gap=gap, wet=self._wet(x, y, mid), yard=yard, maze=maze)

    def heights(self):
        x, y = self.t.grid()
        k = self._masks(x, y)
        clear = smooth(0.1, 1.6, k["gap"]) * smooth(0.0, -0.8, np.maximum(k["yard"], k["maze"]))
        z = clear * ((k["wide"] - 0.45) * 0.42 + (k["mid"] - 0.5) * 0.10)
        away = np.clip(y - PLAIN_END, 0, None)
        z -= away * GROUND.sin / GROUND.cos * 0.94
        for i, (at, rise, thick) in enumerate(((7.4, 0.26, 0.9), (9.8, 0.34, 1.1), (12.6, 0.40, 1.4))):
            crest = at + 0.5 * wave(x[0], 440 + i, 9.0)
            z += (rise * (0.6 + 0.5 * wave(x[0], 450 + i, 12.0 - i)))[None] * np.exp(-(((y - crest[None]) / thick) ** 2))
        z += (k["fine"] - 0.5) * 0.03 * smooth(-0.05, 0.3, k["gap"])
        z = z * smooth(-0.02, -0.7, k["wet"])
        z = z * (1 - smooth(-0.03, 0.05, k["wet"])) + BED * smooth(-0.03, 0.16, k["wet"])
        z -= 0.03 * smooth(0.05, -0.05, k["gap"]) * (k["wet"] < 0)
        self.t.z = z.astype(F)

    def colours(self):
        x, y = self.t.grid(fine=True)
        k = self._masks(x, y)
        grain = self.t.noise(x.shape, 0.09, 409, 3, 1.4)
        col = mix(rgb(P.GRASS_LOW), rgb(P.GRASS), smooth(0.34, 0.56, k["mid"] * 0.6 + k["fine"] * 0.4))
        col = mix(col, rgb(P.GRASS_LIT), smooth(0.55, 0.78, k["mid"] * 0.5 + k["fine"] * 0.5) * 0.7)
        col = mix(col, rgb(P.MOSS), smooth(0.56, 0.70, k["wide"]) * 0.45)
        col = col * (0.80 + 0.40 * grain[..., None])
        path = mix(rgb(P.SOIL), rgb("#a99cb8"), smooth(0.35, 0.7, k["fine"])) * (0.8 + 0.4 * grain[..., None])
        worn = smooth(0.06, -0.02, k["gap"])
        maze = smooth(-0.05, 0.06, k["maze"])
        bank = smooth(-0.16, -0.02, k["wet"])
        bare = np.maximum.reduce([worn, maze, bank, smooth(-0.15, 0.05, k["yard"])])
        col = mix(col, path, np.maximum(np.maximum(worn, maze), bank * 0.6))
        self._paint, self._bare = np.clip(col, 0, 1).astype(F), np.clip(bare, 0, 1)
        return np.dstack([self._paint, np.zeros(x.shape, F)])

    def sow(self):
        meadow.sow(self.t, self._paint, self._bare, self._bare, 520_000, tall=0.80, clumps=(0.16, 0.56))

    def open(self, x, y):
        """Whether a point is lawn: no road, water, quay, maze or yard there."""
        return x > quay_x(GROUND.row(y)) + 0.34 and float(meadow.painted_at(self.t, self._bare, np.array([x]), np.array([y]))[0]) < 0.1

    def pour(self, spots):
        t = self.t
        x, y = t.grid()
        k = self._wet(x, y, t.noise(t.shape, 1.2, 402, 5))
        col = water.depths(np.clip(k * 0.30, 0, 1), P.SEA)
        foam = water.froth(t.xs, t.ys, spots, 0.03) * 0.5
        foam = np.maximum(foam, smooth(0.42, 0.1, np.hypot(x - self.brook[1][0], (y - self.brook[1][1]) * 0.7)) * 0.7)
        water.pour(t.xs, t.ys, np.where(k > -0.12, LEVEL, -2.0), col, foam, net="#8f9cf0", rough=0.08, still=0.45)

    def quay(self, stone):
        """The quay's coping, running back from us, and its wall."""
        s, row = kit.Shape("quay"), 786.0
        while row > GROUND.row(SHORE):
            deep = 11 + (row - 306) * 0.055
            a, b = quay_x(row), quay_x(row - deep)
            y0, y1 = GROUND.y_at(row), GROUND.y_at(row - deep)
            turn = np.arctan2(y1 - y0, b - a) - np.pi / 2
            mid = ((a + b) / 2 + 0.09, (y0 + y1) / 2)
            if abs(mid[1] - float(self.t.road_y(mid[0]))) > float(self.t.road_half(mid[0])) - 0.1:
                s.use(stone(s.rnd.randrange(2))).box((*mid, 0.01), (0.26, np.hypot(b - a, y1 - y0) - 0.02, 0.11), 0.018, (0, s.rnd.uniform(-0.02, 0.02), turn))
            s.use(stone(1)).box((mid[0] + 0.03, mid[1], -0.24), (0.22, np.hypot(b - a, y1 - y0), 0.40), 0.01, (0, 0, turn))
            row -= deep
        kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
