"""Solids and what lies on them. x to the viewer's right as the figure faces us,
y away from us (behind it), z up; art units, from between its feet.
Each solid is its points and its faces."""

from math import cos, radians, sin

import numpy as np
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt

AROUND = 96
#: How fine what is laid on a round is cut, in art units.
FINE = 2.0
#: Nothing is laid nearer than this to the edge as seen from the front.
RIM = 0.995


class Round:
    """As wide at each height as its outline from the front, and oval from above."""

    def __init__(self, half_outline, ahead: float, behind: float, middle=0.0, rows: int = 72):
        """`half_outline`: x, z of its right half; `middle`: how far behind the
        figure's own middle its middle is."""
        self.y = middle
        order = np.argsort(half_outline[:, 1])
        heights, wide = half_outline[order, 1], np.abs(half_outline[order, 0])
        # (Close together at both ends, where it rounds off.)
        turn = np.linspace(-np.pi / 2, np.pi / 2, rows)
        half = (heights[-1] - heights[0]) / 2
        self.z = heights[0] + half * (1 + np.sin(turn))
        self.x = np.interp(self.z, heights, wide)
        widest = self.x.max()
        self.ahead, self.behind = ahead / widest, behind / widest

    def wide(self, z):
        return np.interp(z, self.z, self.x)

    def at(self, turn: float, z: float) -> np.ndarray:
        """`turn` degrees round it from its front toward the viewer's right."""
        wide, a = self.wide(z), radians(turn)
        deep = self.ahead if cos(a) > 0 else self.behind
        return np.array([wide * sin(a), self.y - wide * deep * cos(a), z])

    def turn_at(self, x: float, z: float, back: bool = False) -> float:
        """How far round it is what is seen at `x`, `z` from the front or the back."""
        turn = np.degrees(np.arcsin(np.clip(x / max(self.wide(z), 1e-6), -RIM, RIM)))
        return 180 - turn if back else turn

    def out(self, turn: float, z: float) -> np.ndarray:
        """The way straight out of it there."""
        round_it = self.at(turn + 0.5, z) - self.at(turn - 0.5, z)
        off = 0.002 * np.ptp(self.z)
        up = self.at(turn, z + off) - self.at(turn, z - off)
        out = np.cross(round_it, up)
        return out / np.linalg.norm(out)

    def on(self, x: float, z: float, proud: float = 0.0, back: bool = False) -> np.ndarray:
        """The place on it that is seen at `x`, `z`, so far out of it."""
        turn = self.turn_at(x, z, back)
        return self.at(turn, z) + proud * self.out(turn, z)

    def solid(self):
        rings = [[self.at(t, z) for t in np.arange(AROUND) * 360 / AROUND] for z in self.z]
        return np.concatenate(rings), joined(len(rings), AROUND, closed=True)

    def patch(self, outline: np.ndarray, proud: float = 0.5, back: bool = False):
        """What that outline (x, z, as seen from the front) covers of it."""
        low, high = self.z[0] + 0.0005 * np.ptp(self.z), self.z[-1] - 0.0005 * np.ptp(self.z)
        flat = _cut_fine(outline)
        spots = [self.on(x, np.clip(z, low, high), proud, back) for x, z in flat[0]]
        # (An outline may go on past the round's edge: nothing lies there.)
        level = [low <= z <= high for _, z in flat[0]]
        there = [abs(x) < self.wide(z) for x, z in flat[0]]
        return np.array(spots), [
            face for face in flat[1] if any(level[p] for p in face) and any(there[p] for p in face)
        ]

    def band(self, top, bottom, proud: float = 1.2):
        """Round it, between two heights that go by how far round it is."""
        rings = []
        for k in np.linspace(0, 1, 7):
            ring = []
            for t in np.arange(AROUND) * 360 / AROUND:
                z = (1 - k) * bottom(t) + k * top(t)
                ring.append(self.at(t, z) + proud * self.out(t, z))
            rings.append(ring)
        return np.concatenate(rings), joined(len(rings), AROUND)


def joined(rows: int, around: int, closed: bool = False) -> list:
    faces = [
        (r * around + i, r * around + j, (r + 1) * around + j, (r + 1) * around + i)
        for r in range(rows - 1)
        for i in range(around)
        for j in [(i + 1) % around]
    ]
    if closed:
        last = (rows - 1) * around
        faces += [tuple(reversed(range(around))), tuple(range(last, last + around))]
    return faces


def _cut_fine(outline: np.ndarray):
    """The outline's inside in small triangles, so that it can lie on a round."""
    ends = np.roll(outline, -1, axis=0)
    line = np.concatenate(
        [
            a + (b - a) * np.linspace(0, 1, max(1, int(np.hypot(*(b - a)) / FINE)), False)[:, None]
            for a, b in zip(outline, ends, strict=True)
        ]
    )
    low, high = line.min(0), line.max(0)
    grid = np.stack(
        np.meshgrid(*(np.arange(a, b, FINE) + FINE / 2 for a, b in zip(low, high, strict=True))), -1
    ).reshape(-1, 2)
    x, y = line.T
    twice = np.sum(x * np.roll(y, -1) - np.roll(x, -1) * y)
    ring = list(range(len(line)))
    ring = ring if twice > 0 else ring[::-1]
    spots = [Vector(p) for p in np.concatenate([line, grid])]
    # (1: the triangles inside the outline, no others.)
    made = delaunay_2d_cdt(spots, [], [ring], 1, 1e-4, False)
    return np.array([tuple(p) for p in made[0]]), [tuple(f) for f in made[2]]


def coin(middle, out, half: float, thick: float, sides: int = 48):
    """A flat round thing that looks `out`."""
    out = np.asarray(out) / np.linalg.norm(out)
    across = np.cross(out, (0, 0, 1))
    across /= np.linalg.norm(across)
    up = np.cross(across, out)
    turn = np.arange(sides) * 2 * np.pi / sides
    ring = half * (np.outer(np.cos(turn), across) + np.outer(np.sin(turn), up))
    rings = [middle + ring + side * thick / 2 * out for side in (-1, 1)]
    return np.concatenate(rings), joined(2, sides, closed=True)


def sheet_of(outline: np.ndarray, place, thick: float):
    """A flat thing with that outline, a little thick: `place` puts each of its
    points, and how far that is out of the flat, in the room."""
    line = np.asarray(outline)
    count = len(line)
    points = [place(p, off) for off in (-thick / 2, thick / 2) for p in line]
    return np.array(points), joined(2, count, closed=True)
