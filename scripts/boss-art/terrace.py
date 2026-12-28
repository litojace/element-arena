"""What the volcano's terrace does to who hovers over it in the splash
(paint_splash.py): Lumiwick's own fire lights it, the air and the stone."""
import cv2
import numpy as np

from brush import blur, grid, lay, lighten

HOT = (1.0, 0.84, 0.46)  # the heart of its hair
FLAME = (1.0, 0.50, 0.14)
NIGHT = (0.46, 0.18, 0.08)  # what its shaded paper turns to


def of_paper(color: np.ndarray, mask: np.ndarray) -> np.ndarray:
    """A lantern alight: brightest by the hair and low in the paper, its lower
    edges in the night's shade, the ink at its rim warmed by the fire behind."""
    y = grid(mask.shape)[1]
    rows = np.nonzero(mask.max(1) > 0.5)[0]
    down = np.clip((y - rows[0]) / (rows[-1] - rows[0]), 0, 1)
    bright = color.mean(2)
    lit = np.clip((bright - 0.35) / 0.4, 0, 1) * mask
    color = lay(color, color * NIGHT, np.clip(down - 0.66, 0, 1) * 0.35 * mask)
    color = lighten(color, HOT, blur(lit * np.clip(1 - down / 0.42, 0, 1), 7) * 0.34 * mask)
    rim = np.clip(mask - blur(mask, 6), 0, 1) * 2 * np.clip(1.15 - down, 0, 1)
    return lighten(color, FLAME, rim.clip(0, 1) * 0.60)


def sparks(picture: np.ndarray) -> np.ndarray:
    """What its comb shakes out: embers streaming off the tips, dying as they go."""
    rng = np.random.default_rng(11)
    h, w = picture.shape[:2]
    big = np.zeros((h * 4, w * 4), np.uint8)
    for _ in range(40):
        far = rng.uniform(0, 1) ** 1.3
        x = 470 - far * 230 + rng.normal() * 14
        y = 118 - 70 * np.sin(far * 2.4) + rng.normal() * (12 + 26 * far)
        size = rng.uniform(0.6, 2.4) * (1.15 - far * 0.7)
        turn = np.degrees(np.arctan2(70 * 2.4 * np.cos(far * 2.4), 230)) + rng.normal() * 18
        axes = (round(size * rng.uniform(1.2, 2.6) * 4), round(size * 4))
        cv2.ellipse(big, (int(x * 4), int(y * 4)), axes, turn, 0, 360, int(255 - 130 * far), -1, cv2.LINE_AA)
    lit = cv2.resize(big, (w, h), interpolation=cv2.INTER_AREA) / 255
    picture = lighten(picture, FLAME, (blur(lit, 5) * 2.4).clip(0, 1))
    return lighten(picture, (1.0, 0.58, 0.16), blur(lit, 0.7))


def set_in(picture: np.ndarray, figure, color: np.ndarray, mask: np.ndarray) -> np.ndarray:
    """The lantern in the scene: its glow in the smoke, its light on the stone."""
    x, y = grid(mask.shape)
    cx, cy = figure.middle
    # The smoke round it takes its light, most by the hair; none at the top
    # edge, where the boss page's own sky joins on.
    round_ = np.hypot(x - cx, (y - cy + figure.height * 0.18) * 1.08) / figure.height
    picture = lighten(picture, figure.light, np.clip(1 - round_ / 1.05, 0, 1) ** 2 * np.clip(y / 90, 0, 1) * 0.50)
    foot = cy + figure.height / 2 + figure.floor
    pool = np.hypot((x - cx) / 330, (y - foot) / 62)
    picture = lighten(picture, figure.light, np.clip(1 - pool, 0, 1) ** 1.5 * (y > foot - 70) * 0.30)
    hot = mask * np.clip((color.mean(2) - 0.62) / 0.3, 0, 1)  # its hair, mostly
    picture = lay(picture, picture * 0.55, blur(np.roll(mask, 10, 0), 12) * 0.45)
    picture = lighten(picture, figure.light, blur(hot, 26) * 0.75)
    picture = lay(sparks(picture), of_paper(color, mask), mask)
    return lighten(picture, HOT, blur(hot, 14) * 0.16)
