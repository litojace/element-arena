"""Fur drawn hair by hair on a solid form (sculpt.py), so tufts break its outline."""
from dataclasses import dataclass

import cv2
import numpy as np

from brush import SIZE
from sculpt import Seen, View

FINE = 2  # drawn this many times larger


@dataclass(frozen=True)
class Hair:
    """What grows at each point seen: arrays the shape of the picture."""

    way: np.ndarray  # where it lies, in the room
    long: np.ndarray  # its length
    lift: np.ndarray  # how far it stands off the skin, 0 to 1
    droop: float = 0.25


def drawn(picture: np.ndarray, mask: np.ndarray, seen: Seen, hair: Hair, view: View, count: int, seed: int, wide: float = 2.2) -> tuple[np.ndarray, np.ndarray]:
    """The picture and its mask with that many hairs, far ones first; each has
    the color of the picture where it grows, darker at its root."""
    rng = np.random.default_rng(seed)
    ys, xs = np.nonzero(seen.there & (hair.long > 0.5))
    pick = rng.integers(0, len(ys), count)
    ys, xs = ys[pick], xs[pick]
    order = np.argsort(seen.at[ys, xs, 2])
    ys, xs = ys[order], xs[order]
    n, way = seen.normal[ys, xs], hair.way[ys, xs] + rng.normal(0, 0.16, (count, 3))
    way = way - (way * n).sum(1, keepdims=True) * n
    way /= np.maximum(np.linalg.norm(way, axis=1, keepdims=True), 1e-3)
    # Locks: hairs close together lean the same way.
    lean = locks(rng)[ys, xs][:, None]
    side = np.cross(n, way)
    lift = hair.lift[ys, xs][:, None]
    way = way * (1 - 0.45 * lift) + n * lift + side * lean * 0.45
    long = (hair.long[ys, xs] * rng.uniform(0.6, 1.2, count))[:, None]
    root = seen.at[ys, xs]
    fall = np.array((0, hair.droop, 0))
    points = [root + way * long * t + fall * long * t * t for t in (0, 0.4, 0.75, 1.0)]
    points = np.round(np.stack([view.seen(p) for p in points], 1) * FINE * 16).astype(np.int32)
    big = np.dstack([picture * mask[..., None], mask]).astype(np.float32)
    big = cv2.resize(big, None, fx=FINE, fy=FINE, interpolation=cv2.INTER_LINEAR)
    tone = picture[ys, xs] * (1 + 0.06 * rng.normal(size=(count, 1)) + 0.05 * lean)
    shares = ((0.90, wide), (1.0, wide * 0.8), (1.06, wide * 0.45))
    for i in range(count):
        for k, (light, w) in enumerate(shares):
            c = np.clip(tone[i] * light, 0, 1)
            cv2.line(big, points[i, k].tolist(), points[i, k + 1].tolist(), (*c.tolist(), 1.0), max(1, round(w * FINE / 2)), cv2.LINE_8, 4)
    small = cv2.resize(big, (SIZE, SIZE), interpolation=cv2.INTER_AREA)
    over = small[..., 3]
    return small[..., :3] / np.maximum(over, 1e-3)[..., None], over


def locks(rng: np.random.Generator) -> np.ndarray:
    noise = cv2.GaussianBlur(rng.normal(size=(SIZE, SIZE)).astype(np.float32), (0, 0), 9)
    return np.clip(noise / noise.std(), -1.6, 1.6)
