"""Crystals: six-sided, flat-faced, their points ground at a slant. Each face
has its own light, deep at its root and clear toward its point."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from noise import mix, rgb, smooth, to_linear

from game_view import DOWN, UP, place

ROWS = 14
# Where across a face its colors are set: close together at its edges and its highlight.
ACROSS = np.array([0, 0.035, 0.10, 0.17, 0.215, 0.26, 0.38, 0.5, 0.62, 0.76, 0.90, 0.965, 1.0])
# Which way a face looks lightest from: up and to the left, like the sun.
LIGHTEST = np.array([-0.72, -0.30, 0.62])
GLOW = 0.72
_made = {}


def material(glow=GLOW):
    """Clear stone wearing the colors of its corners, that shines a little."""
    name = f"crystal-{glow}"
    if name in _made and _made[name].name in kit.D.materials:
        return _made[name]
    m = kit.D.materials.new(name)
    n = kit.Nodes(m)
    at = n.add("NewGeometry").outputs["Position"]
    # Veils inside the stone.
    veil = n.add("TexNoise", {"Vector": n.add("Mapping", {"Vector": at, "Scale": (7, 7, 2.4)}).outputs[0], "Scale": 1.0, "Detail": 3, "Distortion": 1.2}).outputs[0]
    col = n.add("HueSaturation", {"Color": n.add("Attribute", attribute_name="tint").outputs[0], "Value": n.ramp(veil, 0.36, 0.64, 0.86, 1.14)}).outputs[0]
    # Most of its light is its own: lit from outside alone it looks like chalk.
    n.set("Base Color", n.add("HueSaturation", {"Color": col, "Value": 0.42}).outputs[0])
    n.set("Emission Color", col)
    n.set("Emission Strength", glow)
    n.set("Roughness", 0.22)
    n.set("Specular IOR Level", 0.45)
    _made[name] = m
    return m


def _faces(root, r, long, way, turn, blunt, sides, rnd):
    """A crystal's outline at three heights (root, shoulder, point), units.
    `way`: which way it grows."""
    a = turn + np.arange(sides) * math.tau / sides + rnd.uniform(-0.13, 0.13, sides)
    ring = np.stack([np.cos(a), np.sin(a), np.zeros(sides)], -1) * (r * rnd.uniform(0.86, 1.06, sides))[:, None]
    up = way / np.linalg.norm(way)
    # The body stands square to its own way up.
    side = np.cross((0, 1.0, 0) if abs(up[1]) < 0.8 else (0, 0, 1.0), up)
    side /= np.linalg.norm(side)
    fore = np.cross(up, side)
    turned = ring[:, :1] * side + ring[:, 1:2] * fore
    point = min(long * 0.55, r * blunt)
    slant = rnd.uniform(-0.22, 0.22, sides) * r
    shoulder = root + turned + up * (long - point + slant[:, None])
    apex = root + up * long + (side * rnd.uniform(-0.3, 0.3) + fore * rnd.uniform(-0.2, 0.2)) * r
    return root + turned * 0.86, shoulder, apex + turned * 0.035


class Cluster:
    """Crystals that make one thing."""

    def __init__(self, name, seed):
        self.name, self.rnd = name, np.random.default_rng(seed)
        self.co, self.quads, self.tint, self.count = [], [], [], 0

    def _face(self, grid, colour):
        rows, cols = grid.shape[:2]
        i = np.arange(rows * cols).reshape(rows, cols) + self.count
        self.quads.append(np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4))
        self.co.append(grid.reshape(-1, 3))
        self.tint.append(colour.reshape(-1, 3))
        self.count += rows * cols

    def add(self, x, y, up, wide, long, hue, lean=(0.0, 0.0), blunt=2.0, sides=6, shade=0.0, inside=None):
        """One crystal rooted at (x, y) px, `up` px high; `wide` and `long` in
        drawn px. `inside`: (x0, x1, top) in drawn px it may not leave; it is
        cut shorter until it doesn't."""
        root, turn = np.array([float(v) for v in place(x, y, up)]), float(self.rnd.uniform(0, math.tau))
        state = self.rnd.bit_generator.state
        for _ in range(40):
            self.rnd.bit_generator.state = state
            way = np.array([math.sin(lean[0]), math.sin(lean[1]), 1.0])
            low, shoulder, tip = _faces(root, wide / 200, long / UP, way, turn, blunt, sides, self.rnd)
            if inside is None or self._within(np.vstack([shoulder, tip]), inside):
                break
            long, lean = long * 0.965, (lean[0] * 0.98, lean[1] * 0.98)
        return self._paint(low, shoulder, tip, hue, shade)

    def grow(self, root, way, r, long, hue, blunt=1.8, shade=0.0):
        """One crystal in units, from `root` along `way`."""
        return self._paint(*_faces(root, r, long, way, float(self.rnd.uniform(0, math.tau)), blunt, 6, self.rnd), hue, shade)

    def _paint(self, low, shoulder, tip, hue, shade):
        """Its faces, each with its own light."""
        sides = len(low)
        tones = [rgb(c) for c in (hue.deep, hue.mid, hue.light, hue.core)]
        bands = self.rnd.uniform(0.2, 0.95, 3)
        facing = [np.cross(low[(k + 1) % sides] - low[k], shoulder[k] - low[k]) @ LIGHTEST for k in range(sides)]
        brightest = int(np.argmax(facing))
        for k in range(sides):
            j = (k + 1) % sides
            out = np.cross(low[j] - low[k], shoulder[k] - low[k])
            bright = float(np.clip(0.5 + 0.62 * (out / max(np.linalg.norm(out), 1e-9)) @ LIGHTEST + self.rnd.uniform(-0.10, 0.10), 0, 1)) * (1 - shade)
            t, across = np.linspace(0, 1, ROWS)[:, None], ACROSS[None]
            side = lambda a, b: a[None, None] * (1 - across[..., None]) + b[None, None] * across[..., None]
            body = side(low[k], low[j]) * (1 - t[..., None]) + side(shoulder[k], shoulder[j]) * t[..., None]
            self._face(body, self._stone(tones, t, across, bright, bands, k == brightest))
            s = np.linspace(0, 1, 5)[:, None]
            cap = side(shoulder[k], shoulder[j]) * (1 - s[..., None]) + side(tip[k], tip[j]) * s[..., None]
            out = np.cross(shoulder[j] - shoulder[k], tip[k] - shoulder[k])
            bright = float(np.clip(0.55 + 0.6 * (out / max(np.linalg.norm(out), 1e-9)) @ LIGHTEST, 0, 1)) * (1 - shade)
            top = mix(mix(tones[1], tones[2], smooth(0.05, 0.5, np.float32(bright))), tones[3], 0.55 * smooth(0.50, 0.92, np.float32(bright)))
            edge = np.exp(-((np.minimum(across, 1 - across) / 0.05) ** 2)) * (0.25 + 0.5 * bright)
            self._face(cap, mix(np.broadcast_to(top, (5, len(ACROSS), 3)), tones[3], np.broadcast_to(np.maximum(edge, 0.5 * s * bright), (5, len(ACROSS)))))
        return self

    @staticmethod
    def _stone(tones, t, across, bright, bands, highlight):
        """A face's color: deep at its root, a light inside the stone, its
        edges lit; the brightest face carries one crisp highlight."""
        colour = mix(mix(tones[0], tones[1], smooth(0.0, 0.62, t + 0.34 * bright + 0 * across)), tones[2], 0.85 * smooth(0.40, 1.15, t * 0.50 + bright * 0.66 + 0 * across))
        within = np.exp(-(((across - 0.5) / 0.34) ** 2) - ((t - 0.40) / 0.30) ** 2) * (0.35 + 0.65 * bright)
        colour = mix(mix(colour, tones[2], 0.75 * within), tones[3], 0.34 * within ** 2)
        grown = np.max([smooth(0.035, 0.0, np.abs(t - b)) for b in bands], 0) + 0 * across
        edge = np.exp(-((np.minimum(across, 1 - across) / 0.05) ** 2)) * (0.16 + 0.44 * bright) * smooth(0.0, 0.3, t)
        colour = mix(colour, tones[3], np.maximum(edge, 0.14 * grown))
        if highlight:
            colour = mix(colour, np.ones(3), 0.72 * np.exp(-(((across - 0.215) / 0.045) ** 2)) * smooth(0.12, 0.26, t) * smooth(0.92, 0.78, t))
        return colour

    @staticmethod
    def _within(points, inside):
        x0, x1, top = inside
        x, y = points[:, 0] * 100, -points[:, 1] * DOWN - points[:, 2] * UP
        return x.min() >= x0 and x.max() <= x1 and y.min() >= top

    def stand(self, glow=GLOW, index=THING):
        tint = to_linear(np.clip(np.concatenate(self.tint), 0, 1))
        return kit.stand(kit.raw_mesh(self.name, np.concatenate(self.co), np.concatenate(self.quads), material(glow), tint, smooth=False), (0, 0, 0), index=index)


def bunch(name, x, y, up, size, hue, seed, many=9, glow=GLOW, second=None):
    """A free-standing group: one great crystal, others leaning away round it.
    `size`: how tall the great one is (drawn px)."""
    c, r = Cluster(name, seed), np.random.default_rng(seed + 500)
    c.add(x, y, up, size * 0.29, size, hue, (0.0, 0.0), 1.7)
    for k in range(many):
        side, share = -1 if k % 2 else 1, (k // 2 + 1) / (many // 2 + 1)
        back = float(r.uniform(-1, 1))
        c.add(x + side * (0.06 + 0.36 * share) * size, y + back * 0.09 * size, up - 2, size * float(r.uniform(0.14, 0.22)) * (1.1 - 0.4 * share), size * float(r.uniform(0.62, 0.92)) * (1 - 0.62 * share),
              second if second and k % 4 == 3 else hue, (side * (0.10 + 0.50 * share) * float(r.uniform(0.7, 1.2)), -back * 0.12), 1.8, shade=0.35 if back < -0.3 else 0.0)
    return c.stand(glow)
