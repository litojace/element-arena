"""Over the fields past the village: two cones, the plain
(hearthhollow-dusk)."""
import volcanoes
from peaks_hours import DUSK

CONES = ((1620, 170, 410), (2900, 210, 450), (640, 40, 330), (2300, 34, 260))


def build(camera, look_only=False):
    volcanoes.range_of(camera, CONES, 206, glow=0.8)
    volcanoes.plain(camera, 213, near=4.0)
    DUSK.light()
    return camera
