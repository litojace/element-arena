"""Renders one picture of the Plaza in Blender: its light, and what the pen needs.

  python render_plaza.py <work folder> ground|<sprite key> [--window x0,x1,y0,y1]
                   [--scale 2] [--samples 16] [--name <file>]

Reads <work>/layout.json (layout.mts). Leaves <work>/<name>-*.npy and
<name>-meta.json, which paint_plaza.py paints over. `ground` needs a window of the
map, in px; a sprite takes its own box from the game's manifest.
"""
import argparse
import json
import os
import re
import time

import plazakit  # noqa: F401
import kit
import model
import numpy as np
from game_view import VIEW

from plaza import scene


def lights(standing):
    """The Plaza's noon: a sun straight overhead, a wide sky, and a painter's
    light from the upper left that throws no shade. On the ground it comes
    from beyond, so what is raised looks raised; on what stands, from our side."""
    model.sun((0.0, 0.0, -1.0), 1.75, "#fff1d6", 0.55)
    model.sky("#bcd0f4", 0.62)
    way, strength = ((0.62, 0.55, -0.62), 1.55) if standing else ((0.62, -0.50, -0.62), 1.15)
    model.sun(way, strength, "#ffeccb", 0.5)
    front = model.bpy.context.scene.objects[-1]
    front.name = front.data.name = "front"
    front.data.use_shadow = False


def file_name(key):
    return re.sub(r"[^a-z0-9]+", "-", key.lower()).strip("-")


def box(layout, key):
    """A sprite's box round its anchor: the window it is seen through."""
    s = layout["sprites"][key]
    return -s["ax"], s["w"] - s["ax"], -s["ay"], s["h"] - s["ay"]


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("thing")
    a.add_argument("--window", default="")
    a.add_argument("--scale", type=float, default=2.0)
    a.add_argument("--samples", type=int, default=16)
    a.add_argument("--name", default="")
    o = a.parse_args()
    began = time.time()
    with open(os.path.join(o.work, "layout.json")) as f:
        layout = json.load(f)
    kit.start()
    if o.thing == "ground":
        window = tuple(float(v) for v in o.window.split(","))
        scene.the_ground(layout, window, 3.2 / o.scale)
    else:
        window = box(layout, o.thing)
        scene.one_thing(o.thing, layout)
    lights(o.thing != "ground")
    stem = os.path.join(o.work, o.name or file_name(o.thing))
    print(f"{o.thing}: built in {time.time() - began:.0f} s", flush=True)
    model.look(VIEW, window, o.scale)
    model.engine(o.samples)
    np.save(stem + "-light.npy", model.shot(stem + "-tmp", "RGBA").astype(np.float16))
    print(f"{o.thing}: lit at {time.time() - began:.0f} s", flush=True)
    model.passes(stem)
    with open(stem + "-meta.json", "w") as f:
        json.dump(dict(window=window, scale=o.scale, back=model.BACK, folder="plaza"), f)
    print(f"{o.thing}: done in {time.time() - began:.0f} s", flush=True)


if __name__ == "__main__":
    main()
