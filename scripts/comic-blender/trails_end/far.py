"""Far beyond Trail's End: the red mesas with their amber, lilac ranges, and the
Coliseum small on the horizon, its gate shut. Built a tenth as large and as
near as it lies (`PanelCamera.small`), so the kit's rock keeps its grain.
"""
import math

import trailkit  # noqa: F401
import kit
import model
import numpy as np
from kinds import GROUND, THING
from noise import mix, rgb, smooth, to_linear, wave
from rocks import butte
from vale import far as trail_far
from vale import palette as P
from vale.coliseum import coliseum
from vale.props import ambers, pine, red_rock

import world_noise as wn

from .views import PANEL

F = np.float32
SMALL = 0.1
SOUTH, NORTH, HALF = 9.0, 62.0, 34.0
# Each mesa: across the picture, how far, half as wide, half as deep, how tall.
MESAS = (
    (120, 28.0, 4.7, 2.3, 3.05), (890, 26.5, 2.15, 1.5, 2.00), (1190, 34.0, 1.05, 0.9, 1.35),
    (2620, 34.0, 1.3, 1.0, 1.75), (3010, 27.0, 2.3, 1.6, 2.35), (3560, 27.5, 3.4, 2.0, 3.0),
)
AMBER = ((330, 28.0, 1.8), (930, 26.3, 1.45), (2960, 26.8, 1.6))
RANGES = ((41.0, 1.7, 3.0), (50.0, 2.9, 3.5), (58.0, 4.2, 3.5))
COLISEUM = (1926, 24.0, 0.86)  # across, how far, its size
GATE_TO_US = 0.62              # turned until the gate shows


class Land:
    def __init__(self, camera, view):
        self.camera, self.view = camera, view
        self.rocks = [(*camera.spot(u, away), a, b, h) for u, away, a, b, h in MESAS]
        self.lair = camera.spot(*COLISEUM[:2])

    def heights(self, x, y):
        n = lambda size, seed, octaves=5: wn.at(x, y, size, seed, octaves)
        wide, mid, fine = n(5.0, 201), n(1.1, 202), n(0.20, 203, 3)
        # the plain lies as low as it does out there, and swells a little
        z = (wide - 0.5) * 0.16 + (mid - 0.5) * 0.03 - 0.02
        rock, skirt = np.zeros_like(z), np.zeros_like(z)
        for mx, my, a, b, h in self.rocks:
            d = np.hypot((x - mx) / a, (y - my) / b)
            ribs = np.abs(np.sin(x * 5.3 + mid * 8)) * 0.10 / max(a, 0.8) + np.abs(np.sin(x * 14 + mid * 14)) * 0.03 / max(a, 0.8)
            d = d + ((mid - 0.5) * 0.62 + (fine - 0.5) * 0.10) / max(1, a * 0.6) + ribs
            rock = np.maximum(rock, h * butte(d) * (1 + 0.05 * (wide - 0.5)))
            skirt = np.maximum(skirt, smooth(1.75, 1.15, d))
        z = z + rock
        for i, (at, tall, thick) in enumerate(RANGES):
            line = x.reshape(-1)
            crest = (at + 1.2 * wave(line, 210 + i, 17.0)).reshape(x.shape)
            peak = (tall * (0.62 + 0.38 * wave(line, 220 + i, 15.0 - 2 * i, 5))).reshape(x.shape)
            z = z + peak * np.exp(-np.abs((y - crest) / thick) ** 1.5) * (0.86 + 0.28 * mid)
        level = smooth(2.1, 1.3, np.hypot(x - self.lair[0], y - self.lair[1]) / (2.4 * COLISEUM[2]))
        z = z * (1 - level) + 0.045 * level
        return z.astype(F), dict(wide=wide, mid=mid, fine=fine, rock=rock, skirt=skirt, level=level)

    def lay(self):
        # a view turned aside needs a longer sheet to reach the last range
        turn = abs(self.view.turn)
        ys = np.geomspace(SOUTH, NORTH / (math.cos(turn) - 0.78 * math.sin(turn)), 1100)
        side = np.linspace(-0.78, 0.78, 2600)
        away = ys[:, None]
        x, y = self.view.spot(1800 + side[None] * self.view.focal, away * np.ones_like(side)[None])
        x, y = np.asarray(x, F), np.asarray(y, F)
        z, k = self.heights(x, y)
        gy, gx = np.gradient(z)
        dx, dy = np.gradient(side)[None] * away, np.gradient(ys)[:, None]
        steep = smooth(0.7, 1.5, np.hypot(gx / dx, gy / dy)) * smooth(0.02, 0.2, k["rock"])
        grass = mix(rgb(P.GRASS), rgb(P.GRASS_LIT), smooth(0.4, 0.65, k["mid"]))
        grass = mix(grass, rgb(P.GREEN), smooth(0.50, 0.66, k["wide"]) * 0.6)
        grass = mix(grass, rgb("#cf9160"), smooth(0.2, 0.9, k["skirt"] + (k["mid"] - 0.5)) * 0.8)
        grass = mix(grass, rgb(P.ROAD_LIT), k["level"] * 0.7)
        stone = mix(rgb("#b77a68"), rgb("#d9a184"), smooth(0.4, 0.6, k["fine"] * 0.5 + k["mid"] * 0.5))
        colour = mix(grass, stone, smooth(36, 40, y - self.camera.y))
        i = np.arange(x.size).reshape(x.shape)
        faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
        tint = np.concatenate([to_linear(colour), steep[..., None]], -1).reshape(-1, 4)
        kit.stand(kit.raw_mesh("far-land", np.stack([x, y, z], -1).reshape(-1, 3), faces, trail_far._material(), tint), (0, 0, 0), index=GROUND)

    def on(self, x, y):
        z, _ = self.heights(np.array([[x]], F), np.array([[y]], F))
        return float(x), float(y), float(z[0, 0])


