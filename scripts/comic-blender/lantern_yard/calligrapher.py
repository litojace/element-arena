"""Opens the yard players fight Inkpurr in (court-blender/raid_lantern_yard) to
the story, where its every lamp is out: dark paper in the studio's screens and
no lamplight on its floor. Import this before anything of it."""
import trailkit  # noqa: F401
import sandcastle  # noqa: F401  (opens court-blender)
import bpy
import kit
import numpy as np

from raid_lantern_yard import ground, palette


def unlit_paper():
    """Oiled paper by moonlight, nobody's lamp behind it: the night shines
    through it a little, for it stands in its eave's shade."""
    return kit.hue("#eadcff", second="#d2c2f4", mottle=0.10, glow=0.06, worn=0, vary=0.02)


def unlit_lamp():
    return kit.hue("#c9c2e6", mottle=0.06, worn=0, vary=0)


def moonlit_wood(pale=False):
    """His dark timber, as much paler as the night is darker than the fight's dusk."""
    return kit.timber("#b0857c" if pale else "#80606f", dark="#4d3a4f")


def moonlit_plaster(shaded=False):
    return kit.hue("#8d88a6" if shaded else "#d3ccdf", second="#7b7696" if shaded else "#bbb4cd", mottle=0.08, worn=0.25, vary=0.02)


palette.paper, palette.lamp, palette.wood, palette.plaster = unlit_paper, unlit_lamp, moonlit_wood, moonlit_plaster
palette.JOINT, palette.JOINT_MOSS = "#0c2c33", "#2f6157"  # seen low over the floor its joints are thin
ground.from_the_house = lambda x, y, colour: colour
ground.washes = lambda x, y: np.zeros(np.shape(x), np.float32)  # by night old ink would pass for a shadow


def put(make, at, k=1.0):
    """Stands what `make` builds in the fight's px at a spot, `k` times as large."""
    there = set(bpy.data.objects)
    make()
    new = [o for o in bpy.data.objects if o not in there]
    for o in new:
        o.location, o.scale = at, (k, k, k)
    return new


def again(objects, at):
    """One more of each, at another spot."""
    for o in objects:
        twin = o.copy()
        twin.location = at
        bpy.context.scene.collection.objects.link(twin)
