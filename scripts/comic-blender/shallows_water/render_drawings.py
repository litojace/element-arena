"""Renders the breaker's drawings, one for each moment asked for.

  python -m shallows_water.render_drawings <work folder> [--times=-500,0]
      [--scale 0.8] [--samples 16]          (from scripts/comic-blender)
"""
import argparse
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import trailkit  # noqa: E402,F401
import bpy  # noqa: E402
import kit  # noqa: E402
import model  # noqa: E402
import numpy as np  # noqa: E402
from shallows_light import daylight  # noqa: E402

from shallows_water import breaker, splash, stage  # noqa: E402
from shallows_water.drawings import every  # noqa: E402

WINDOW = (620, 3250, 30, 780)  # what of the picture a drawing may reach: columns, rows


def draw(t, scale, samples):
    kit.start()
    breaker.build(t, stage.place, stage.HIGH)
    splash.build(t, stage.HIGH, stage.place)
    daylight()
    stage.PANEL.set_up(WINDOW, scale)
    model.engine(samples)
    bpy.context.scene.cycles.transparent_max_bounces = 48  # the thin film lies folded on itself


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("--times", default="", help="ms from the moment it lands; without it, every drawing")
    a.add_argument("--scale", type=float, default=0.8)
    a.add_argument("--samples", type=int, default=16)
    a.add_argument("--go-on", action="store_true", help="keep the drawings already in the work folder")
    o = a.parse_args()
    os.makedirs(o.work, exist_ok=True)
    with open(os.path.join(o.work, "meta.json"), "w") as f:
        json.dump(dict(window=WINDOW, scale=o.scale), f)
    for ms in [int(t) for t in o.times.split(",")] if o.times else every():
        began = time.time()
        if o.go_on and os.path.exists(os.path.join(o.work, f"t{ms:+05d}-light.npy")):
            continue
        draw(ms / 1000, o.scale, o.samples)
        stem = os.path.join(o.work, f"t{ms:+05d}")
        built = time.time()
        np.save(stem + "-light.npy", model.shot(stem + "-tmp", "RGBA").astype(np.float16))
        print(f"{ms:+d} ms: built {built - began:.1f} s, lit {time.time() - built:.1f} s", flush=True)


if __name__ == "__main__":
    main()
