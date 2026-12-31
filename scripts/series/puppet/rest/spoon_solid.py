"""The film's wooden spoon as one carved solid, slice by slice (spoon_form.py):
its grip at 0, x along it to its bowl, y across, z up with its hollow side up."""

import sys
from pathlib import Path

import bpy  # noqa: F401 (it brings mathutils)
import numpy as np

sys.path.insert(0, str(Path(__file__).parents[1]))
from shapes import Part

WOOD, DARK = (0.83, 0.61, 0.37), (0.66, 0.42, 0.22)
#: Points round the outside under one slice, and in the hollow: odd, so that one
#: is right in the middle.
ROUND, INSIDE = 41, 21


def _outside(rows, k: int) -> np.ndarray:
    """Round it from one lip of the hollow under it to the other: half an oval
    over its middle line and half of one under it."""
    wide = rows["wide"][k]
    lip = np.arcsin(rows["hollow"][k] / wide) if wide else 0
    turn = np.linspace(lip, 2 * np.pi - lip, ROUND)
    up = np.cos(turn)
    high = np.where(up > 0, rows["over"][k], rows["under"][k])
    return np.stack([np.full(ROUND, rows["at"][k]), wide * np.sin(turn), high * up], 1)


def _cut(rows, k: int) -> np.ndarray:
    """What its hollow is cut to there, from lip to lip."""
    turn = np.linspace(-np.pi / 2, np.pi / 2, INSIDE)
    across = rows["hollow"][k] * np.sin(turn)
    down = rows["lip"][k] - rows["deep"][k] * np.cos(turn)
    return np.stack([np.full(INSIDE, rows["at"][k]), across, down], 1)


def _sheet(name: str, color, slices: list[np.ndarray]) -> Part:
    n = len(slices[0])
    faces = [
        (i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j)
        for i in range(len(slices) - 1)
        for j in range(n - 1)
    ]
    return Part(name, "thing", color, np.concatenate(slices), faces)


def solid(rows) -> list[Part]:
    """All that is seen of it: its outside, open where the hollow is, and that."""
    slices = range(len(rows["at"]))
    return [
        _sheet("body", WOOD, [_outside(rows, k) for k in slices]),
        _sheet("hollow", DARK, [_cut(rows, k) for k in slices if rows["hollow"][k] > 0]),
    ]


def weighed(rows) -> tuple[float, np.ndarray]:
    """How much wood, in cubic cm, and the middle of its weight: each slice's two
    half ovals, less what is cut out of it."""
    at, wide, under, over, half, lip, deep = (
        rows[k] for k in ("at", "wide", "under", "over", "hollow", "lip", "deep")
    )
    low, high = np.pi / 2 * wide * under, np.pi / 2 * wide * over
    # (Over the lip, level across: a thin piece of the upper oval.)
    cut, cap = np.pi / 2 * half * deep, 4 / 3 * half * np.maximum(over - lip, 0)
    middle = 4 / (3 * np.pi)
    area = low + high - cut - cap
    lever = high * over * middle - low * under * middle
    lever -= cut * (lip - deep * middle) + cap * (lip + over) / 2
    much = np.trapezoid(area, at)
    along, up = np.trapezoid(area * at, at) / much, np.trapezoid(lever, at) / much
    return float(much), np.array((along, 0, up))
