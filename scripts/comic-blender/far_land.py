"""The Vale's far land for any place of the comic: red mesas with their amber,
lilac ranges, small woods, the Coliseum on the horizon if it shows there.
Built a tenth as large and as near as it lies (`PanelCamera.small`), so the
kit's rock keeps its grain. What stands where is the place's own `Horizon`.
"""
import math
from dataclasses import dataclass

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

F = np.float32
SMALL = 0.1
SOUTH, NORTH, HALF = 9.0, 62.0, 34.0
RANGES = ((41.0, 1.7, 3.0), (50.0, 2.9, 3.5), (58.0, 4.2, 3.5))
GATE_TO_US = 0.62              # the Coliseum turned until its gate shows


@dataclass(frozen=True)
class Horizon:
    """What shows far off. Mesas: across the picture, how far, half as wide,
    half as deep, how tall. Amber on them: across, how far, its size. The
    Coliseum: across, how far, its size. `clear`: spans no wood grows in.
    Seen from high up, the plain shows its `fields` and a `road` (how far each
    point lies outside it)."""
    mesas: tuple
    amber: tuple = ()
    coliseum: tuple = None
    clear: tuple = ()
    ranges: tuple = RANGES
    fields: bool = False
    road: object = None


class Land:
    def __init__(self, camera, view, horizon):
        self.camera, self.view, self.horizon = camera, view, horizon
        self.rocks = [(*camera.spot(u, away), a, b, h) for u, away, a, b, h in horizon.mesas]
        self.lair = camera.spot(*horizon.coliseum[:2]) if horizon.coliseum else None

    def levelled(self, x, y):
        """The Coliseum's own flat ground, 0 to 1."""
        if not self.lair:
            return np.zeros_like(x)
        return smooth(2.1, 1.3, np.hypot(x - self.lair[0], y - self.lair[1]) / (2.4 * self.horizon.coliseum[2]))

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
        for i, (at, tall, thick) in enumerate(self.horizon.ranges):
            line = x.reshape(-1)
            crest = (at + 1.2 * wave(line, 210 + i, 17.0)).reshape(x.shape)
            peak = (tall * (0.62 + 0.38 * wave(line, 220 + i, 15.0 - 2 * i, 5))).reshape(x.shape)
            z = z + peak * np.exp(-np.abs((y - crest) / thick) ** 1.5) * (0.86 + 0.28 * mid)
        level = self.levelled(x, y)
        z = z * (1 - level) + 0.045 * level
        return z.astype(F), dict(wide=wide, mid=mid, fine=fine, rock=rock, skirt=skirt, level=level)

    def lay(self):
        # a view turned aside needs a longer sheet to reach the last range
        turn = abs(self.view.turn)
        ys = np.geomspace(SOUTH, NORTH / (math.cos(turn) - 0.78 * math.sin(turn)), 1100)
        wide = max(0.78, 1.26 * 1800 / self.view.focal)
        side = np.linspace(-wide, wide, 2600)
        away = ys[:, None]
        x, y = self.view.spot(1800 + side[None] * self.view.focal, away * np.ones_like(side)[None])
        x, y = np.asarray(x, F), np.asarray(y, F)
        z, k = self.heights(x, y)
        gy, gx = np.gradient(z)
        dx, dy = np.gradient(side)[None] * away, np.gradient(ys)[:, None]
        steep = smooth(0.7, 1.5, np.hypot(gx / dx, gy / dy)) * smooth(0.02, 0.2, k["rock"])
        grass = mix(rgb(P.GRASS), rgb(P.GRASS_LIT), smooth(0.4, 0.65, k["mid"]))
        grass = mix(grass, rgb(P.GREEN), smooth(0.50, 0.66, k["wide"]) * 0.6)
        if self.horizon.fields:
            grass = fields_on(grass, x, y, k)
        if self.horizon.road:
            off = self.horizon.road(x, y) + (k["fine"] - 0.5) * 0.06
            grass = mix(grass, rgb(P.SOIL), smooth(0.09, 0.02, off) * 0.5)
            grass = mix(grass, rgb(P.ROAD_LIT), smooth(0.02, -0.02, off))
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


def fields_on(grass, x, y, k):
    """The plain in patches, each its own green or gold, combed its own way,
    hedges between them."""
    warp = (wn.at(x, y, 9.0, 204, 3) - 0.5) * 3.2
    u, v = x / 2.3 + warp, y / 1.7 + warp * 0.7
    which = np.modf(np.abs(np.sin(np.floor(u) * 127.1 + np.floor(v) * 311.7) * 43758.5))[0]
    tones = [rgb(P.GRASS), rgb(P.GRASS_LIT), rgb(P.GREEN_LIT), rgb("#d9b95c"), rgb(P.GREEN), rgb("#c7a85a")]
    patch = np.select([(which < (i + 1) / len(tones))[..., None] for i in range(len(tones))], [np.broadcast_to(c, grass.shape) for c in tones])
    comb = np.where(which > 0.5, np.sin(x * 34 + warp * 8), np.sin(y * 30 + warp * 8))
    patch = patch * (0.93 + 0.05 * comb + 0.12 * (k["fine"] - 0.5))[..., None]
    edge = np.minimum.reduce([u % 1, 1 - u % 1, (v % 1) * 0.74, (1 - v % 1) * 0.74])
    patch = mix(patch, rgb("#5f7f3c"), smooth(0.035, 0.018, edge) * 0.8)
    return mix(grass, patch, 0.85)


def furnish(land):
    r = np.random.default_rng(230)
    trees = [pine(70 + i) for i in range(3)]
    woods = [(float(r.uniform(-100, 3700)), float(r.uniform(14, 23))) for _ in range(20)]
    for _ in range(300):
        u, away = woods[r.integers(len(woods))]
        u, away = u + float(r.normal(0, 70)), away + float(r.normal(0, 0.9))
        x, y = land.camera.spot(u, away)
        if any(((x - mx) / a) ** 2 + ((y - my) / b) ** 2 < 1.9 for mx, my, a, b, _ in land.rocks) or any(a < u < b for a, b in land.horizon.clear):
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
    for i, (u, away, size) in enumerate(land.horizon.amber):
        s = kit.Shape("mesa-amber", i)
        ambers(s, size=size, count=7)
        x, y, z = land.on(*land.camera.spot(u, away))
        kit.stand(s.mesh(), (x, y, z - 0.03), index=THING)
    if land.lair:
        x, y, _ = land.on(*land.lair)
        kit.stand(coliseum(), (x, y, 0.045), land.horizon.coliseum[2], -GATE_TO_US, THING)


def daylight():
    model.sun()
    model.sky()


def build_far(panel, camera, horizon, also=None, light=daylight):
    """`panel` is the comic's own view, which `horizon` is measured in.
    `also(land)` stands there what only this place has; `light()` lights it."""
    small = camera.small(SMALL)
    land = Land(panel.small(SMALL), small, horizon)
    land.lay()
    furnish(land)
    if also:
        also(land)
    light()
    return small
