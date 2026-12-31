"""A solid as the picture shows it, turned about its upright: level, from far
off, as every figure of the films is drawn; and what hides what there."""

import copy
from collections import Counter
from math import cos, radians, sin
from pathlib import Path

import film_view
import numpy as np
from mathutils import Vector

#: The picture: so many art units across and up, from so far under the feet,
#: and pixels to one of them.
WIDE, UNDER, FINE = 240, 20, 5
SIZE = (WIDE * FINE, WIDE * FINE)
#: What hides less than this share of a part is not told.
LITTLE = 0.02


def turned(points: np.ndarray, angle: float) -> np.ndarray:
    """0 looks to the picture's left, 90 at us, 180 to its right."""
    a = radians(90 - angle)
    x, y, z = np.asarray(points, float).T
    return np.stack([x * cos(a) + y * sin(a), -x * sin(a) + y * cos(a), z], -1)


def turned_parts(parts, angle: float) -> list:
    out = []
    for part in parts:
        it = copy.copy(part)
        it.points = turned(part.points, angle)
        out.append(it)
    return out


class Seen:
    """`which`: for every pixel the number of the part it shows, 0 for none."""

    def __init__(self, parts, scratch: Path, lies_on: dict[str, str] | None = None):
        """`lies_on`: the parts that lie on another, and on which."""
        # (film_view.leave_out finds a part by what comes after the last dot.)
        dotted = [part.name for part in parts if "." in part.name]
        if dotted:
            raise ValueError(f"seen: a part's name may have no dot in it: {', '.join(dotted)}")
        self.names, self.scratch = [part.name for part in parts], scratch
        self.lies_on = lies_on or {}
        film_view.open_scene(parts)
        middle = Vector((0, 0, WIDE / 2 - UNDER))
        self.camera = film_view.flat_camera(middle, WIDE, "front")
        self.which = _without_specks(film_view.which_parts(self.camera, SIZE, scratch))

    def _with_what_lies_on(self, name: str) -> set[str]:
        """That part, and all that lies on it, and on that."""
        found = {name}
        while more := {it for it, on in self.lies_on.items() if on in found} - found:
            found |= more
        return found

    def _bears(self, name: str) -> str:
        """The part that it lies on, or itself."""
        while name in self.lies_on:
            name = self.lies_on[name]
        return name

    def _alone(self, names: set[str]) -> np.ndarray:
        """Where those parts would be seen if there were no other."""
        others = set(self.names) - names
        film_view.leave_out(others)
        there = film_view.which_parts(self.camera, SIZE, self.scratch) > 0
        film_view.leave_out(others, False)
        return there

    def told(self, name: str) -> dict:
        """From where to where it is seen, how much of it, and what hides the
        rest: the one that hides most first."""
        whole = self._with_what_lies_on(name)
        numbers = [n for n, it in enumerate(self.names, 1) if it in whole]
        alone, own = self._alone(whole), np.isin(self.which, numbers)
        shown = own.sum() / max(1, alone.sum())
        told = {"shown": round(float(shown), 2), "whole": _reaches(alone)}
        if own.any():
            told["seen"] = _reaches(own)
        over = Counter()
        for number, count in enumerate(np.bincount(self.which[alone & ~own])):
            if number:
                over[self._bears(self.names[number - 1])] += int(count)
        if most := [it for it, count in over.most_common() if count > LITTLE * alone.sum()]:
            told["behind"] = most
        return told


def _without_specks(which: np.ndarray) -> np.ndarray:
    """One pixel between two of the same part is a crack between its faces."""
    out = which.copy()
    for before, here, after in (
        (out[:-2], out[1:-1], out[2:]),
        (out[:, :-2], out[:, 1:-1], out[:, 2:]),
    ):
        here[...] = np.where((before == after) & (before > 0), before, here)
    return out


def _reaches(there: np.ndarray) -> dict:
    rows, columns = np.nonzero(there)
    x = (columns.min() / FINE - WIDE / 2, (columns.max() + 1) / FINE - WIDE / 2)
    up = (WIDE - UNDER - (rows.max() + 1) / FINE, WIDE - UNDER - rows.min() / FINE)
    return {"x": [round(float(v), 1) for v in x], "up": [round(float(v), 1) for v in up]}


def picture(which: np.ndarray, parts, one: dict[str, str], smaller: int = 2) -> np.ndarray:
    """Flat colors, a line of ink where one thing ends before another. `one`:
    the parts that are one thing have the same name in it."""
    names = {name: n for n, name in enumerate(dict.fromkeys(one.values()), 1)}
    things = np.array([0] + [names[one[part.name]] for part in parts])
    drawn = film_view.painted(which, parts, line=6, things=things).astype(float)
    high, wide = (n // smaller for n in which.shape)
    return drawn.reshape(high, smaller, wide, smaller, 3).mean((1, 3)).astype(np.uint8)
