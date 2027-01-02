"""The pictures the comic loads for the airship's deck."""
from .coil_rim import NEAR_SIDE
from .corner import SHIFT

PICTURES = {"heights-deck": ("deck", (2880, 720), 78), "heights-rail": ("corner", (800, 720), 80)}
CUT = {"heights-rail": (SHIFT, 0, 1000, 900)}
TRACED = {"heights-coil-rim": ("heights-deck", NEAR_SIDE)}  # COIL_RIM, chapters/chapter-4-opening.ts
