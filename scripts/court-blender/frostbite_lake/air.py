"""How the lake is painted over: a clear cold morning, a little blue in the
air over the wood, and a pale sky with the sun's rose low in it."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth
from paint import Air

AIR = Air(haze="#c3d0e8", near=0, far=1, least=0, most=0, lift="#000206", warm="#fbf8f4",
          pen=0.95, sun=(0.06, 0.04, 0.00), shade=(0.00, 0.01, 0.05), rich=1.10,
          ink=(0.085, 0.085, 0.14), under=0.26)
# The rows over which the air thickens, and how thick it gets.
COLD = (-84.0, -240.0, 0.30)
# The sky, by row: from the peaks up to its height.
SKY = ((-140, "#fbe0c8"), (-185, "#f6dccf"), (-235, "#d3dbec"), (-470, "#93b5e0"))
GRAIN = 0.030
# Wall, posts and planks are built straight: the brush holds still.
WANDER = 0


# Smoke rising from the cabin's chimney: from where, how high, how far it leans.
SMOKE, SMOKE_UP, SMOKE_LEAN = (422.0, -186.0), 120.0, 34.0


def smoke(layer, img):
    """A soft grey plume, curling wider and thinner as it climbs."""
    u = (SMOKE[1] - layer.rows()) / SMOKE_UP
    way = np.clip(u, 0, 1)
    middle = SMOKE[0] + SMOKE_LEAN * way ** 1.6 + 5 * np.sin(way * 11) * way
    wide = 3.5 + 15 * way
    off = np.abs(layer.cols() - middle) / wide + (layer.cloudy(9, 21, 4) - 0.5) * 1.5
    there = smooth(1.0, 0.25, off) * smooth(0, 0.05, u) * smooth(1.0, 0.25, u) * 0.72
    lit = smooth(0.35, -0.5, (layer.cols() - middle) / wide + (layer.cloudy(7, 22, 3) - 0.5))
    return mix(img, mix(rgb("#aab4cb"), rgb("#f1eef0"), lit), there)


def air(layer, img):
    rows = layer.rows() + (layer.cloudy(160, 5, 3) - 0.5) * 26
    veil = np.broadcast_to(COLD[2] * smooth(COLD[0], COLD[1], rows), layer.shape)
    at, tones = zip(*reversed(SKY))
    sky = np.stack([np.interp(rows, at, [rgb(c)[i] for c in tones]) for i in range(3)], -1)
    sky = np.broadcast_to(sky, (*layer.shape, 3)).astype(np.float32)
    img = mix(mix(img, rgb(AIR.haze), veil), sky, 1 - layer.alpha) if layer.meta["part"] in ("court", "around") else img
    img = smoke(layer, img) if layer.meta["part"] in ("court", "around") else img
    return img, np.maximum(veil, 1 - layer.alpha) if layer.meta["part"] in ("court", "around") else np.zeros(layer.shape, np.float32)
