"""The clouds that drift over the pond, made of fog as the story's are
(comic-blender/fog.py), in the shape of its fair weather clouds
(trails_end/cumulus.py): a few great puffs heaped on one level foot, their
thin edges melting into the sky. They are a strip of their own, which the game
moves over the sky and lays end to end
(apps/client/src/plaza/fight/backdrop.ts)."""
import math

import plazakit  # noqa: F401
import bpy
import fog
import model
from trails_end import cumulus

WIDE, TALL = 1280, 150   # the strip, in the game's units (fight/pieces.ts)
UNIT = 100.0             # of those to one of Blender's
# Each: its middle across, the row of its foot, how wide, how many puffs, how
# flat. None crosses the strip's ends.
CLOUDS = ((190, 88, 262, 9, 0.42), (470, 60, 120, 6, 0.40), (742, 96, 296, 10, 0.28), (1058, 74, 205, 8, 0.46))
BILLOW = 0.17    # its large bulges, in widths of the cloud
VAPOR = fog.Vapor(thick=30.0)


def build(hour):
    for i, (x, row, wide, many, flat) in enumerate(CLOUDS):
        cloud(i, x / UNIT, (TALL / 2 - row) / UNIT, wide / UNIT, many, flat)
    model.sun(*hour.cloud_sun, 0.12)
    model.sky(*hour.cloud_sky)


def cloud(i, x, z, wide, many, flat):
    side, long = cumulus.ROOMY * wide, BILLOW * wide
    heights = cumulus.swelling(cumulus.puffs(i + 11, wide, many, flat), side, i) / long
    foot = side * cumulus.FOOT
    box = (-0.72 * wide, foot - 0.10 * wide, 0, 0.72 * wide, foot + 0.60 * wide, float(heights.max() + 0.45) * long)
    o = fog.stand(f"cloud{i}", fog.picture(f"cloud{i}", heights), fog.Room(long=long, reach=side / long), box, 300, 0.50, 0.75, VAPOR)
    o.location, o.rotation_euler = (x, 0, z - foot), (math.pi / 2, 0, 0)


def look(scale):
    """Straight at the strip."""
    s = bpy.context.scene
    cam = bpy.data.cameras.new("strip")
    cam.type, cam.sensor_fit, cam.ortho_scale = "ORTHO", "HORIZONTAL", WIDE / UNIT
    o = bpy.data.objects.new("strip", cam)
    o.location, o.rotation_euler = (WIDE / 2 / UNIT, -20, 0), (math.pi / 2, 0, 0)
    s.collection.objects.link(o)
    s.camera = o
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = round(WIDE * scale), round(TALL * scale), 100
