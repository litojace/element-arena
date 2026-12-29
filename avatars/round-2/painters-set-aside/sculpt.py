"""
Solid forms for the avatars that turn their heads (pyranda_bust.py): balls and
limbs melted together, looked at from the front and lit as things in a room are.
Lengths are the cutouts' pixels; x goes right, y down, z toward the viewer.
"""
from dataclasses import dataclass
from typing import Callable

import numpy as np

from brush import SIZE, grid

Field = Callable[[np.ndarray], np.ndarray]  # points (n, 3) to how far each is outside the form
Point = tuple[float, float, float]


def ball(at: Point, r: Point, turn: np.ndarray | None = None) -> Field:
    """An egg: its middle, its half width, height and depth, its own turn."""

    def field(p: np.ndarray) -> np.ndarray:
        q = p - np.array(at, np.float32)
        if turn is not None:
            q = q @ turn.astype(np.float32)
        near = np.linalg.norm(q / np.array(r, np.float32), axis=1)
        steep = np.linalg.norm(q / np.square(np.array(r, np.float32)), axis=1)
        # Inside, never more than is left on its thinnest side.
        return np.where(near < 1, (near - 1) * min(r), near * (near - 1) / np.maximum(steep, 1e-6))

    return field


def limb(points: list[Point], radii: list[float]) -> Field:
    """A tube through these points, as thick as said at each."""

    def field(p: np.ndarray) -> np.ndarray:
        out = np.full(len(p), 1e6, np.float32)
        for a, b, ra, rb in zip(points, points[1:], radii, radii[1:]):
            t, away = along(p, a, b)
            out = np.minimum(out, away - (ra + (rb - ra) * t))
        return out

    return field


def along(p: np.ndarray, a: Point, b: Point) -> tuple[np.ndarray, np.ndarray]:
    """How far down the line from a to b each point is (0 to 1), and how far off it."""
    a, way = np.array(a, np.float32), np.array(b, np.float32) - np.array(a, np.float32)
    t = np.clip((p - a) @ way / (way @ way), 0, 1)
    return t, np.linalg.norm(p - a - t[:, None] * way, axis=1)


def melted(fields: list[Field], soft: float) -> Field:
    """One form of several, their joins filled as if they were clay."""

    def field(p: np.ndarray) -> np.ndarray:
        out = fields[0](p)
        for one in fields[1:]:
            d = one(p)
            h = np.clip(0.5 + 0.5 * (out - d) / soft, 0, 1)
            out = out * (1 - h) + d * h - soft * h * (1 - h)
        return out

    return field


def hollowed(form: Field, by: Field, soft: float) -> Field:
    """A form with a hollow pressed into it."""

    def field(p: np.ndarray) -> np.ndarray:
        d, out = -by(p), form(p)
        h = np.clip(0.5 - 0.5 * (out - d) / soft, 0, 1)
        return out * (1 - h) + d * h + soft * h * (1 - h)

    return field


def turning(yaw: float, up: float, roll: float) -> np.ndarray:
    """A turn to the viewer's left, then up, then over to the viewer's right, in degrees."""
    a, b, c = np.radians((-yaw, up, roll))
    left = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
    lift = np.array([[1, 0, 0], [0, np.cos(b), -np.sin(b)], [0, np.sin(b), np.cos(b)]])
    over = np.array([[np.cos(c), -np.sin(c), 0], [np.sin(c), np.cos(c), 0], [0, 0, 1]])
    return over @ lift @ left


@dataclass(frozen=True)
class Part:
    """One form of the bust, in the space of what it belongs to."""

    name: str
    form: Field
    turn: np.ndarray  # from its own space to the room's
    pivot: Point  # what stays in place as it turns

    def home(self, p: np.ndarray) -> np.ndarray:
        """Points of the room in the part's own space."""
        return (p - np.array(self.pivot, np.float32)) @ self.turn.astype(np.float32) + np.array(self.pivot, np.float32)

    def out(self, p: np.ndarray) -> np.ndarray:
        """And back."""
        return (p - np.array(self.pivot, np.float32)) @ self.turn.T.astype(np.float32) + np.array(self.pivot, np.float32)

    def away(self, p: np.ndarray) -> np.ndarray:
        return self.form(self.home(p))


@dataclass(frozen=True)
class View:
    """The picture: its pixels per length, and where the room's origin is in it."""

    scale: float
    x: float
    y: float

    def seen(self, p: np.ndarray) -> np.ndarray:
        return np.stack([p[..., 0] * self.scale + self.x, p[..., 1] * self.scale + self.y], -1)


@dataclass
class Seen:
    """What each pixel of the picture sees."""

    there: np.ndarray  # whether anything
    part: np.ndarray  # which part, by its place in the list
    at: np.ndarray  # the point in the room
    normal: np.ndarray


def nearest(parts: list[Part], p: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    all_ = np.stack([part.away(p) for part in parts])
    return all_.min(0), all_.argmin(0)


def normals(parts: list[Part], p: np.ndarray, step: float = 0.7) -> np.ndarray:
    n = np.stack([nearest(parts, p + step * e)[0] - nearest(parts, p - step * e)[0] for e in np.eye(3, dtype=np.float32)], 1)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-6)


def look(parts: list[Part], view: View, front: float = 330, back: float = -260) -> Seen:
    """March from every pixel into the room until something is there."""
    x, y = grid((SIZE, SIZE))
    p = np.stack([(x.ravel() - view.x) / view.scale, (y.ravel() - view.y) / view.scale, np.full(SIZE * SIZE, front)], 1).astype(np.float32)
    left, hit = np.arange(len(p)), np.zeros(len(p), bool)
    for _ in range(90):
        d, _part = nearest(parts, p[left])
        p[left, 2] -= np.maximum(d, 0.15) * 0.85
        done = d < 0.3
        hit[left[done]] = True
        left = left[~done & (p[left, 2] > back)]
        if not len(left):
            break
    which = np.zeros(len(p), int)
    normal = np.zeros_like(p)
    which[hit] = nearest(parts, p[hit])[1]
    normal[hit] = normals(parts, p[hit])
    shape = (SIZE, SIZE)
    return Seen(hit.reshape(shape), which.reshape(shape), p.reshape(*shape, 3), normal.reshape(*shape, 3))


def lit_share(parts: list[Part], seen: Seen, way: np.ndarray, spread: float) -> np.ndarray:
    """How much of a light from that way reaches each point: soft-edged shadows."""
    share = np.zeros(seen.there.shape, np.float32)
    p = seen.at[seen.there] + seen.normal[seen.there] * 3
    light, far = np.ones(len(p), np.float32), np.full(len(p), 4, np.float32)
    for _ in range(26):
        d, _part = nearest(parts, p + far[:, None] * way.astype(np.float32))
        light = np.minimum(light, np.clip(0.5 + 0.5 * d / (far * spread), 0, 1))
        far += np.clip(d, 5, 26)
    share[seen.there] = light * light * (3 - 2 * light)
    return share


def openness(parts: list[Part], seen: Seen) -> np.ndarray:
    """How little is close by: folds and joins get less light from all round."""
    share = np.zeros(seen.there.shape, np.float32)
    p, n = seen.at[seen.there], seen.normal[seen.there]
    shut = np.zeros(len(p), np.float32)
    for k, far in enumerate((6, 14, 28, 50)):
        shut += np.clip(far - nearest(parts, p + n * far)[0], 0, None) / far * 0.62 ** (k + 1)
    share[seen.there] = np.clip(1 - 0.75 * shut, 0, 1)
    return share
