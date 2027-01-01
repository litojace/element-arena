"""The light rain over the roof: thin streaks that all fall one way, more of
them over the city than where people fight, and small rings where drops meet
the puddles. Painted once, still, as the court has always had it."""
import courtkit  # noqa: F401
import cv2
import numpy as np
from noise import mix, rgb

from .roof import PUDDLES, SQUASH, water

F = np.float32
CELL, DROPS = 80, 7         # each piece of the world has drops of its own, so parts painted apart meet
LONG, SLANT = (8, 26), 0.16  # how long a streak is (px), how far it drifts for each px it falls
FAINT = 0.09, 0.15, 0.25    # how strongly one shows
HERE, THERE = 0.35, 1.0     # how many of them over the roof, and past it
DROP, RING = "#c4d2ff", "#d2e2ff"
RINGS = 5                   # in a puddle at most
ROUND = np.linspace(0, 2 * np.pi, 12)
FINE = 4                    # cv2's lines take their ends in 1/16 px


def _cells(window):
    x0, x1, y0, y1 = window
    for j in range(int(np.floor((y0 - 30) / CELL)), int(np.floor(y1 / CELL)) + 1):
        for i in range(int(np.floor((x0 - 10) / CELL)), int(np.floor((x1 + 10) / CELL)) + 1):
            yield i, j, np.random.default_rng((i + 4000, j + 4000, 77))


def streaks(layer):
    """How much of a drop's light lies on each point."""
    window, k = layer.meta["window"], layer.scale
    out = np.zeros(layer.shape, F)
    at = lambda x, y: tuple(round(v * k * 2**FINE) for v in (x - window[0], y - window[2]))
    masks = [np.zeros(layer.shape, np.uint8) for _ in FAINT]
    for i, j, r in _cells(window):
        for x, y, long, faint, keep in r.random((DROPS, 5)):
            x, y, long = (i + x) * CELL, (j + y) * CELL, LONG[0] + long * (LONG[1] - LONG[0])
            if keep < (HERE if 0 < x < 1600 and 10 < y < 900 else THERE):
                cv2.line(masks[int(faint * len(FAINT))], at(x, y), at(x - long * SLANT, y + long), 255, 1, cv2.LINE_AA, FINE)
    for mask, strong in zip(masks, FAINT):
        out = np.maximum(out, mask.astype(F) / 255 * strong)
    return out


def rings():
    """Where drops have just met the water: x, y, half as wide as the ring (px)."""
    for n, (a, b, r) in enumerate(PUDDLES):
        mine = []
        for u, v, big in np.random.default_rng(300 + n).random((40, 3)):
            x, y, wide = a + (u - 0.5) * 2.7 * r, b + (v - 0.5) * 1.1 * r, 2.2 + 3.6 * big
            on_slab = water(*(np.array(p, F) for p in (x + wide * np.cos(ROUND), y + wide * SQUASH * np.sin(ROUND)))).min() < 3
            if on_slab or any(np.hypot(x - p, (y - q) / SQUASH) < wide + w + 3 for p, q, w in mine):
                continue
            mine.append((x, y, wide))
        yield from mine[:RINGS]


def ringed(layer):
    """How much of a ring's light lies on each point."""
    (x0, _, y0, _), k = layer.meta["window"], layer.scale
    mask = np.zeros(layer.shape, np.uint8)
    for x, y, wide in rings():
        for size in (wide, wide * 0.5) if wide > 4 else (wide,):
            fine = lambda *v: tuple(round(p * k * 2**FINE) for p in v)
            cv2.ellipse(mask, fine(x - x0, y - y0), fine(size, size * SQUASH * 0.85), 0, 0, 360, 255, 1, cv2.LINE_AA, FINE)
    return mask.astype(F) / 255 * 0.36


def rain(layer, img):
    """Not on a piece of cover rendered alone: its picture is laid over the
    floor's, whose drops are there already."""
    if layer.alpha.min() < 0.5:
        return img
    return mix(mix(img, rgb(RING), ringed(layer)), rgb(DROP), streaks(layer))
