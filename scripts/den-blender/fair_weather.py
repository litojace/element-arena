"""The cloud that drifts past a den's window: one of the story's fair weather
clouds (comic-blender/trails_end/cumulus.py), made of fog, its puffs heaped on
one level foot. It is rendered by itself, last, in its own sun."""
import math

import comickit  # noqa: F401
import bpy
import fog
import model
from room import EYE, FOCAL, HORIZON, MIDDLE
from trails_end import cumulus

AWAY = 60.0


def cloud(u, row, wide, seed, many, flat):
    """Its foot's middle shows at (u, row), and it is `wide` drawing units
    across; `many` puffs, `flat` how high they heap."""
    unit = AWAY / FOCAL
    wide = wide * unit
    side, long = cumulus.ROOMY * wide, cumulus.BILLOW * wide
    heights = cumulus.swelling(cumulus.puffs(seed, wide, many, flat), side, seed) / long
    foot = side * cumulus.FOOT
    box = (-0.72 * wide, foot - 0.10 * wide, 0, 0.72 * wide, foot + 0.60 * wide, float(heights.max() + 0.45) * long)
    o = fog.stand("cloud", fog.picture("cloud", heights), fog.Room(long=long, reach=side / long), box, cumulus.ACROSS, 0.50, 0.75, cumulus.VAPOR)
    o.location = ((u - MIDDLE) * unit, AWAY, EYE + (HORIZON - row) * unit - foot)
    o.rotation_euler = (math.pi / 2, 0, 0)


def alone():
    """Nothing but the cloud, over dim land, under the story's sun. The room
    is gone after this: render its clouds last."""
    fog.alone()
    made = bpy.data.collections[fog.MADE].objects
    for o in bpy.context.scene.objects:
        o.hide_render = o.name not in made
    cumulus.land()
    model.sun()
    model.sky()
