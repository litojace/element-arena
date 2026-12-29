"""
A champion's bust (sculpt.py) painted as a portrait, in one of three manners:
soft, all light and fur, with no line; inked, flatter and with a line; or as an
anime cel, in two hard-edged tones.
"""
from dataclasses import dataclass
from typing import Callable

import cv2
import numpy as np

from brush import Color, blur, lay
from pelt import Hair, drawn
from sculpt import Part, Seen, View, lit_share, look, openness

KEY = np.array((-0.44, -0.72, 0.54)) / np.linalg.norm((-0.44, -0.72, 0.54))  # the sun, above and to the left
RIM = np.array((0.75, -0.30, -0.59)) / np.linalg.norm((0.75, -0.30, -0.59))  # cool light from behind, right
WARM, SKY, COOL = np.array((1.16, 1.0, 0.82)), np.array((0.98, 0.86, 0.98)), np.array((0.62, 0.70, 1.25))


@dataclass(frozen=True)
class Bust:
    """What a painter needs to know of one champion's bust."""

    parts: list[Part]
    colors: dict[str, Callable]  # a part's own color, at points in its own space
    face: Callable[[np.ndarray, View], np.ndarray]  # its eyes and mouth laid on the picture
    ink: Color
    hair: Callable | None = None  # hair_of (pyranda_bust.py); None: smooth skin
    lamp: tuple[np.ndarray, Color, float] | None = None  # a flame of its own: where in the room, its color, its reach


@dataclass
class Skin:
    """The bust's own color and hair at every pixel."""

    color: np.ndarray
    hair: Hair


def skin_of(bust: Bust, seen: Seen) -> Skin:
    shape = seen.there.shape
    color, way, long, lift = np.zeros((*shape, 3)), np.zeros((*shape, 3)), np.zeros(shape), np.zeros(shape)
    for i, part in enumerate(bust.parts):
        here = seen.there & (seen.part == i)
        if not here.any():
            continue
        at = part.home(seen.at[here])
        color[here] = bust.colors[part.name](at)
        if bust.hair:
            lies, long[here], lift[here] = bust.hair(part.name, at)
            way[here] = lies @ part.turn.T
    return Skin(color, Hair(way, long, lift))


def by_flame(bust: Bust, seen: Seen) -> np.ndarray:
    if not bust.lamp:
        return np.zeros_like(seen.at)
    at, color, reach = bust.lamp
    to = at - seen.at
    far = np.linalg.norm(to, axis=2)
    facing = np.clip((to * seen.normal).sum(2) / np.maximum(far, 1) * 0.7 + 0.3, 0, 1)
    return (facing * np.clip(1 - far / reach, 0, 1) ** 2)[..., None] * np.array(color)


def soft_light(bust: Bust, seen: Seen, color: np.ndarray) -> np.ndarray:
    """A warm key from above, the sky all round, a cool rim from behind."""
    n = seen.normal
    key = np.clip((n @ KEY + 0.30) / 1.30, 0, 1) * (0.25 + 0.75 * lit_share(bust.parts, seen, KEY, 0.22))
    open_ = openness(bust.parts, seen)
    sky = (0.30 + 0.70 * open_) * (0.42 + 0.24 * np.clip(0.5 - 0.5 * n[..., 1], 0, 1))
    rim = np.clip(n @ RIM + 0.35, 0, 1) * np.clip(1 - n[..., 2], 0, 1) ** 2 * open_
    light = key[..., None] * WARM * 0.86 + sky[..., None] * SKY + 0.17 * n[..., 2:] * WARM + rim[..., None] * COOL * 1.1 + by_flame(bust, seen) * 1.5
    lit = color * light
    # Light that has been through the fur is warmer: shade keeps its color.
    lit = lit + color * color * (1 - key[..., None]) * np.array((0.10, 0.04, 0.03))
    return np.where(lit > 0.72, 0.72 + 0.28 * np.tanh((lit - 0.72) / 0.28), lit)


