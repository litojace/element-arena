"""Candle wax come down over a flight of steps: a skin that follows every tread
and riser, thick where it ran, hung in drips from each edge, its pool on the
ground before it. Where there is none left the steps show through."""
import math
import random

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from kit import Shape
from noise import smooth, wave

import world_noise as wn

PER = 0.006                 # how fine the skin is made


def profile(stair, fill, before=0.30, beyond=0.75):
    """The steps from the side, their corners filled by the wax in them (`fill`:
    how long a stretch of them it evens out): for
    each point (y, z), which way is out (y, z), and how far along its edges
    lie, lowest first."""
    line = [(stair.foot - before, 0.0), (stair.foot, 0.0)]
    for i in range(stair.steps):
        line += [(stair.foot + i * stair.deep, (i + 1) * stair.rise)]
        line += [(stair.foot + (i + 1) * stair.deep, (i + 1) * stair.rise)] if i < stair.steps - 1 else [(stair.head + beyond, stair.high)]
    line = np.array(line)
    far = np.r_[0, np.cumsum(np.hypot(*np.diff(line, axis=0).T))]
    at = np.arange(0, far[-1], PER)
    points = np.stack([np.interp(at, far, line[:, k]) for k in (0, 1)], 1)
    n = max(3, round(fill / PER / 2))
    k = np.exp(-np.linspace(-2.2, 2.2, 2 * n + 1) ** 2)
    pad = np.pad(points, ((n, n), (0, 0)), "edge")
    points = np.stack([np.convolve(pad[:, c], k / k.sum(), "valid") for c in (0, 1)], 1)
    way = np.gradient(points, axis=0)
    way /= np.maximum(np.hypot(*way.T), 1e-9)[:, None]
    return points, np.stack([-way[:, 1], way[:, 0]], 1), far[2::2]


def round_(v):
    return np.sqrt(np.clip(v * (2 - v), 0, 1))


