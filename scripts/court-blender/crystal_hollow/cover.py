"""The hollow's cover: six groups of crystals, no two alike, two of each
color, facing each other across the middle. Each grows out of a rock that
fills its solid footprint from side to side, and ends at its back edge, so it
hides nobody behind it (cut.py checks both)."""
from dataclasses import dataclass

import courtkit  # noqa: F401
import bpy
from rock import Beds, Cut, block, chipped

from . import palette as P
from .crystals import Cluster

ROOT = Cut(profile=((0, 0.03), (0.5, 0.0), (1, 0.05)), lumps=0.016, beds=0.012, cracks=0.040, apart=0.22, chips=0.022, dust=0, round=0.012, fine=0.009, lip=0.8, broken=0.02)
STOUT = 1.36     # how much thicker than its share each crystal is: they grow into each other
ROCK_UP = 6.0  # how high the rock stands (drawn px)


@dataclass(frozen=True)
class Crystal:
    """One crystal, by shares of its footprint: where it is rooted across (0
    to 1) and on the rock from its back to its front, how wide it is, how much
    of the height left to it it takes, and which way it leans (radians)."""
    x: float
    y: float
    wide: float
    long: float
    lean: float = 0.0
    blunt: float = 1.9
    sides: int = 6
    shade: float = 0.0


C = Crystal
# One great point among small ones.
CROWN = (C(0.32, 0.1, 0.22, 0.86, -0.16, shade=0.35), C(0.72, 0.1, 0.20, 0.78, 0.20, shade=0.35), C(0.50, 0.45, 0.42, 1.0, 0.03, 1.5), C(0.19, 0.6, 0.23, 0.62, -0.42), C(0.82, 0.6, 0.24, 0.68, 0.40), C(0.35, 0.95, 0.15, 0.36, -0.30), C(0.68, 1.0, 0.17, 0.40, 0.24))
# Two that lean apart from one root, a low one between.
FORKED = (C(0.50, 0.1, 0.20, 0.66, 0.02, shade=0.4), C(0.36, 0.45, 0.33, 1.0, -0.30, 1.6), C(0.66, 0.4, 0.31, 0.92, 0.34, 1.6), C(0.14, 0.7, 0.18, 0.44, -0.55), C(0.88, 0.7, 0.18, 0.40, 0.50), C(0.52, 0.95, 0.25, 0.46, 0.05, 1.4))
# A thick one that broke off short, and splinters round it.
STUMP = (C(0.74, 0.1, 0.25, 1.0, 0.14, shade=0.2), C(0.44, 0.45, 0.43, 0.80, -0.03, 0.22), C(0.86, 0.7, 0.22, 0.60, 0.40), C(0.16, 0.85, 0.20, 0.42, -0.40), C(0.62, 1.0, 0.18, 0.36, 0.18))
# Three blades side by side, all leaning one way.
BLADES = (C(0.26, 0.3, 0.30, 0.96, 0.20, 2.6), C(0.52, 0.45, 0.32, 0.88, 0.24, 2.6), C(0.78, 0.6, 0.26, 0.66, 0.26, 2.6), C(0.16, 0.9, 0.18, 0.34, -0.30), C(0.44, 1.0, 0.17, 0.32, 0.10))
# Pillars like an organ's pipes, a step down from each to the next.
PIPES = (C(0.24, 0.3, 0.33, 1.0, -0.02, 0.8), C(0.52, 0.35, 0.30, 0.82, 0.0, 0.8), C(0.77, 0.45, 0.30, 0.62, 0.03, 0.8), C(0.38, 0.8, 0.27, 0.52, -0.02, 0.8), C(0.64, 0.9, 0.24, 0.36, 0.02, 0.8), C(0.14, 0.9, 0.20, 0.34, -0.1, 0.9), C(0.88, 0.95, 0.17, 0.24, 0.1, 0.9))
# A fan, spread like a hand.
FAN = (C(0.50, 0.2, 0.25, 1.0, 0.0), C(0.38, 0.35, 0.22, 0.94, -0.26), C(0.63, 0.35, 0.22, 0.92, 0.28), C(0.26, 0.55, 0.22, 0.72, -0.52), C(0.75, 0.55, 0.22, 0.70, 0.54), C(0.40, 0.9, 0.19, 0.42, -0.24), C(0.60, 0.95, 0.20, 0.38, 0.26))
# By the cover's place in the layout: each pair stands across the middle.
SHAPES = (CROWN, P.VIOLET), (FORKED, P.VIOLET), (STUMP, P.AMBER), (BLADES, P.AMBER), (PIPES, P.TEAL), (FAN, P.TEAL)


def piece(name, foot, shape, hue, beds, seed):
    x, y, w, h = foot
    front, deep = y + h - 1, h * 0.36
    rock = block(f"{name}-rock", chipped(x, front - deep, x + w, front, 11, seed), ROCK_UP, P.SLATE, beds, ROOT, seed=seed)
    grown = Cluster(name, seed)
    for c in shape:
        root = front - deep + deep * (0.30 + 0.56 * c.y)
        room = root - ROCK_UP - y
        grown.add(x + w * c.x, root, ROCK_UP - 2.5, w * c.wide * STOUT, room * c.long, hue, (c.lean, 0.0), c.blunt, c.sides, c.shade, (x + 0.5, x + w - 0.5, y + 0.5))
    return [rock, grown.stand()]


def joined(parts):
    """One piece of cover is one thing to hide, show and draw round."""
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts:
        o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    return parts[0]


def cover(layout):
    beds = Beds(P.SLATE)
    return [joined(piece(f"cover-{i}", (o["x"], o["y"], o["w"], o["h"]), *SHAPES[i], beds, 31 + 40 * i)) for i, o in enumerate(layout["cover"])]
