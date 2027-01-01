"""Renders a den's pictures: their light, and what the pen needs.

  python render.py <work folder> <den> [--only wall,window] [--sharp 1.5]
                   [--samples 24] [--quick] [--look x0,x1,r0,r1 --scale 0.6]

`--look` renders one window of the whole room, for the eye alone. The files
left in the work folder are the trail kit's own kind (trail-blender/model.py)."""
import argparse
import importlib
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import comickit  # noqa: E402,F401
import bpy  # noqa: E402
import fair_weather  # noqa: E402
import kit  # noqa: E402
import model  # noqa: E402
import numpy as np  # noqa: E402
import room  # noqa: E402


def show(things, groups, still):
    """The camera sees these groups' things alone. The `still` ones are there
    whatever it sees, with their shade and their color; the others, which the
    Lobby moves, only in their own picture. `groups` None: all of it."""
    for name, objects in things.items():
        for o in objects:
            o.visible_camera = groups is None or name in groups
            o.hide_render = groups is not None and name not in groups and name not in still


def one(work, name, window, scale, o):
    began = time.time()
    room.look(window, scale)
    model.engine(o.samples)
    s = bpy.context.scene
    s.cycles.pixel_filter_type, s.cycles.filter_width = "BLACKMAN_HARRIS", 1.5
    stem = os.path.join(work, name)
    np.save(stem + "-light.npy", model.shot(stem + "-tmp", "RGBA").astype(np.float16))
    lit = time.time() - began
    if not o.quick:
        model.passes(stem)
    with open(stem + "-meta.json", "w") as f:
        json.dump(dict(layer=name, window=tuple(window), scale=scale, back=0.0, den=o.den), f)
    print(f"{name}: {s.render.resolution_x}x{s.render.resolution_y} lit in {lit:.0f} s, done in {time.time() - began:.0f} s", flush=True)


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("den")
    a.add_argument("--only", default="")
    a.add_argument("--sharp", type=float, default=1.5, help="pixels rendered to one that is kept")
    a.add_argument("--samples", type=int, default=24)
    a.add_argument("--quick", action="store_true", help="the light alone")
    a.add_argument("--look", default="")
    a.add_argument("--scale", type=float, default=0.6)
    a.add_argument("--threads", type=int, default=0)
    o = a.parse_args()
    os.makedirs(o.work, exist_ok=True)
    kit.start()
    if o.threads:
        bpy.context.scene.render.threads_mode, bpy.context.scene.render.threads = "FIXED", o.threads
    scene = importlib.import_module(o.den + ".scene")  # the kit makes some materials as it is read: into this scene
    began = time.time()
    things = scene.build()
    print(f"built in {time.time() - began:.0f} s", flush=True)
    if o.look:
        show(things, None, scene.STILL)
        one(o.work, "look", tuple(float(v) for v in o.look.split(",")), o.scale, o)
        return
    from pictures import wanted
    for picture in sorted(wanted(o.den, o.only), key=lambda p: p.clouds):
        if picture.clouds:
            fair_weather.alone()
        else:
            show(things, picture.shows, scene.STILL)
        one(o.work, picture.name, picture.window, picture.scale * o.sharp, o)


if __name__ == "__main__":
    main()
