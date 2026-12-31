"""Prism Promenade's plan (chapter 5): the comic's own, in its ground units
(scenery/paint/promenade-wide.ts PLAN), stood up in Blender.

The game drew it through a wide lens, `NEAR` units from the eye to where a unit
is a unit. Here the lens is the comic's usual long one and the depths are drawn
out by as much: every foot stays on its row and every thing keeps its size, and
nothing at the sides is stretched.
"""
import math

from panel_camera import FOCAL, PanelCamera

UNIT = 360.0                  # ground units in one of Blender's (a champion)
NEAR = 900.0
DEEP = FOCAL / NEAR           # how far the long lens draws the depths out

RUNWAY, EDGE = 470, 1560      # half the rose road, half the paving
COLUMNS, TALL, END = 1400, 900, 8300
COLONNADE = (1150, 2050, 2950, 3850, 4750, 5650, 6550, 7450, 8300)
VAULT = dict(foot=996, rise=620)
# A house: which side, how far out, how wide, from, to, its wall, its roof.
HOUSES = ((-1, 1760, 880, 1500, 2250, 400, 190), (-1, 1760, 820, 2620, 3300, 380, 210), (-1, 1760, 900, 3800, 4600, 400, 190), (-1, 1760, 900, 5200, 6100, 400, 190),
          (1, 1760, 860, 1420, 2300, 390, 210), (1, 1760, 900, 2700, 3400, 400, 190), (1, 1760, 820, 3900, 4700, 380, 210), (1, 1760, 900, 5200, 6100, 400, 190))
CYPRESSES = ((3700, 2050, 560), (4150, 2200, 640), (4900, 2600, 700), (5350, 2550, 580), (5900, 3000, 760), (6500, 2950, 640), (7100, 3400, 800), (7900, 3600, 700), (8700, 4300, 820))
LAMPS = tuple((side * 820, d) for d in (1330, 2500, 3700, 5000, 6400) for side in (-1, 1))
PALMS = ((-1190, 1500, 560), (1200, 1560, 590), (-1120, 2820, 600), (1130, 2860, 560), (-1120, 4250, 580), (1120, 4300, 600), (-1120, 5600, 580), (1120, 5600, 580))
FOUNTAINS = ((-1010, 2060), (1010, 2080), (-1010, 4600), (1010, 4600))
STATUES = ((-1000, 3300), (1000, 3300), (1080, 1120), (-1000, 6000), (1000, 6000))
HEDGE = dict(long=640, step=800, high=92, deep=130)

EAST, WEST, MIDDLE = 1980, 1740, 1800   # where the road runs to, across the picture


def looking(vanish):
    """The comic's camera, turned so that the road runs to `vanish`."""
    return PanelCamera(turn=math.atan2(vanish - 1800, FOCAL))


def at(x, d, up=0.0):
    """Ground units (across, away, up) in Blender's."""
    return x / UNIT, d / UNIT * DEEP, up / UNIT
