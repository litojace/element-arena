"""The sky over the roofs at sunset, volcanoes behind the houses
(hearthhollow-far)."""
import volcanoes
from peaks_hours import DUSK

CONES = ((560, 176, 640), (3000, 206, 680), (1980, 60, 420), (1160, 44, 330), (3700, 90, 420))


def land(camera, glow=0.8):
    volcanoes.range_of(camera, CONES, 205, glow=glow)
    volcanoes.plain(camera, 212, near=4.0)


def build(camera, look_only=False):
    land(camera)
    DUSK.light()
    return camera
