"""What the avatar mends draw with (mends.py): one part of a painting changed.

A mend is painted at SCALE times the picture's size and only its own area is
laid over the painting, so the rest keeps its pixels. Points are pixels of the
256 px picture; colors are 0 to 1.
"""
import cv2
import numpy as np

from brush import Color, blur, filled, grid, lay

SIDE = 256
SCALE = 4
BIG = (SIDE * SCALE, SIDE * SCALE)


def curve(points, steps: int = 24) -> np.ndarray:
    """A smooth line through the points (Catmull-Rom)."""
    p = np.array(points, float)
    p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    t = np.linspace(0, 1, steps, endpoint=False)[:, None]
    parts = [
        0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3)
        for a, b, c, d in zip(p, p[1:], p[2:], p[3:])
    ]
    return np.vstack([*parts, p[-2]])


def rgb(*color: int) -> np.ndarray:
    """A color picked in 0 to 255."""
    return np.array(color) / 255


def places() -> tuple[np.ndarray, np.ndarray]:
    """Every pixel's x and y, in the picture's own pixels."""
    x, y = grid(BIG)
    return x / SCALE, y / SCALE


def ramp(value: np.ndarray, start: float, end: float) -> np.ndarray:
    t = np.clip((value - start) / (end - start), 0, 1)
    return t * t * (3 - 2 * t)


def toned(value: np.ndarray, stops) -> np.ndarray:
    """A color for each value, between the stops (value, color)."""
    at = [s[0] for s in stops]
    return np.stack([np.interp(value, at, [s[1][c] / 255 for s in stops]) for c in range(3)], -1)


def shape(*lines, soft: float = 0.35) -> np.ndarray:
    """The area inside the lines, joined end to end."""
    outline = np.vstack([np.array(line, float) for line in lines])
    return blur(filled(BIG, (outline + 0.5) * SCALE), soft * SCALE)


def ribbon(line: np.ndarray, widths, soft: float = 0.3) -> np.ndarray:
    """A line as wide as `widths` say from its start to its end."""
    along = np.gradient(line, axis=0)
    across = np.stack([-along[:, 1], along[:, 0]], 1)
    across /= np.maximum(np.linalg.norm(across, axis=1, keepdims=True), 1e-6)
    half = np.interp(np.linspace(0, 1, len(line)), np.linspace(0, 1, len(widths)), widths)[:, None] / 2
    return shape(line + across * half, (line - across * half)[::-1], soft=soft)


def fur(picture: np.ndarray, where: np.ndarray, flow, seed: int, count: int, *, length=(4, 9), light: Color, dark: Color, strength: float = 0.35) -> np.ndarray:
    """Short tapered hairs inside `where`, lying the way flow(x, y) points."""
    rng = np.random.default_rng(seed)
    ys, xs = np.nonzero(where > 0.6)
    lit, deep = np.zeros(BIG, np.float32), np.zeros(BIG, np.float32)
    for i in rng.integers(0, len(xs), count):
        x, y = xs[i] / SCALE, ys[i] / SCALE
        way = np.array(flow(x, y), float) + rng.normal(0, 0.18, 2)
        way *= rng.uniform(*length) / np.linalg.norm(way)
        bend = np.array([-way[1], way[0]]) * rng.uniform(-0.18, 0.18)
        a = np.array([x, y])
        hair = np.array([a, a + way / 2 + bend, a + way])
        wide = np.array([-way[1], way[0]]) / np.linalg.norm(way) * rng.uniform(0.3, 0.7)
        tuft = np.array([hair[0] - wide, hair[1] - wide * 0.7, hair[2], hair[1] + wide * 0.7, hair[0] + wide])
        cv2.fillPoly(lit if rng.random() < 0.5 else deep, [np.round(tuft * SCALE * 16).astype(np.int32)], float(rng.uniform(0.4, 1)), cv2.LINE_AA, 4)
    picture = lay(picture, dark, blur(deep, 1.4) * where * strength)
    return lay(picture, light, blur(lit, 1.4) * where * strength)


def without(picture: np.ndarray, spot: np.ndarray, reach: int = 4) -> np.ndarray:
    """What is round a spot drawn on through it: for a small thing taken off a plain ground."""
    small = (reduced(picture) * 255).astype(np.uint8)
    ground = cv2.inpaint(small, (reduced(spot) > 0.02).astype(np.uint8), reach, cv2.INPAINT_TELEA)
    return lay(picture, enlarged(ground / 255), blur(spot, 0.5 * SCALE))


def ground(picture: np.ndarray, seen: np.ndarray, spread: float) -> np.ndarray:
    """The soft backdrop alone: what is seen of it, spread behind what covers it."""

    def spread_by(far: float) -> tuple[np.ndarray, np.ndarray]:
        weight = blur(seen, far * SCALE)
        light = np.stack([blur(picture[..., c] * seen, far * SCALE) for c in range(3)], 2)
        return light / np.maximum(weight, 1e-4)[..., None], weight

    # Where little of it is seen nearby, the wider view decides.
    near, sure = spread_by(spread)
    wide, _ = spread_by(spread * 4)
    return lay(wide, near, ramp(sure, 0.04, 0.3))


def difference(before: np.ndarray, after: np.ndarray) -> np.ndarray:
    """Where a mend painted at all, to leave every other pixel as it was."""
    return blur(np.clip(np.abs(after - before).max(2) * 40, 0, 1), 0.4 * SCALE)


def enlarged(painting: np.ndarray) -> np.ndarray:
    return cv2.resize(painting.astype(np.float32), BIG, interpolation=cv2.INTER_CUBIC).clip(0, 1)


def reduced(big: np.ndarray) -> np.ndarray:
    return cv2.resize(big.astype(np.float32), (SIDE, SIDE), interpolation=cv2.INTER_AREA)


def mended(painting: np.ndarray, picture: np.ndarray, where: np.ndarray) -> np.ndarray:
    """The painting with the mend's area laid over it."""
    return lay(painting, reduced(picture), reduced(where).clip(0, 1))
