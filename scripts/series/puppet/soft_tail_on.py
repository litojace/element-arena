"""The soft tail (../tails) of a figure that is posed here: where its body takes
the tail's root, frame by frame, and the chain's answer back on its poses.

An act's `tail` says whose drawing it is (`drawn`), and the headings its owner
wants (`told`, root to tip, 0 is level and behind it).
"""

import sys
from pathlib import Path

import numpy as np
from mathutils import Vector

sys.path.append(str(Path(__file__).parents[1] / "tails"))
from swing import DRAWN, swung

#: Of the chain's 41 stations a pose keeps every so many.
EVERY = 4


def _root(figure) -> Vector:
    """In the drawings' own units, from the eye."""
    view = figure.view
    at = figure.at(figure.build["tail"]["root"]) - Vector((view.eye[0], 0, 0))
    return at / view.true / DRAWN["unit"]


def tail_of(act: dict, figure_at, frames: int) -> dict:
    """The tail over all of an act; `figure_at` gives its figure in a frame."""
    tail, moments = act["tail"], []
    for frame in range(frames):
        figure = figure_at(frame)
        way = {"right": -1, "left": 1}.get(figure.looks)
        if way is None:
            raise ValueError(f"tail: a soft one is seen from the side, not from {figure.looks!r}")
        root = _root(figure)
        moments.append({"x": way * root.x, "up": root.z, "told": tail["told"]})
    return swung({"drawn": tail["drawn"], "roots": moments})


def on_pose(pose: dict, tail: dict, frame: int) -> dict:
    """The pose with the tail as it is in that frame."""
    unit = DRAWN["unit"]
    lies = np.multiply(tail["frames"][frame]["points"], unit).round(2)[::EVERY].tolist()
    half = np.multiply(tail["half"], unit).round(2)[::EVERY].tolist()
    return pose | {"tail": pose.get("tail", {}) | {"turn": 90, "lies": lies, "half": half}}
