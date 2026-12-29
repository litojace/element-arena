"""The light on the painted avatars (paint.py): each part a round form under it."""
import cv2
import numpy as np

from brush import Color, blur

LIGHT = np.array((-0.38, -0.74, 0.55))  # from above, a little to the left


def moved(mask: np.ndarray, dx: float, dy: float) -> np.ndarray:
    return cv2.warpAffine(mask.astype(np.float32), np.float32([[1, 0, dx], [0, 1, dy]]), mask.shape[1::-1])


def slopes(alpha: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """How a part's surface falls away, right and down, were it a round form."""
    deep = cv2.distanceTransform((alpha > 0.12).astype(np.uint8), cv2.DIST_L2, 5)
    reach = max(8.0, float(deep.max()) * 0.95)
    height = np.sqrt(np.clip(1 - (1 - np.minimum(deep / reach, 1)) ** 2, 0, 1)) * reach
    dy, dx = np.gradient(blur(height, max(3.0, reach * 0.10)))
    return dx, dy


def round_form(color: np.ndarray, alpha: np.ndarray, shade: Color) -> np.ndarray:
    """One part as a round form under the light: its lit top, its shaded side."""
    dx, dy = slopes(alpha)
    facing = (-dx * LIGHT[0] - dy * LIGHT[1] + LIGHT[2]) / np.sqrt(dx**2 + dy**2 + 1)
    dark = np.clip((0.52 - facing) / 0.85, 0, 1)[..., None]
    color = color * (1 - 0.62 * dark * (1 - np.array(shade)))
    # Light on the form, not on the ink: an outline stays dark all round.
    skin = np.clip((color.mean(2) - 0.35) / 0.25, 0, 1)
    glow = np.clip((facing - 0.72) / 0.28, 0, 1) ** 1.5 * skin
    return 1 - (1 - color) * (1 - 0.30 * glow[..., None])
