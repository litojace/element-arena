"""The pictures the comic loads for Pillow Port seen near."""
from .perch import BIG, BOX

PICTURES = {"heights-dock": ("dock", (2880, 720), 78), "heights-roof": ("roof", (2880, 720), 78),
            "heights-crossing": ("crossing", (2880, 720), 78), "heights-perch": ("perch", (672, 420), 80)}
CUT = {"heights-perch": (*BOX, 480 * BIG, 300 * BIG)}
