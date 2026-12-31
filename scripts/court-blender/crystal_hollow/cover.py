"""The hollow's cover: six groups of crystals, no two alike, two of each
color, facing each other across the middle. Each grows out of a rock that
fills its solid footprint from side to side; their points lean a little past
it, never as far as whoever stands behind (cut.py checks)."""
from dataclasses import dataclass

import courtkit  # noqa: F401
import bpy
from rock import Beds, Cut, block, chipped

from . import palette as P
from .crystals import Cluster
from .spill import SPILL

ROOT = Cut(profile=((0, 0.03), (0.5, 0.0), (1, 0.05)), lumps=0.016, beds=0.012, cracks=0.040, apart=0.22, chips=0.022, dust=0, round=0.012, fine=0.009, lip=0.8, broken=0.02)
INK = 1.0      # how much of a piece's reach the pen's line takes (px)
ROCK_UP = 8.0  # how high the rock stands (drawn px)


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
SMALL = lambda *at: tuple(C(x, 0.95, 0.15, long, lean, 2.0) for x, long, lean in at)
# One great point among others that lean away from it.
CROWN = (C(0.34, 0.05, 0.19, 0.84, -0.14, shade=0.45), C(0.68, 0.05, 0.18, 0.88, 0.12, shade=0.45), C(0.50, 0.40, 0.36, 1.0, 0.02), C(0.22, 0.6, 0.25, 0.80, -0.36), C(0.79, 0.6, 0.24, 0.76, 0.38), *SMALL((0.36, 0.34, -0.30), (0.66, 0.38, 0.35)))
# Two great ones that lean apart from one root.
FORKED = (C(0.52, 0.05, 0.18, 0.74, 0.02, shade=0.45), C(0.38, 0.40, 0.33, 1.0, -0.17), C(0.65, 0.45, 0.31, 0.90, 0.22), C(0.13, 0.7, 0.19, 0.52, -0.52), C(0.89, 0.7, 0.19, 0.50, 0.50), *SMALL((0.50, 0.42, 0.04), (0.28, 0.26, -0.4)))
# The greatest to one side, the others falling away from it like a wing.
WING = (C(0.16, 0.1, 0.18, 0.62, -0.30, shade=0.4), C(0.70, 0.35, 0.36, 1.0, 0.10), C(0.42, 0.45, 0.28, 0.82, -0.14), C(0.20, 0.65, 0.23, 0.60, -0.42), C(0.92, 0.7, 0.19, 0.56, 0.46), *SMALL((0.46, 0.34, -0.15), (0.74, 0.32, 0.20)))
# Three blades side by side, all leaning one way.
BLADES = (C(0.24, 0.3, 0.29, 1.0, 0.16, 2.8), C(0.50, 0.45, 0.31, 0.92, 0.24, 2.8), C(0.76, 0.6, 0.25, 0.70, 0.34, 2.8), C(0.12, 0.8, 0.18, 0.46, -0.34), *SMALL((0.38, 0.36, 0.10), (0.62, 0.30, 0.28)))
# Pillars like an organ's pipes, a step down from each to the next.
PIPES = (C(0.26, 0.25, 0.35, 1.0, -0.05, 1.8), C(0.55, 0.35, 0.31, 0.84, 0.04, 1.8), C(0.80, 0.5, 0.27, 0.64, 0.16, 1.8), C(0.08, 0.7, 0.19, 0.52, -0.30, 1.9), C(0.42, 0.85, 0.22, 0.46, -0.06, 1.9), *SMALL((0.68, 0.32, 0.12), (0.90, 0.24, 0.40)))
# A fan, spread like a hand.
FAN = (C(0.50, 0.2, 0.30, 1.0, 0.0), C(0.37, 0.35, 0.23, 0.92, -0.24), C(0.64, 0.35, 0.23, 0.90, 0.26), C(0.22, 0.55, 0.22, 0.72, -0.44), C(0.79, 0.55, 0.22, 0.70, 0.46), *SMALL((0.40, 0.36, -0.24), (0.61, 0.32, 0.28)))
# By the cover's place in the layout: each pair stands across the middle.
SHAPES = CROWN, FORKED, WING, BLADES, PIPES, FAN


def within(foot, spill):
    """What its crystals may not leave: the footprint, and as far past it as
    spill.py lets this piece lean, less the pen's line."""
    return foot[0] - spill["left"] + INK, foot[0] + foot[2] + spill["right"] - INK, foot[1] - spill["above"] + INK


def piece(name, foot, spill, shape, hue, beds, seed):
    x, y, w, h = foot
    front, deep = y + h - 1, h * 0.36
    inside = within(foot, spill)
    rock = block(f"{name}-rock", chipped(x + 1, front - deep, x + w - 1, front, 11, seed), ROCK_UP, P.SLATE, beds, ROOT, seed=seed)
    grown = Cluster(name, seed)
    for c in shape:
        root = front - deep + deep * (0.30 + 0.56 * c.y)
        room = root - ROCK_UP - inside[2]
        grown.add(x + w * c.x, root, ROCK_UP - 2.5, w * c.wide, room * c.long, hue, (c.lean, 0.0), c.blunt, c.sides, c.shade, inside)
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
    return [joined(piece(f"cover-{i}", (o["x"], o["y"], o["w"], o["h"]), SPILL[i], SHAPES[i], P.PAIRS[i], beds, 31 + 40 * i)) for i, o in enumerate(layout["cover"])]