def soft(bust: Bust, view: View, seed: int = 10) -> tuple[np.ndarray, np.ndarray]:
    seen = look(bust.parts, view)
    skin = skin_of(bust, seen)
    lit = soft_light(bust, seen, skin.color)
    color, mask = drawn(lit, seen.there.astype(np.float32), seen, skin.hair, view, 150000, seed)
    return bust.face(color, view), mask


def lines(bust: Bust, seen: Seen, wide: float) -> np.ndarray:
    """Ink where one part ends before another, or before nothing."""
    which = np.where(seen.there, seen.part, -1).astype(np.float32)
    depth = np.where(seen.there, seen.at[..., 2], -400).astype(np.float32)
    side = np.ones((3, 3), np.uint8)
    jump = cv2.dilate(depth, side) - cv2.erode(depth, side)
    edge = ((cv2.dilate(which, side) != cv2.erode(which, side)) | (jump > 40)).astype(np.float32)
    round_ = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (round(wide),) * 2)
    return np.clip((blur(cv2.dilate(edge, round_), 1.6) - 0.35) / 0.3, 0, 1)


def inked(bust: Bust, view: View, seed: int = 10) -> tuple[np.ndarray, np.ndarray]:
    """The same bust drawn: soft modeling, short strokes of fur, an ink line."""
    seen = look(bust.parts, view)
    skin = skin_of(bust, seen)
    n = seen.normal
    key = np.clip((n @ KEY + 0.35) / 1.1, 0, 1) * (0.55 + 0.45 * lit_share(bust.parts, seen, KEY, 0.10))
    light = 0.74 + 0.34 * blur(key.astype(np.float32), 2.5)
    lit = np.clip(skin.color * light[..., None] * (np.array((1.0, 0.94, 0.98)) + 0.06 * key[..., None]) + skin.color * by_flame(bust, seen), 0, 1)
    short = Hair(skin.hair.way, np.minimum(skin.hair.long, 9) * 0.8, skin.hair.lift * 0)
    # Its hairs stay inside the line.
    color, _ = drawn(lit, seen.there.astype(np.float32), seen, short, view, 26000, seed, 1.6)
    color = lay(lit, color, seen.there * 0.6)
    line = lines(bust, seen, 7)
    color = bust.face(lay(color, bust.ink, line), view)
    return color, np.maximum(blur(seen.there, 0.7), line)


def cel(bust: Bust, view: View) -> tuple[np.ndarray, np.ndarray]:
    """The same bust as an anime cel: two flat tones, a hard highlight, a crisp line."""
    seen = look(bust.parts, view)
    color = skin_of(bust, seen).color
    n = seen.normal
    key = np.clip(n @ KEY + 0.30, 0, 1) * lit_share(bust.parts, seen, KEY, 0.03)
    hard = lambda value, at: np.clip((blur(value.astype(np.float32), 1.3) - at) / 0.03 + 0.5, 0, 1)[..., None]
    lit = hard(key, 0.40)
    deep = 1 - hard(openness(bust.parts, seen), 0.52)
    color = color * (lit + (1 - lit) * np.array((0.50, 0.66, 0.88)))
    color = color * (1 - 0.30 * deep)
    half = (KEY + np.array((0, 0, 1))) / np.linalg.norm(KEY + np.array((0, 0, 1)))
    shine = hard(np.clip(n @ half, 0, 1) ** 60, 0.62) * lit
    color = 1 - (1 - color) * (1 - 0.70 * shine)
    # Light from behind, only along the outline.
    rim = cv2.distanceTransform(seen.there.astype(np.uint8), cv2.DIST_L2, 5) < 15
    edge = hard((n @ RIM > 0.28) & rim, 0.5)
    color = 1 - (1 - color) * (1 - 0.55 * edge * np.array((0.55, 0.85, 1.0)))
    line = lines(bust, seen, 7)
    color = bust.face(lay(color.clip(0, 1), bust.ink, line), view)
    return color, np.maximum(blur(seen.there, 0.7), line)
