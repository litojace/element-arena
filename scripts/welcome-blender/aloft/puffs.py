"""The small clouds that drift by near us. None reaches the strip's ends, so
it follows itself."""
from dataclasses import replace

import comickit  # noqa: F401
from heights_hours import SUNRISE
from panel_camera import WIDE

from . import heap

WINDOW = 0, WIDE, 0, 450
CAMERA = heap.CAMERA
AIR = replace(SUNRISE.near, sea=("#c9b4dc", "#f8dfe0", "#fffaf0"))
# Across and down the strip, its size, and which heap of rounds it is.
PLACED = ((290, 235, 0.80, 1), (900, 188, 1.12, 2), (1560, 280, 0.62, 3), (2140, 200, 1.20, 4), (2830, 265, 0.72, 5), (3340, 172, 0.94, 6))


def lay():
    for unit, row, size, seed in PLACED:
        heap.Heap(seed).stand(unit, row, size)
    heap.light()


def painted(layer):
    return layer.fog(AIR)
