"""The volcanic land the Terrace looks out over at dusk (sky-terrace-far)."""
import volcanoes
from peaks_hours import DUSK

CONES = ((980, 182, 420), (2660, 222, 490), (1860, 88, 230), (160, 60, 300), (3420, 74, 330))
RIVERS = ((522, 5, 5), (540, 9, 12), (578, 17, 20))


def land(camera, glow):
    volcanoes.range_of(camera, CONES, 25, glow=glow)
    volcanoes.plain(camera, 771, RIVERS)


def build(camera, look_only=False):
    land(camera, 0.8)
    DUSK.light()
    return camera
