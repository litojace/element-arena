"""The volcanic land behind the Wall at first light (wish-wall-dawn-far)."""
import volcanoes
from peaks_hours import DAWN

CONES = ((150, 194, 450), (3430, 176, 410), (1100, 40, 300), (2300, 46, 340))


def land(camera, glow):
    volcanoes.range_of(camera, CONES, 15, glow=glow)
    volcanoes.plain(camera, 31)


def build(camera, look_only=False):
    land(camera, 0.7)
    DAWN.light()
    return camera
