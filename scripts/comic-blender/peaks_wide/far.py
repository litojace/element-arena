"""Four cones on the lava plain, its rivers coming toward us (peaks-far)."""
import volcanoes
from peaks_hours import DUSK

CONES = ((320, 200, 660), (905, 140, 500), (3330, 246, 700), (2830, 128, 450))
RIVERS = ((566, 12, 8), (640, 26, 14), (742, 46, 20))


def build(camera, look_only=False):
    volcanoes.range_of(camera, CONES, 215, glow=0.9, deep=560)
    volcanoes.plain(camera, 216, RIVERS, near=4.0)
    DUSK.light()
    return camera
