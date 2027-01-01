"""The teahouse's room, its lamp burning (gardens-teahouse, and out of focus
gardens-teahouse-close's). Named `far` because the night sky is painted behind
its open door."""
from gardens_moon import moonlight
from lantern_yard.lamps import glow
from teahouse_row.lamps import amber

from . import furnishings, outside, wall


def lights(hearth, lamp):
    x, y, tall, w = lamp
    for side in (-1, 1):
        glow((x + side * 0.26, y - 0.30, tall * 0.62), 17, "#ffa24a", 0.10)
    glow((x, y - 0.42, tall * 0.35), 9, "#ffa24a", 0.10)
    glow((hearth[0], hearth[1] - 0.05, 0.075), 0.9, "#ff7a30", 0.05)


def build(camera, look_only=False):
    wall.stand()
    outside.stand()
    lights(*furnishings.stand())
    moonlight(strong=1.4, sky_strong=0.72)
    amber(0.62)
    return camera