class Skin:
    """Its thickness over the flight: `u` across (-1 to 1 at the stair's own
    edges), `s` along the steps from the ground up."""

    def __init__(self, stair, seed, fill=0.16, lift=0.0):
        self.stair, self.rnd = stair, random.Random(seed)
        self.points, self.out, self.edges = profile(stair, fill)
        self.points[:, 1] += lift * np.clip((np.arange(len(self.points)) * PER - 0.1) / 0.3, 0, 1)
        across = np.linspace(-1.06, 1.06, round(2.12 * stair.half / PER))
        self.u, self.s = np.meshgrid(across, np.arange(len(self.points)) * PER)
        self.noise = lambda wide, high, n, octaves=3: wn.at((self.u * stair.half / wide).astype(np.float32), (self.s / high).astype(np.float32), 1.0, seed + n, octaves)
        self.thick = np.zeros_like(self.u)
        self.left = np.ones_like(self.u)

    @property
    def down(self):
        """How far down the flight, 0 at its head to 1 at its foot."""
        return np.clip((self.edges[-1] - self.s) / (self.edges[-1] - self.edges[0]), 0, 1)

    def keep(self, left):
        """`left`: how much of it has not run off yet, 0 to 1."""
        self.left = np.clip(left, 0, 1)
        return self

    def sheet(self, thick):
        edge = 0.90 + 0.14 * self.noise(0.5, 0.35, 1) - np.abs(self.u)
        v = round_(np.clip(np.minimum(edge * self.stair.half / 0.10, self.left * 1.6), 0, 1))
        self.thick = np.maximum(self.thick, v * thick * (0.80 + 0.5 * self.noise(0.30, 0.8, 2)))
        return self

    def run(self, u, top, foot, half, thick, bead=0.0, seed=0, narrow=0.35):
        """One stream from `top` down to `foot` (both along the steps);
        `narrow`: how much of its width it loses on the way."""
        way = u + 0.045 * (wave(self.s[:, 0], seed, 3.4) * 2 - 1)[:, None]
        t = np.clip((top - self.s) / max(top - foot, 1e-6), 0, 1)
        wide = half * (1.0 - narrow * t + bead * np.exp(-(((self.s - foot - half) / (half * 1.1)) ** 2)))
        end = np.where(self.s < foot + half, np.clip((self.s - foot) / half, 0, 1), 1.0)
        tip = np.where(self.s > top - 0.06, np.clip((top + 0.03 - self.s) / 0.09, 0, 1), 1.0)
        v = 1 - np.abs(self.u - way) * self.stair.half / np.maximum(wide * round_(end), 1e-4)
        on = (v > 0) & (self.s > foot) & (self.s < top + 0.03)
        self.thick = np.maximum(self.thick, np.where(on, round_(np.clip(v, 0, 1)) * thick * (1 + 0.5 * bead * (self.s < foot + 2.4 * half)) * tip, 0))
        return self

    def melt(self, wide):
        """Evens it out over so wide a stretch, so streams run into one another."""
        n = max(1, round(2.5 * wide / PER))
        k = np.exp(-0.5 * (np.arange(-n, n + 1) * PER / wide) ** 2)
        for axis in (0, 1):
            self.thick = np.apply_along_axis(np.convolve, axis, self.thick, k / k.sum(), "same")
        return self

    def fringe(self, each, thick, long=(0.35, 0.97)):
        """What stopped on each edge hangs over it, in drips `long` risers long."""
        for i, edge in enumerate(self.edges):
            fold = self.noise(0.24, 90.0, 20 + i)[0]
            lip = np.clip((fold - 0.30) * 5, 0, 1)
            deep = 0.035 + 0.16 * np.clip(fold - 0.34, 0, None)
            v = (edge - self.s) / deep[None]
            self.thick = np.maximum(self.thick, np.sqrt(np.clip(1 - np.where(v < 0, v * 1.5, v) ** 2, 0, 1)) * (thick * 0.9) * lip * np.sqrt(np.clip(self.left * 1.5, 0, 1)) * (np.abs(self.u) < 0.96))
            for k in range(each):
                u = -0.94 + 1.88 * (k + 0.5 + self.rnd.uniform(-0.45, 0.45)) / each
                half = 0.012 + 0.030 * self.rnd.random() ** 1.6
                row, col = np.searchsorted(self.s[:, 0], edge), np.searchsorted(self.u[0], u)
                if self.left[min(row, len(self.left) - 1), min(col, self.left.shape[1] - 1)] < 0.35:
                    continue
                reach = max(2.6 * half, self.stair.rise * self.rnd.uniform(*long))
                self.run(u, edge + 0.02, edge - reach, half, thick * 0.9 + half * 0.8, 0.25, 300 + 30 * i + k)
        return self

    def stand(self, name, material):
        y, z = (self.points[:, k][:, None] + self.out[:, k][:, None] * self.thick for k in (0, 1))
        x = self.stair.middle(self.points[:, 0])[:, None] + self.u * self.stair.half
        i = np.arange(self.u.size).reshape(self.u.shape)
        faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1)
        some = self.thick > 0.003
        faces = faces[some[:-1, :-1] | some[:-1, 1:] | some[1:, 1:] | some[1:, :-1]]
        co = np.stack([x, y, z], -1).astype(np.float32).reshape(-1, 3)
        kit.stand(kit.raw_mesh(name, co, faces.reshape(-1, 4), material), (0, 0, 0), index=THING)
        return self


def pool(stair, material, wide, deep, high, seed, ground=0.0):
    """What ran out over the ground: tongues, round at their rims."""
    s = Shape("wax-pool", seed).use(material)
    x, y = stair.middle(stair.foot), stair.foot - 0.05
    for i in range(17):
        a = math.pi * (1.0 + (i + 0.5) / 17)
        s.ball((x + wide * 0.80 * math.cos(a), y + deep * 0.66 * math.sin(a), ground), deep * s.rnd.uniform(0.26, 0.42), (1.45, 1.0, high), 3)
    s.ball((x, y, ground), 1, (wide * 0.92, deep * 0.80, high * 0.34), 4)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