def furnish(land):
    r = np.random.default_rng(230)
    trees = [pine(70 + i) for i in range(3)]
    woods = [(float(r.uniform(-100, 3700)), float(r.uniform(14, 23))) for _ in range(20)]
    for _ in range(300):
        u, away = woods[r.integers(len(woods))]
        u, away = u + float(r.normal(0, 70)), away + float(r.normal(0, 0.9))
        x, y = land.camera.spot(u, away)
        if any(((x - mx) / a) ** 2 + ((y - my) / b) ** 2 < 1.9 for mx, my, a, b, _ in land.rocks) or abs(u - COLISEUM[0]) < 430:
            continue
        kit.stand(trees[r.integers(3)], land.on(x, y), float(r.uniform(0.13, 0.21)), float(r.uniform(0, 6)), THING)
    blocks = kit.Shape("fallen", 5).use(red_rock())
    for mx, my, a, b, _ in land.rocks:
        for _ in range(int(12 * a)):
            t, q = float(r.uniform(math.pi * 1.05, math.pi * 1.95)), float(r.uniform(0.03, 0.10))
            x, y, z = land.on(mx + math.cos(t) * a * r.uniform(1.25, 1.6), my + math.sin(t) * b * r.uniform(1.25, 1.6))
            if z < 0.5:
                blocks.ball((x, y, z + q * 0.3), q, (1.2, 1, 0.9), 2, 0.5)
    kit.stand(blocks.mesh(), (0, 0, 0), index=THING)
    for i, (u, away, size) in enumerate(AMBER):
        s = kit.Shape("mesa-amber", i)
        ambers(s, size=size, count=7)
        x, y, z = land.on(*land.camera.spot(u, away))
        kit.stand(s.mesh(), (x, y, z - 0.03), index=THING)
    x, y, _ = land.on(*land.lair)
    kit.stand(coliseum(), (x, y, 0.045), COLISEUM[2], -GATE_TO_US, THING)


def build(camera, look_only=False):
    small = camera.small(SMALL)
    land = Land(PANEL.small(SMALL), small)
    land.lay()
    furnish(land)
    model.sun()
    model.sky()
    return small
