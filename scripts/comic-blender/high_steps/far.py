"""The sky at sunset over the land far below, two cones on it
(high-steps-far)."""
import volcanoes
from peaks_hours import DUSK

CONES = ((420, 186, 640), (3240, 200, 660), (1500, 60, 420), (2300, 46, 360))


def build(camera, look_only=False):
    volcanoes.range_of(camera, CONES, 235, glow=0.8)
    volcanoes.plain(camera, 238)
    DUSK.light()
    return camera
