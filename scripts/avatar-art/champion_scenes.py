"""What is behind the champions of the three sets (champions.py): whole 768 px pictures."""
import numpy as np

from brush import SIZE, blur, clouds, disc, grid, lay, lighten
from coat import caustics
from scenes import ALL, bubble, leaf, rays, scattered, sky


def maple_dusk() -> np.ndarray:
    """A warm evening among maples: lamps far off, leaves coming down."""
    picture = sky((0.52, 0.36, 0.66), (0.84, 0.52, 0.66), (0.30, 0.17, 0.44), 10)
    for x, y, r, tone in ((96, 210, 60, 0.30), (182, 96, 38, 0.24), (690, 250, 66, 0.30), (640, 120, 34, 0.22), (60, 430, 42, 0.26), (726, 420, 40, 0.2)):
        picture = lighten(picture, (1.0, 0.86, 0.55), disc(ALL, (x, y, r), 9) * tone)
    for x, y, r, turn, soft in ((118, 172, 46, 28, 1.2), (640, 196, 54, -30, 1.0), (52, 398, 40, 65, 2.0), (716, 372, 34, 15, 1.6)):
        fallen = maple(picture, (x, y, r), turn, (0.98, 0.46, 0.24))
        there = blur((np.abs(fallen - picture).max(2) > 0.02).astype(np.float32), soft)
        picture = lay(picture, blur(fallen, soft), np.clip(there * 1.3, 0, 1) * 0.9)
    return picture


def maple(picture: np.ndarray, spot, turn: float, color) -> np.ndarray:
    """A maple leaf: five lobes from one stem."""
    x, y, r = spot
    for by, long in ((-82, 0.72), (82, 0.72), (-42, 0.95), (42, 0.95), (0, 1.1)):
        a = np.radians(turn + by)
        way = np.array((np.sin(a), -np.cos(a))) * r * long * 0.62
        picture = leaf(picture, (x + way[0], y + way[1], r * long * 0.62), turn + by - 90, color, 0.40)
    return picture


def sunlit_water() -> np.ndarray:
    """Just under a bright sea: the sun through the waves above, bubbles going up."""
    _, y = grid(ALL)
    picture = sky((0.70, 0.78, 1.0), (0.50, 0.54, 0.98), (0.36, 0.36, 0.86), 29)
    picture = rays(picture, 330, -190, 17, (0.80, 0.97, 1.0), 0.50, 0.15)
    top = np.clip(1 - y / 230, 0, 1)
    picture = lighten(picture, (0.92, 1.0, 1.0), caustics(29, 11) * top * 0.75)
    for x, up, r, near in scattered(290, 9, 8, 26):
        picture = bubble(picture, (x, up, r), 0.9)
    return picture


def forest_roof() -> np.ndarray:
    """High in a rain forest: sun through far leaves, all out of focus."""
    picture = sky((0.84, 0.94, 0.46), (0.56, 0.82, 0.34), (0.26, 0.58, 0.26), 70)
    picture = lighten(picture, (1.0, 0.98, 0.66), blur(disc(ALL, (384, 400, 250)), 80) * 0.6)
    for x, y, r, near in scattered(701, 40, 16, 58):
        light = clouds(70, 5, 30)[int(min(y, SIZE - 1)), int(min(x, SIZE - 1))] > 0
        spot = disc(ALL, (x, y, r), 7)
        picture = lighten(picture, (0.95, 1.0, 0.62), spot * 0.22) if light else lay(picture, (0.16, 0.42, 0.24), spot * 0.20)
    return rays(picture, 170, -120, 11, (1.0, 1.0, 0.72), 0.24, 0.3)
