"""The river of stars across a deep night, and its few big ones: laid over a
painted sky, behind everything (an `air.py`'s RIVER)."""
from dataclasses import dataclass

import cv2
import numpy as np

import trailkit  # noqa: F401
from noise import mix, rgb, smooth

F = np.float32


@dataclass(frozen=True)
class River:
    """It runs from one point to the other (across, row), `half` as wide."""
    start: tuple
    end: tuple
    half: float
    colour: str
    dust: int = 900
    big: int = 34
    bottom: float = 430.0          # no big star lower
    seed: int = 3


def flow(layer, img, river):
    left, _, top, _ = layer.meta["window"]
    rows = np.arange(layer.shape[0], dtype=F)[:, None] / layer.scale + top
    cols = np.arange(layer.shape[1], dtype=F)[None] / layer.scale + left
    (x0, y0), (x1, y1) = river.start, river.end
    long = np.hypot(x1 - x0, y1 - y0)
    ux, uy = (x1 - x0) / long, (y1 - y0) / long
    off = -(cols - x0) * uy + (rows - y0) * ux
    cloud, lump = layer.cloudy(260, 171, 5), layer.cloudy(90, 172, 5)
    off = off + (cloud - 0.5) * river.half * 1.3
    body = np.exp(-(off / river.half) ** 2) * (0.35 + 0.9 * lump)
    rift = np.exp(-((off - river.half * 0.12) / (river.half * 0.22)) ** 2) * smooth(0.45, 0.65, cloud)
    img = mix(img, rgb(river.colour), np.clip(body * 0.55 - rift * 0.22, 0, 1))
    r = np.random.default_rng(river.seed)
    along, across = r.uniform(0, long, river.dust), r.normal(0, river.half * 0.62, river.dust)
    specks = np.zeros(layer.shape, F)
    for a, b, light in zip(along, across, r.uniform(0.15, 0.7, river.dust)):
        dot(layer, specks, x0 + a * ux - b * uy - left, y0 + a * uy + b * ux - top, 0.55, light)
    img = mix(img, rgb("#e9e6ff"), np.clip(layer.blur(specks, 0.4), 0, 1))
    return bright(layer, img, river, r, left, top)


def dot(layer, out, x, y, size, light):
    cv2.circle(out, (int(x * layer.scale), int(y * layer.scale)), max(1, round(size * layer.scale)), float(light), -1, cv2.LINE_AA)


def bright(layer, img, river, r, left, top):
    """The nearest stars: a small round light with four soft points."""
    out = np.zeros(layer.shape, F)
    k = layer.scale
    for x, y, size in zip(r.uniform(0, 3600, river.big), river.bottom * r.random(river.big) ** 1.2, r.uniform(0.6, 1.0, river.big)):
        reach = int(26 * k)
        cx, cy = (x - left) * k, (y - top) * k
        i0, i1, j0, j1 = max(0, int(cy) - reach), int(cy) + reach, max(0, int(cx) - reach), int(cx) + reach
        part = out[i0:i1, j0:j1]
        if not part.size:
            continue
        dy = np.abs(np.arange(i0, i0 + part.shape[0], dtype=F)[:, None] - cy) / k
        dx = np.abs(np.arange(j0, j0 + part.shape[1], dtype=F)[None] - cx) / k
        round_ = np.exp(-(dx ** 2 + dy ** 2) / (2.6 * size) ** 2) + 0.20 * np.exp(-np.hypot(dx, dy) / (6 * size))
        points = np.exp(-dy / (0.9 * size)) * np.exp(-dx / (4.6 * size)) + np.exp(-dx / (0.9 * size)) * np.exp(-dy / (4.6 * size))
        part[:] = np.maximum(part, np.clip(round_ + 0.75 * points, 0, 1))
    return mix(img, rgb("#fffbea"), out)
