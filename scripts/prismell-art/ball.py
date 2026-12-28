"""Prismell cut out of the game (scripts/boss-redesign/cutout.ts), placed in a
picture and lit by it, and the light its mirror ball gives back. 0 to 1, RGB."""
from dataclasses import dataclass
from pathlib import Path

import cv2
import numpy as np

from brush import Color, blur, grid, lay, lighten

WHITE = (1.0, 0.99, 0.95)
SPOTS = ((1.0, 0.98, 0.92), (1.0, 0.75, 0.88), (0.75, 0.92, 1.0), (1.0, 0.89, 0.59), (0.80, 0.75, 1.0))
# The ball on each cutout: its middle and its radius, in the cutout's pixels.
# The head alone keeps the ball's faint ring, so its place is known there too.
BALLS = {"side": (198, 323, 187), "front-body": (199, 201, 187), "front-head": (199, 320, 187)}
STALKS = (184, 306)  # the rows of the front-head cutout that are stalks only


@dataclass(frozen=True)
class Light:
    """What a picture's light does to the body."""

    sun: tuple[float, float]  # the way to it, right and up
    warm: Color  # its color, along the edges it reaches
    rim: float  # how strong
    floor: Color  # what the lower half is multiplied by
    line: Color  # what the ink outline turns to
    line_share: float  # how far it does


@dataclass(frozen=True)
class Figure:
    color: np.ndarray
    mask: np.ndarray
    ball: tuple[float, float, float]
    foot: float  # the y it stands on
    middle: float  # the x its foot is around


def shortened(head: np.ndarray, share: float) -> np.ndarray:
    """The front-head cutout on stalks this much of their length."""
    top, foot = STALKS
    between = cv2.resize(head[top:foot], (head.shape[1], round((foot - top) * share)), interpolation=cv2.INTER_AREA)
    return np.concatenate([head[:top], between, head[foot:]])


def placed(folder: Path, view: str, shape: tuple[int, int], scale: float, left: float, top: float, lean: float = 0, stalks: float = 1) -> Figure:
    """The cutout of a view on a clear picture: its top left corner there, then
    leaned back round the ball's middle, in degrees, on stalks this long."""
    file = folder / f"{view}.png"
    art = cv2.imread(str(file), cv2.IMREAD_UNCHANGED)
    if art is None or art.shape[2] != 4:
        raise SystemExit(f"{file}: no cutout there, run scripts/boss-redesign/cutout.ts first")
    art = cv2.cvtColor(art, cv2.COLOR_BGRA2RGBA).astype(np.float32) / 255
    art[..., :3] *= art[..., 3:]
    if stalks != 1:
        art = shortened(art, stalks)
    x, y, r = BALLS[view]
    ball = (left + x * scale, top + y * scale, r * scale)
    move = cv2.getRotationMatrix2D((x, y), lean, scale)
    move[:, 2] += (ball[0] - x, ball[1] - y)
    whole = cv2.warpAffine(art, move, shape[::-1], flags=cv2.INTER_CUBIC).clip(0, 1)
    seen = whole[..., 3]
    color = whole[..., :3] / np.maximum(seen, 1e-3)[..., None]
    height, width = art.shape[:2]
    return Figure(
        color.clip(0, 1),
        np.clip((seen - 0.6) / 0.35, 0, 1),  # without the game's faint ring of light
        ball,
        top + (height - 8) * scale,
        left + width * 0.41 * scale if view == "side" else left + width * 0.5 * scale,
    )


def lit(it: Figure, light: Light) -> np.ndarray:
    """Its colors under this light."""
    x, y = grid(it.mask.shape)
    there = it.mask > 0.5
    ink = np.clip((0.36 - it.color.mean(2)) / 0.2, 0, 1)
    around = blur(np.where(there[..., None], it.color, 0), 4) / np.maximum(blur(there, 4), 1e-3)[..., None]
    color = lay(it.color, around * np.array(light.line), ink * light.line_share)
    reach = it.foot - it.ball[1]
    low = np.clip((y - it.ball[1] + 40) / (reach + 40), 0, 1) * 0.26
    color = color * (1 - low[..., None] * (1 - np.array(light.floor)))
    soft = blur(it.mask, 9)
    gx, gy = (cv2.Sobel(soft, cv2.CV_32F, *d, ksize=5) for d in ((1, 0), (0, 1)))
    toward = np.clip((gy * light.sun[1] - gx * light.sun[0]) / (np.hypot(gx, gy) + 1e-4), 0, 1)
    edge = np.clip((1 - soft) * 2.1, 0, 1) * there
    return lighten(color, light.warm, (blur(edge * toward, 1.2) * (1 - ink) * light.rim).clip(0, 1))


