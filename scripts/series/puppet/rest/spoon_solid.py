"""The film's wooden spoon as a solid, from its drawn outline (spoon.json): its
grip at 0, x along it to its bowl, y across, z up with its hollow side up."""

import re
import sys
from pathlib import Path

import bpy  # noqa: F401 (it brings mathutils)
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).parents[1]))
from shapes import AROUND, Part, ellipsoid, lofted, tube

WOOD, LIGHT, DARK = (0.79, 0.55, 0.32), (0.86, 0.64, 0.41), (0.66, 0.42, 0.22)
#: Slices along the bowl, and points of the round under one slice.
SLICES, UNDER = 60, AROUND // 2 + 1


def half_widths(path: str) -> np.ndarray:
    """Of one side of a drawn outline, tip to neck: along, and how wide there."""
    start, *curves = re.findall(r"[MC][^MC]*", path)
    at = np.array(re.findall(r"-?[\d.]+", start), float)
    spots = [at[None]]
    for curve in curves:
        a, b, c = np.array(re.findall(r"-?[\d.]+", curve), float).reshape(3, 2)
        t = np.linspace(0, 1, 80)[1:, None]
        spots.append(
            (1 - t) ** 3 * at + 3 * t * (1 - t) ** 2 * a + 3 * t**2 * (1 - t) * b + t**3 * c
        )
        at = c
    wide, down = np.concatenate(spots).T
    return np.stack([-down, wide], 1)[::-1]


def _under(along: float, wide: float, deep: float) -> np.ndarray:
    """The half round under one slice, from its one rim to its other."""
    turn = np.linspace(-np.pi / 2, np.pi / 2, UNDER)
    return np.stack([np.full(UNDER, along), wide * np.sin(turn), -deep * np.cos(turn)], 1)


def bowl(spoon: dict, deep: float) -> list[Part]:
    """As deep in each slice as that is wide, `deep` where it is widest."""
    outer, inner = half_widths(spoon["bowl"]), half_widths(spoon["hollow"])
    widest, hollow = outer[:, 1].max(), inner[:, 1].max()
    rings, inside = [], []
    # (Closer together at both ends, where it rounds off.)
    ends = outer[0, 0] + 0.02, outer[-1, 0] - 0.02
    for k in (1 - np.cos(np.linspace(0, np.pi, SLICES))) / 2:
        at = ends[0] + (ends[1] - ends[0]) * k
        wide = np.interp(at, *outer.T)
        within = np.interp(at, *inner.T, left=0, right=0)
        out = _under(at, wide, deep * wide / widest)
        into = _under(at, within, (deep - spoon["wall"]) * within / hollow)
        rings.append(np.concatenate([out, into[-2:0:-1]]))
        if within:
            inside.append(into + (0, 0, 0.05))
    points, faces = lofted(rings)
    sheet = [
        (i * UNDER + j, i * UNDER + j + 1, (i + 1) * UNDER + j + 1, (i + 1) * UNDER + j)
        for i in range(len(inside) - 1)
        for j in range(UNDER - 1)
    ]
    return [
        Part("bowl", "thing", LIGHT, points, faces),
        Part("hollow", "thing", DARK, np.concatenate(inside), sheet),
    ]


def solid(spoon: dict, deep: float) -> list[Part]:
    handle, knob = spoon["handle"], spoon["knob"]
    line = [Vector((it["at"], 0, it["up"])) for it in handle]
    end = np.array((knob["long"], knob["half"], knob["half"]))
    return [
        Part("handle", "thing", WOOD, *tube(line, [it["half"] for it in handle])),
        Part("knob", "thing", WOOD, *_smooth_knob(knob["middle"], end)),
        *bowl(spoon, deep),
    ]


def _smooth_knob(middle: float, half: np.ndarray):
    # (A point of its round is right under it: there it touches.)
    turned = Matrix(((0, 0, 1), (0, 1, 0), (-1, 0, 0)))
    return ellipsoid(Vector((middle, 0, 0)), half[[2, 1, 0]], turned)


def weighed(parts: list[Part]) -> tuple[float, np.ndarray]:
    """How much wood, in cubic cm, and the middle of its weight: the closed parts,
    each cut into wedges from 0."""
    much, middle = 0.0, np.zeros(3)
    for part in parts:
        if part.name == "hollow":
            continue
        corners = [(f[0], f[k], f[k + 1]) for f in part.faces for k in range(1, len(f) - 1)]
        a, b, c = np.moveaxis(part.points[np.array(corners)], 1, 0)
        wedge = np.einsum("ij,ij->i", a, np.cross(b, c)) / 6
        # (Whichever way round its faces go.)
        way = np.sign(wedge.sum())
        much += way * wedge.sum()
        middle += way * (wedge[:, None] * (a + b + c) / 4).sum(0)
    return much, middle / much
