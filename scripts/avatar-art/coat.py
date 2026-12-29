"""
What a champion of the painted avatars is made of (paint.py): fur that frays
where two colors meet, one part at a time in the picture, 768 px.
"""
from typing import Callable

import cv2
import numpy as np

from brush import SIZE, Color, blur, clouds, grid

Coat = Callable[[str, np.ndarray, np.ndarray, Color], np.ndarray]  # a part, its color, its alpha, its ink
HEAD = ("head", "ears", "earFar")


def inked(color: np.ndarray, ink: Color) -> np.ndarray:
    """Where a part is drawn in ink: its outline, a nose, a mouth."""
    away = np.linalg.norm(color - np.array(ink, np.float32), axis=2)
    return np.clip((0.30 - away) / 0.14, 0, 1).astype(np.float32)


def pulled(art: np.ndarray, dx: np.ndarray, dy: np.ndarray) -> np.ndarray:
    x, y = grid(art.shape[:2])
    return cv2.remap(art.astype(np.float32), x + dx.astype(np.float32), y + dy.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)


def lie(part: str, alpha: np.ndarray, nose: tuple[float, float]) -> tuple[np.ndarray, np.ndarray]:
    """Which way a part's hair lies: on the head back from the nose, elsewhere down and outward."""
    x, y = grid(alpha.shape)
    bend = clouds(41, 9, 20)
    if part in HEAD:
        dx, dy = x - nose[0], y - nose[1]
        size = np.hypot(dx, dy) + 1
        dx, dy = dx / size + 0.5 * bend, dy / size + 0.25 + 0.5 * bend
    else:
        deep = cv2.distanceTransform((alpha > 0.5).astype(np.uint8), cv2.DIST_L2, 5)
        fall, across = np.gradient(blur(np.sqrt(deep), 22))
        dx, dy = -across * 4 + 0.5 * bend, 1 - fall
    size = np.hypot(dx, dy) + 1e-3
    return (dx / size).astype(np.float32), (dy / size).astype(np.float32)


def strands(way: tuple[np.ndarray, np.ndarray], seed: int, long: int, thick: float) -> np.ndarray:
    """Hairs lying that way, about -1 to 1."""
    noise = blur(np.random.default_rng(seed).normal(size=(SIZE, SIZE)), thick)
    total = np.zeros_like(noise)
    for step in range(-long // 2, long // 2 + 1, 2):
        total += pulled(noise, way[0] * step, way[1] * step)
    return np.clip(total / (2.2 * total.std()), -1, 1)


def fur(seed: int, nose: tuple[float, float], depth: float = 0.16, fray: float = 7) -> Coat:
    """Short soft hair: light and dark hairs, frayed edges between colors.
    `nose`: where it is in the picture."""

    def coat(part: str, color: np.ndarray, alpha: np.ndarray, ink: Color) -> np.ndarray:
        way = lie(part, alpha, nose)
        fine, broad = strands(way, seed, 22, 0.9), strands(way, seed + 1, 34, 2.4)
        # Ink and what is close to it stay as they are drawn.
        line = (inked(color, ink) > 0.3).astype(np.uint8) | (alpha < 0.5)
        calm = np.clip((cv2.distanceTransform(1 - line.astype(np.uint8), cv2.DIST_L2, 5) - 5) / 14, 0, 1)
        by = fray * (0.5 * fine + 0.8 * broad) * calm
        color = pulled(color, way[0] * by, way[1] * by)
        hair = (0.55 * fine + 0.45 * broad) * calm
        dark = color * (1 - depth * np.clip(-hair, 0, 1))[..., None]
        return 1 - (1 - dark) * (1 - 0.75 * depth * np.clip(hair, 0, 1))[..., None]

    return coat
