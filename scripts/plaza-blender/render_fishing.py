"""Renders the fishing close-up in Blender, whole: the far bank, the water with
what it mirrors, and what is at your feet.

  python render_fishing.py <work folder> [--scale 1] [--samples 24] [--name fishing]

Leaves the files paint_fishing.py paints over.
"""
import argparse
import json
import os
import time

import plazakit  # noqa: F401
import kit
import model
import numpy as np

from fishing import far_bank, near_side, sky, view, water

SUN_WAY = (-0.52, 0.46, -0.72)  # from the upper right, a little from our side


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("--scale", type=float, default=1.0)
    a.add_argument("--samples", type=int, default=24)
    a.add_argument("--name", default="fishing")
    o = a.parse_args()
    began = time.time()
    kit.start()
    for part in (far_bank, near_side, sky, water):
        part.build()
    model.sun(SUN_WAY, 3.4, "#fff0cf", 0.12)
    model.sky("#c3daf2", 1.15)
    print(f"built in {time.time() - began:.0f} s", flush=True)
    view.look(o.scale)
    model.engine(o.samples)
    model.bpy.context.scene.cycles.glossy_bounces = 2
    stem = os.path.join(o.work, o.name)
    np.save(stem + "-light.npy", model.shot(stem + "-tmp", "RGBA").astype(np.float16))
    print(f"lit at {time.time() - began:.0f} s", flush=True)
    model.passes(stem)
    with open(stem + "-meta.json", "w") as f:
        json.dump(dict(window=(0, view.WIDE, 0, view.TALL), scale=o.scale, back=0, folder="fishing"), f)
    print(f"done in {time.time() - began:.0f} s", flush=True)


if __name__ == "__main__":
    main()
