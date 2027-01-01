"""The sea of cloud as fog (fog.py): long swells, heaps of very different size
gathered on them, wide quiet stretches between."""
import trailkit  # noqa: F401
import cv2
import numpy as np
from noise import fbm, smooth

import fog

F = np.float32
SIDE = 4096                       # the map's pixels
HEAPS = ((4.2, 700, 0.55), (2.0, 3200, 0.42), (1.0, 12000, 0.24), (0.5, 30000, 0.12))  # how wide, how many, how tall
UP, DOWN = 1.35, 0.35             # above and under its level, in cloud lengths
OPEN = fog.Room(long=0.92, grow=0.35, tall=0.70)
BANDS = ((13, 24, 560), (24, 36, 640), (36, 52, 700), (52, 80, 640), (80, 140, 560), (140, 340, 480), (340, 900, 460))  # from, to, voxels across


def domes(n, px, seed, where, heaps=HEAPS):
    """Round heaps, the great ones where `where` says so."""
    r, out = np.random.default_rng(seed), np.zeros((n, n), F)
    for wide, many, tall in heaps:
        top = np.zeros((n, n), F)
        for x, y, a in zip(r.uniform(0, n, many), r.uniform(0, n, many), r.uniform(0.55, 1.25, many)):
            if r.random() > where[int(y), int(x)] + 0.06:
                continue
            rx, ry = wide * a * px * 0.5 * r.uniform(1.0, 1.5), wide * a * px * 0.5
            x0, x1, y0, y1 = (int(v) for v in (max(0, x - rx), min(n, x + rx + 1), max(0, y - ry), min(n, y + ry + 1)))
            gy, gx = np.mgrid[y0:y1, x0:x1]
            d = np.clip(1 - ((gx - x) / rx) ** 2 - ((gy - y) / ry) ** 2, 0, 1) ** 0.7
            top[y0:y1, x0:x1] = np.maximum(top[y0:y1, x0:x1], d * a * tall)
        out += top
    return out


def heights(seed, calm, reach):
    n, px = SIDE, SIDE / reach
    big = fbm((n, n), (round(reach * 0.145), round(reach * 0.09)), seed, 3)
    where = smooth(calm, calm + 0.22, big)
    swell = 0.16 * big + 0.10 * fbm((n, n), (round(reach * 0.55), round(reach * 0.36)), seed + 1, 3)
    return cv2.GaussianBlur(swell + domes(n, px, seed, where) * (0.35 + 0.65 * where), (0, 0), 0.02 * px)


def lay(camera, seed=700, calm=0.38, room=OPEN, bands=BANDS, soft=0.20, much=0.85, vapor=fog.Vapor(), clear=0.0):
    """`calm`: how much of it lies quiet, 0.3 little, 0.6 most."""
    image = fog.picture("sea", heights(seed, calm, room.reach))
    for i, (y0, y1, across) in enumerate(bands):
        half = 0.52 * 3600 / camera.focal * y1
        box = (-half, y0, -DOWN * room.length(y0), half, y1, UP * room.length(y1))
        fog.stand(f"sea-{i}", image, room, box, across, soft, much, vapor, clear)
