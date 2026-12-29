"""What is behind the library's champions (champions.py): whole 768 px pictures."""
import numpy as np

from brush import SIZE, blur, clouds, disc, lay, lighten
from scenes import ALL, rays, scattered, sky


def forest_roof() -> np.ndarray:
    """High in a rain forest: sun through far leaves, all out of focus."""
    picture = sky((0.84, 0.94, 0.46), (0.56, 0.82, 0.34), (0.26, 0.58, 0.26), 70)
    picture = lighten(picture, (1.0, 0.98, 0.66), blur(disc(ALL, (384, 400, 250)), 80) * 0.6)
    for x, y, r, near in scattered(701, 40, 16, 58):
        light = clouds(70, 5, 30)[int(min(y, SIZE - 1)), int(min(x, SIZE - 1))] > 0
        spot = disc(ALL, (x, y, r), 7)
        picture = lighten(picture, (0.95, 1.0, 0.62), spot * 0.22) if light else lay(picture, (0.16, 0.42, 0.24), spot * 0.20)
    return rays(picture, 170, -120, 11, (1.0, 1.0, 0.72), 0.24, 0.3)