def shaded(picture, it: Figure, scale: float, strong: float = 1.0):
    """Its shadow where it stands: wide and soft, then dark under the hem."""
    x, y = grid(it.mask.shape)
    wide = np.hypot((x - it.middle + 30) / (275 * scale), (y - it.foot + 34) / (72 * scale))
    close = np.hypot((x - it.middle) / (232 * scale), (y - it.foot + 24) / (43 * scale))
    picture = picture * (1 - (np.clip(1.12 - wide, 0, 1) ** 0.8 * 0.8 * strong).clip(0, 1)[..., None] * (1 - np.array((0.41, 0.28, 0.47))))
    return picture * (1 - (np.clip(1 - close, 0, 1) ** 0.5 * 0.85 * strong)[..., None] * (1 - np.array((0.24, 0.13, 0.31))))


def mirrored(picture, it: Figure, strong: float = 0.3):
    """Its picture upside down in a polished floor."""
    rows = np.arange(len(picture))
    source = np.round(2 * it.foot - rows).astype(int)
    fits = (source >= 0) & (source < len(picture)) & (rows > it.foot - 46)
    color, mask = np.zeros_like(it.color), np.zeros_like(it.mask)
    color[fits], mask[fits] = (it.color * it.mask[..., None])[source[fits]], it.mask[source[fits]]
    share = blur(mask, 2) * np.clip(1 - (rows - it.foot) / 210, 0, 1)[:, None] * strong
    return picture * (1 - share[..., None]) + blur(color, 3) * share[..., None]


def spotted(picture, ball, count: int, floor: float, seed: int, far: float = 3.6, size: float = 1.0):
    """Squares of light off the mirrors: upright on a wall, flat below `floor`."""
    rng = np.random.default_rng(seed)
    h, w = picture.shape[:2]
    light = np.zeros((h, w, 3), np.float32)
    for i in range(count):
        way, off = rng.uniform(0, 2 * np.pi), rng.uniform(1.12, far)
        x, y = ball[0] + np.cos(way) * off * ball[2], ball[1] + np.sin(way) * off * ball[2] * 0.86
        side = rng.uniform(4.5, 8.5) * (0.7 + off * 0.22) * size
        turn = way + rng.uniform(-0.3, 0.3)
        strong = rng.uniform(0.6, 1.05)
        if not (-20 < x < w + 20 and 10 < y < h):
            continue
        corners = np.array([[-1, -1], [1, -1], [1, 1], [-1, 1]]) * side
        corners = corners @ np.array([[np.cos(turn), np.sin(turn)], [-np.sin(turn), np.cos(turn)]])
        if y > floor:
            corners *= (1.45, 0.36)
        one = np.zeros((h, w), np.float32)
        cv2.fillPoly(one, [np.round((corners + (x, y)) * 16).astype(np.int32)], 1, cv2.LINE_AA, 4)
        box = np.s_[max(0, int(y) - 40) : int(y) + 40, max(0, int(x) - 40) : max(0, int(x) + 40)]
        light[box] += blur(one[box], max(1.2, side * 0.12))[..., None] * np.array(SPOTS[i % len(SPOTS)]) * strong
    return 1 - (1 - picture) * (1 - np.clip(light + 0.5 * blur(light, 7), 0, 0.85))


def beam(picture, start, end, color: Color, strong: float, widths=(17, 24)):
    """A ray from a mirror to where it strikes."""
    x, y = grid(picture.shape[:2])
    a, b = np.array(start, float), np.array(end, float)
    length = np.hypot(*(b - a))
    dx, dy = (b - a) / length
    along = (x - a[0]) * dx + (y - a[1]) * dy
    across = np.abs((y - a[1]) * dx - (x - a[0]) * dy)
    wide = widths[0] + (widths[1] - widths[0]) * np.clip(along / length, 0, 1)
    ends = np.clip(along / 12, 0, 1) * np.clip((length - along) / 6 + 0.2, 0, 1) * (along > 0) * (along < length)
    return lighten(picture, color, np.clip(1 - across / wide, 0, 1) ** 1.3 * ends * strong)


def star(picture, x0: float, y0: float, r: float, strong: float = 0.9, color: Color = WHITE):
    """A four-armed glint."""
    x, y = grid(picture.shape[:2])
    dx, dy = np.abs(x - x0), np.abs(y - y0)
    arm = lambda a, b: np.clip(1 - a / r, 0, 1) ** 2 * np.clip(1 - b / (1.8 + r * 0.07 * np.clip(1 - a / r, 0, 1)), 0, 1)
    picture = lighten(picture, color, ((arm(dx, dy) + arm(dy, dx)) * strong).clip(0, 1))
    return lighten(picture, color, np.clip(1 - np.hypot(dx, dy) / (r * 0.5), 0, 1) ** 2 * strong * 0.6)


# Where the ball glints, clear of the head and stalks in front of it: across
# and down from its middle, in radii, and how large.
GLINTS = {
    "side": ((0.42, -0.62, 0.27), (-0.34, -0.74, 0.18), (0.14, 0.46, 0.16), (-0.66, 0.34, 0.13)),
    "front-body": ((-0.78, -0.16, 0.24), (0.82, 0.12, 0.17), (-0.70, 0.42, 0.13)),
}


def glinting(picture, ball, view: str):
    for x, y, r in GLINTS[view]:
        picture = star(picture, ball[0] + x * ball[2], ball[1] + y * ball[2], r * ball[2])
    return picture
