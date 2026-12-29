"""A champion's head turned a little from how the rig draws it (paint.py)."""
from dataclasses import dataclass

import cv2
import numpy as np

from brush import grid
from recipe import Layer


@dataclass(frozen=True)
class Ball:
    """A head as a ball on the cutout: its middle and its half width and height."""

    x: float
    y: float
    rx: float
    ry: float


def turned(layers: list[Layer], ball: Ball, right: float, up: float, parts: tuple[str, ...]) -> list[Layer]:
    """The face on these parts moved by that many pixels at the ball's middle and
    less and less toward its edge, which stays: as when a ball turns."""

    def turn(art: np.ndarray) -> np.ndarray:
        x, y = grid(art.shape[:2])
        near = np.clip(1 - ((x - ball.x) / ball.rx) ** 2 - ((y - ball.y) / ball.ry) ** 2, 0, 1)
        return cv2.remap(art, (x - right * near).astype(np.float32), (y + up * near).astype(np.float32), cv2.INTER_CUBIC)

    def whole(color: np.ndarray, alpha: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
        over = turn(alpha).clip(0, 1)
        return (turn(color * alpha[..., None]) / np.maximum(over, 1e-3)[..., None]).clip(0, 1), over

    return [(n, *whole(c, a)) if n in parts else (n, c, a) for n, c, a in layers]
