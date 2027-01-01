"""Renders the fishing close-up in Blender: the pond with its far bank, and each
near thing in a window of its own, with the water it stands in and then without
it (that water's picture is named `<thing>-bare`).

  python render_fishing.py <work folder> day|night [pond|<thing> ...] [--scale 2] [--samples 24]

cut_fishing.py makes the game's pictures of them.
"""
import argparse
import json
import os
import time

import plazakit  # noqa: F401
import kit
import model
import numpy as np

from fishing import far_bank, near_side, view, water
from fishing.hours import HOURS

POND = (0, view.WIDE, 0, view.TALL)


def render(work, name, hour, window, o, *builds):
    began = time.time()
    kit.start()
    for build in builds:
        build()
    model.sun(*hour.sun, 0.12)
    model.sky(*hour.sky)
    view.look(o.scale, window)
    model.engine(o.samples)
    model.bpy.context.scene.cycles.glossy_bounces = 2
    stem = os.path.join(work, f"fishing-{o.hour}-{name}")
    np.save(stem + "-light.npy", model.shot(stem + "-tmp", "RGBA").astype(np.float16))
    model.passes(stem)
    with open(stem + "-meta.json", "w") as f:
        json.dump(dict(window=window, scale=o.scale, back=0, folder="fishing"), f)
    print(f"{o.hour} {name}: {time.time() - began:.0f} s", flush=True)


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("hour", choices=tuple(HOURS))
    a.add_argument("what", nargs="*")
    a.add_argument("--scale", type=float, default=2.0)
    a.add_argument("--samples", type=int, default=24)
    o = a.parse_args()
    hour = HOURS[o.hour]
    pond = lambda: water.build(hour)
    for name in o.what or ["pond", *near_side.PIECES]:
        if name == "pond":
            render(o.work, name, hour, POND, o, far_bank.build, pond)
            continue
        if name not in near_side.PIECES:
            a.error(f"no near thing called {name!r}: {', '.join(near_side.PIECES)}")
        piece = near_side.PIECES[name]
        render(o.work, name, hour, piece.window, o, lambda piece=piece: piece.build(hour), *([pond] if piece.on_pond else []))
        if piece.on_pond:
            render(o.work, name + "-bare", hour, piece.window, o, pond)


if __name__ == "__main__":
    main()
