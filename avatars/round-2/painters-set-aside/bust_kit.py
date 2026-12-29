"""What the busts (pyranda_bust.py, tidefin_bust.py) share: colors on a form, and a face laid on it."""
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from brush import grid, lay, lighten
from sculpt import Part, View

Eyes = dict[int, np.ndarray]  # the viewer's left one (-1) and right one (1), color and alpha


def mix(a, b, share: np.ndarray) -> np.ndarray:
    return np.asarray(a) * (1 - share[:, None]) + np.asarray(b) * share[:, None]


def step(value: np.ndarray, soft: float) -> np.ndarray:
    return np.clip(value / soft + 0.5, 0, 1)


def plain(color):
    return lambda p: np.broadcast_to(np.array(color), p.shape).copy()


def on_face(head: Part, x: float, y: float, view: View) -> np.ndarray:
    """Where a place on the face, seen from the front, is in the picture."""
    p = np.array([[x, y, 260]], np.float32)
    for _ in range(80):
        p[0, 2] -= max(float(head.form(p)[0]) * 0.8, 0.02)
    return view.seen(head.out(p))[0]


def eye_on(picture: np.ndarray, eye: np.ndarray, head: Part, at: np.ndarray, wide: float, view: View) -> np.ndarray:
    """One of the rig's eyes set on the head there; `wide`: how much of its width is seen."""
    h, w = eye.shape[:2]
    over, down = head.turn[:2, 0], head.turn[:2, 1]
    fit = np.column_stack([over / np.linalg.norm(over) * wide, down / np.linalg.norm(down)]) * view.scale
    move = np.column_stack([fit, at - fit @ np.array((w / 2, h / 2))]).astype(np.float32)
    size = picture.shape[1::-1]
    alpha = cv2.warpAffine(eye[..., 3], move, size, flags=cv2.INTER_AREA).clip(0, 1)
    color = cv2.warpAffine(eye[..., :3] * eye[..., 3:], move, size, flags=cv2.INTER_AREA) / np.maximum(alpha, 1e-3)[..., None]
    # A ball under its lid: darker at the top, a soft bounce low in its dark.
    x, y = grid(alpha.shape)
    top = np.clip(1 - (y - at[1] + h * 0.5 * view.scale) / (h * 0.45 * view.scale), 0, 1)
    glint = np.clip((color.min(2) - 0.8) / 0.1, 0, 1)
    color = color * (1 - 0.35 * top * (1 - glint))[..., None]
    low = at + fit @ np.array((14, 20))
    bounce = np.exp(-(((x - low[0]) / (20 * view.scale * wide)) ** 2 + ((y - low[1]) / (22 * view.scale)) ** 2))
    color = lighten(color, (0.42, 0.30, 0.66), bounce * 0.4 * (color.max(2) < 0.35))
    return lay(picture, color, alpha)


def in_fur(picture: np.ndarray, at: np.ndarray, r: float) -> np.ndarray:
    """The shadow round an eye that is set in fur."""
    x, y = grid(picture.shape[:2])
    return lay(picture, picture * 0.55, np.clip(1.6 - np.hypot(x - at[0], y - at[1]) / r, 0, 1) * 0.6)


def cut_eyes(folder: Path, top: int, bottom: int, sides: dict[int, tuple[int, int]]) -> Eyes:
    """The rig's two eyes out of its cutouts (cut.ts), between those pixels."""
    art = np.asarray(Image.open(next(folder.glob("*-eyes.png"))).convert("RGBA")).astype(np.float32) / 255
    return {side: art[top:bottom, x0:x1].copy() for side, (x0, x1) in sides.items()}
