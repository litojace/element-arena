"""Renders one part of a court in Blender: its light, and what the pen needs.

  python render.py <work folder> --part court|dress|around|cover-<n>|shade-<n>|lit-<n>
                   [--scale 2] [--samples 32] [--window x0,x1,y0,y1]

Reads <work>/layout.json (make.mts): the court's folder here, its layout and
the pictures' sizes, all in the game's px. Leaves <work>/<part>-*.npy and
<part>-meta.json, which paint.py paints over.

  court   the floor with nothing on it, and all we see round it
  dress   the floor again with its hazards and the shade of its cover, but
          for the piece that `comes` and goes (windows.ts)
  cover-n one piece of cover alone, lit where it stands
  shade-n the bare floor again, with the shade of that one piece
  lit-n   the piece as its court's `light_up(piece, layout)` leaves it
  around  the wide surround, half as fine

A window is a small look at one place.
"""
import argparse
import importlib
import json
import os
import sys
import time

import courtkit  # noqa: F401
import bpy
import kit
import model
import numpy as np

import sand
from game_view import SUN_WAY, VIEW

SAMPLES = 14


def only_seen(shown):
    """The camera sees these things alone; the rest still lights and shades them."""
    for o in bpy.context.scene.objects:
        if o.type == "MESH":
            o.visible_camera = o in shown


def take_away(things):
    """As if they had never stood there: no light on them, no shade from them."""
    for o in things:
        bpy.data.objects.remove(o)


def lights(light):
    """The game's sun, the sky, and the soft light a painter adds from our
    side: the sun stands so high that it only grazes what faces us."""
    model.sun(SUN_WAY, light.sun, light.sun_colour, light.soft)
    model.sky(light.sky_colour, light.sky)
    model.sun((0.55, 0.62, -0.62), light.front, light.front_colour, 0.5)
    front = bpy.context.scene.objects[-1]
    front.name = front.data.name = "front"
    front.data.use_shadow = False


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("--part", required=True)
    a.add_argument("--scale", type=float, default=2.0)
    a.add_argument("--samples", type=int, default=SAMPLES)
    a.add_argument("--window", default="")
    a.add_argument("--name", default="")
    o = a.parse_args()
    began = time.time()
    with open(os.path.join(o.work, "layout.json")) as f:
        layout = json.load(f)
    part, _, number = o.part.partition("-")
    one = int(number) if number else None
    window = tuple(float(v) for v in o.window.split(",")) if o.window else tuple(layout["windows"][o.part])
    kit.start()
    court = importlib.import_module(layout["folder"] + ".court")
    dressed = part in ("dress", "cover", "lit")
    x0, x1, y0, y1 = window
    step = max(1.6, 3.2 / o.scale)
    # What lies high shows further up than it is, what lies low further down.
    ground = sand.lay(lambda x, y: court.lie(x, y, layout, dressed), (x0 - 60, x1 + 60, y0 - 170, y1 + 260), step)
    # A piece's shade lies on the bare floor: all else is as it is there.
    court.stand_round(layout, "court" if part == "shade" else part)
    covers = court.cover(layout) if dressed or part == "shade" else []
    if part == "dress" and "comes" in layout:
        take_away([covers.pop(layout["comes"])])
    if (layout.get("alone") or part == "shade") and one is not None:
        take_away([c for i, c in enumerate(covers) if i != one])
        covers = [covers[one]]
        one = 0
    if part == "lit":
        court.light_up(covers[one], layout)
    if part in ("dress", "shade"):
        only_seen([ob for ob in bpy.context.scene.objects if ob not in covers])
    if part in ("cover", "lit"):
        only_seen([covers[one]])
    lights(court.LIGHT)
    print(f"{o.part}: built in {time.time() - began:.0f} s", flush=True)
    stem = os.path.join(o.work, o.name or o.part)
    model.look(VIEW, window, o.scale)
    model.engine(o.samples)
    np.save(stem + "-light.npy", model.shot(stem + "-tmp", "RGBA").astype(np.float16))
    print(f"{o.part}: lit at {time.time() - began:.0f} s", flush=True)
    model.passes(stem)
    with open(stem + "-meta.json", "w") as f:
        json.dump(dict(part=o.part, window=window, scale=o.scale, back=model.BACK, folder=layout["folder"]), f)
    print(f"{o.part}: done in {time.time() - began:.0f} s", flush=True)


if __name__ == "__main__":
    main()
