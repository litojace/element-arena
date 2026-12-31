"""The cotton clouds that drift over the bay (shallows-clouds): Trail's End's
puffs in the Shallows' light, whiter and lower over the water."""
import trailkit  # noqa: F401
import cloud_floor
import fog_fair
import kit
from trails_end.clouds import Flat, cloud

from shallows_light import daylight

# Across and down the picture, how wide, how many puffs, how flat.
CLOUDS = ((480, 215, 2.5, 22, 0.60), (1130, 130, 3.5, 30, 0.62), (1730, 250, 1.9, 15, 0.56), (2330, 135, 3.7, 32, 0.62), (2900, 220, 2.1, 17, 0.58), (3390, 120, 2.9, 26, 0.62))


def build(camera, look_only=False):
    if cloud_floor.OF_FOG:
        fog_fair.lay(camera, [(x, row, wide * 100, puffs, flat) for x, row, wide, puffs, flat in CLOUDS])
        daylight()
        return camera
    for i, (x, row, wide, puffs, flat) in enumerate(CLOUDS):
        cloud(i + 13, x / 100, row, wide, puffs, flat)
    daylight()
    kit.bpy.context.scene.cycles.max_bounces = 3
    return Flat()
