"""Renders what stands behind a raid boss on its poster, from its arena's own
Blender model (scripts/court-blender): the light, and what the pen needs.

  python behind.py <work folder> <boss>-<picture> [--scale 1.5] [--samples 48] [--quick]

Reads <work>/<name>.json (views.ts): which boss, its arena's layout, and the
poster's camera. Leaves <work>/<name>-*.npy, which paint_behind.py paints.
"""
import argparse
import importlib
import json
import math
import os
import sys
import time

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../court-blender"))
import courtkit  # noqa: E402,F401
import bpy  # noqa: E402
import fog  # noqa: E402
import kit  # noqa: E402
import model  # noqa: E402
import numpy as np  # noqa: E402
import render as court_render  # noqa: E402
from mathutils import Matrix  # noqa: E402

from eye import blender, ways, world  # noqa: E402


def look(view, scale):
    """Blender's camera where the poster's is."""
    eye, (wide, tall) = view["eye"], view["size"]
    s = bpy.context.scene
    cam = bpy.data.cameras.new("cam")
    cam.type, cam.sensor_fit = "PERSP", "VERTICAL"
    cam.angle_y = math.radians(eye["tall"])
    cam.clip_start, cam.clip_end = 0.02, 2000
    o = bpy.data.objects.new("cam", cam)
    right, up, ahead = (blender(way) for way in ways(eye))
    turned = Matrix((right, up, tuple(-c for c in ahead))).transposed().to_4x4()
    turned.translation = world(view, eye["from"])
    o.matrix_world = turned
    s.collection.objects.link(o)
    s.camera = o
    r = s.render
    r.resolution_x, r.resolution_y, r.resolution_percentage = round(wide * scale), round(tall * scale), 100


def lights(place, view):
    """Its sun (`SUN`: the way its light travels, in the poster's world), its
    sky, a little light from our side, and the small lights of its own."""
    light = place.LIGHT
    model.sun(blender(place.SUN), light.sun, light.sun_colour, light.soft)
    model.sky(light.sky_colour, light.sky)
    model.sun((0.25, 0.80, -0.50), light.front, light.front_colour, 0.5)
    bpy.context.scene.collection.objects[-1].data.use_shadow = False
    for name, (spot, size, strong, colour) in place.lamps(view).items():
        lamp = bpy.data.lights.new(name, "POINT")
        lamp.shadow_soft_size, lamp.energy, lamp.color = size * view["units"], strong, kit.linear(colour)[:3]
        o = bpy.data.objects.new(name, lamp)
        o.location = world(view, spot)
        bpy.context.scene.collection.objects.link(o)


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("name")
    a.add_argument("--scale", type=float, default=1.5)
    a.add_argument("--samples", type=int, default=48)
    a.add_argument("--quick", action="store_true", help="a coarse floor: a look at the shapes and the light")
    o = a.parse_args()
    began = time.time()
    stem = os.path.join(o.work, o.name)
    with open(stem + ".json") as f:
        view = json.load(f)
    kit.start()
    place = importlib.import_module("places." + view["boss"].replace("-", "_"))
    place.build(view, 2.5 if o.quick else 1)
    lights(place, view)
    look(view, o.scale)
    print(f"{o.name}: built in {time.time() - began:.0f} s", flush=True)
    model.engine(o.samples)
    np.save(stem + "-light.npy", model.shot(stem + "-tmp", "RGBA").astype(np.float16))
    print(f"{o.name}: lit at {time.time() - began:.0f} s", flush=True)
    model.passes(stem)
    if fog.MADE in bpy.data.collections:
        light, way = place.FOG_LIGHT
        court_render.foggy(stem, (light, blender(way)))
        print(f"{o.name}: its fog at {time.time() - began:.0f} s", flush=True)
    wide, tall = view["size"]
    with open(stem + "-meta.json", "w") as f:
        json.dump(dict(window=[0, wide, 0, tall], scale=o.scale, back=0.0), f)
    print(f"{o.name}: done in {time.time() - began:.0f} s", flush=True)


if __name__ == "__main__":
    main()
