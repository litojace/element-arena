"""What lies under the pond's water, and the color the water gives it: a sand
shelf with pebbles round the edge, weed rising from the slope, the deep in the
middle. One sprite; the moving surface is laid over it by the game
(apps/client/src/plaza/plaza-water.ts)."""
import math

import plazakit  # noqa: F401
import kit
import nature
import numpy as np
import terrain
from game_view import UP, place
from kinds import LITTLE, THING
from noise import mix, rgb, smooth, to_linear

from . import palette as P
from .ground import noise

RINGS, SPOKES = 150, 360
SHELF, DEEP = 1.01, 0.22     # where the bottom starts to fall, and ends (0 the middle, 1 the edge)
SHADE = 20                   # px the far bank's shade reaches over the water
PEBBLES, WEEDS = 130, 11


def seen(color, q, x, y):
    """A color of the bottom, seen through the water that lies over it there."""
    wobble = (noise(x, y, 70, 31, 3) - 0.5) * 0.16
    deep = np.clip((SHELF - q - wobble * smooth(1.0, 0.8, q)) / (SHELF - DEEP), 0, 1)
    water = mix(mix(rgb(P.POND_SHALLOW), rgb(P.POND_MID), smooth(0.05, 0.42, deep)), rgb(P.POND_DEEP), smooth(0.35, 1.0, deep))
    return mix(color, water, 0.34 + 0.62 * smooth(0.0, 0.30, deep))


def bottom(rx, ry):
    """The bed itself: a sheet of colors, flat where it is seen."""
    q, a = np.meshgrid(np.linspace(0, 1, RINGS), np.linspace(0, math.tau, SPOKES, endpoint=False), indexing="ij")
    x, y = (rx * q * np.cos(a)).astype(np.float32), (ry * q * np.sin(a)).astype(np.float32)
    sand = mix(rgb(P.SAND), rgb(P.SAND_DEEP), smooth(0.35, 0.7, noise(x, y, 46, 32, 3))) * (0.90 + 0.2 * noise(x, y, 9, 33, 3))[..., None]
    # The far bank shades the water under it; the edge is wet.
    below = y + ry * np.sqrt(np.clip(1 - (x / rx) ** 2, 0, 1))
    light = (1 - 0.34 * smooth(SHADE, 2, below)) * (1 - 0.30 * smooth(0.982, 1.0, q))
    color = seen(sand, q, x, y) * light[..., None]
    co = np.stack(place(x, y, np.zeros_like(x)), -1).reshape(-1, 3)
    i, j = np.meshgrid(np.arange(RINGS - 1), np.arange(SPOKES), indexing="ij")
    at = lambda r, k: (r * SPOKES + k % SPOKES).ravel()
    faces = np.stack([at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], -1)
    return kit.stand(kit.raw_mesh("pond bed", co, faces, kit.tinted("bed"), to_linear(np.clip(color, 0, 1)).reshape(-1, 3)), (0, 0, 0), index=THING)


def pebbles(rx, ry, r):
    """Stones on the shelf, paler and bluer the deeper they lie."""
    hexed = lambda c: "#" + "".join(f"{round(255 * float(v)):02x}" for v in np.clip(c, 0, 1))
    for _ in range(PEBBLES):
        q, a = 1 - 0.03 - 0.17 * r.random() ** 1.6, r.uniform(0, math.tau)
        x, y = rx * q * math.cos(a), ry * q * math.sin(a)
        tone = rgb(P.BANK[int(r.integers(len(P.BANK)))]) * r.uniform(0.85, 1.1)
        band = round(q * 14) / 14    # a few shades are enough
        color = seen(tone, np.float32(band), np.float32([[x]]), np.float32([[y]]))[0, 0]
        stone = nature.stone(f"pebble{r.integers(1 << 30)}", int(r.integers(1 << 30)), kit.hue(hexed(np.round(color * 24) / 24), mottle=0.06, grain=14, bump=0.2, worn=0, vary=0.04), 0.10, 0.045, 2, 0.16)
        kit.stand(stone, [float(v) for v in place(x, y, 0)], r.uniform(0.45, 1.15), r.uniform(-1.5, 1.5), index=LITTLE)


def weed(rx, ry, r):
    """Water weed in soft clumps down the slope."""
    for clump in range(WEEDS):
        q, a = r.uniform(0.40, 0.80), (clump + r.uniform(0.1, 0.9)) / WEEDS * math.tau
        n, mid = int(r.integers(18, 30)), (rx * q * math.cos(a), ry * q * math.sin(a))
        x, y = (mid[0] + r.normal(0, 8, n)).astype(np.float32), (mid[1] + r.normal(0, 3.4, n)).astype(np.float32)
        far = np.hypot(x / rx, y / ry).astype(np.float32)
        green = mix(rgb(P.WEED), rgb(P.WEED_LIT), r.random((1, n)).astype(np.float32))
        color = (0.14 * green + 0.86 * seen(green, far[None], x[None], y[None]))[0]
        px, py, pz = place(x, y, np.zeros(n))
        terrain.grass("weed", np.stack([px, py], -1), pz, r.uniform(10, 24, n) / UP, to_linear(np.clip(color, 0, 1)), int(r.integers(1 << 30)), lean=0.5)


def bed(key):
    """`pond-water:<rx>:<ry>`, its middle at the origin."""
    rx, ry = (float(v) for v in key.split(":")[1:])
    r = np.random.default_rng(83)
    bottom(rx, ry)
    pebbles(rx, ry, r)
    weed(rx, ry, r)
