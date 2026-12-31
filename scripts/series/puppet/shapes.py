"""Plain closed shapes, as points and faces, already where they are in the world.

x goes to the viewer's right, y away from the camera, z up.
"""

from dataclasses import dataclass, field

import numpy as np
from mathutils import Matrix, Vector

AROUND, ALONG = 28, 14


@dataclass
class Part:
    """One piece of a figure or a thing: `whose` it is, and its flat color."""

    name: str
    whose: str
    color: tuple
    points: np.ndarray
    faces: list = field(repr=False)
    #: Whether whose it is must be said to tell it from another's.
    shared: bool = False
    #: Cloth that gives way: it is seen, but never refused.
    soft: bool = False

    @property
    def called(self) -> str:
        """Its name in poses and reports."""
        return self.id if self.shared and self.whose != "thing" else self.name

    @property
    def id(self) -> str:
        return f"{self.whose}.{self.name}"


def lofted(rings) -> tuple[np.ndarray, list]:
    """Rings of AROUND points from one end to the other, closed at both."""
    points = np.concatenate(rings)
    faces = [
        (k * AROUND + i, k * AROUND + j, (k + 1) * AROUND + j, (k + 1) * AROUND + i)
        for k in range(len(rings) - 1)
        for i in range(AROUND)
        for j in [(i + 1) % AROUND]
    ]
    last = (len(rings) - 1) * AROUND
    faces.append(tuple(reversed(range(AROUND))))
    faces.append(tuple(range(last, last + AROUND)))
    return points, faces


def _ring(middle, across, up, wide):
    turn = np.linspace(0, 2 * np.pi, AROUND, endpoint=False)
    return np.asarray(middle) + wide * (np.outer(np.cos(turn), across) + np.outer(np.sin(turn), up))


def ellipsoid(middle: Vector, half, turned: Matrix):
    """`half` as wide, deep and high; `turned` about its middle."""
    rings = []
    for k in np.linspace(-np.pi / 2 + 0.05, np.pi / 2 - 0.05, ALONG):
        rings.append(_ring((0, 0, np.sin(k)), (1, 0, 0), (0, 1, 0), np.cos(k)) * half)
    points, faces = lofted(rings)
    return points @ np.array(turned).T + np.array(middle), faces


def tube(line: list[Vector], wide):
    """Round, along `line`, with round ends; `wide` is half its thickness, all
    along it or at each of its points."""
    line = [Vector(p) for p in line]
    wide = np.broadcast_to(wide, len(line))
    first = (line[1] - line[0]).normalized()
    last = (line[-1] - line[-2]).normalized()
    side = first.orthogonal().normalized()
    rings = []
    caps = np.linspace(0.12, np.pi / 2, 5)
    for k in caps:
        rings.append((line[0] - first * wide[0] * np.cos(k), first, wide[0] * np.sin(k)))
    for i in range(1, len(line) - 1):
        along = (line[i + 1] - line[i - 1]).normalized()
        rings.append((line[i], along, wide[i]))
    for k in reversed(caps):
        rings.append((line[-1] + last * wide[-1] * np.cos(k), last, wide[-1] * np.sin(k)))
    made = []
    for middle, along, half in rings:
        side = (side - along * side.dot(along)).normalized()
        made.append(_ring(middle, side, along.cross(side), half))
    return lofted(made)


def eased(line: list[Vector], between: int = 5) -> list[Vector]:
    """A round line through those points."""
    points = [line[0]] + line + [line[-1]]
    out = []
    for a, b, c, d in zip(points, points[1:], points[2:], points[3:]):
        for k in np.linspace(0, 1, between, endpoint=False):
            k = float(k)
            out.append(
                (
                    b * 2
                    + (c - a) * k
                    + (a * 2 - b * 5 + c * 4 - d) * k**2
                    + (b * 3 - a - c * 3 + d) * k**3
                )
                * 0.5
            )
    return out + [line[-1]]


def block(low, high):
    """A box between two corners."""
    (x, y, z), (a, b, c) = low, high
    points = np.array(
        [(i, j, k) for k in (z, c) for i, j in ((x, y), (a, y), (a, b), (x, b))],
        dtype=float,
    )
    faces = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4)]
    return points, faces + [(1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]


def drum(middle, wide, low, high):
    """A standing round thing with flat ends."""
    x, y = middle
    return lofted([_ring((x, y, z), (1, 0, 0), (0, 1, 0), wide) for z in (low, high)])
