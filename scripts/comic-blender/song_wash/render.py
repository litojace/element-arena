"""Renders the drawings of the wash, one for each moment.

  python3 -m song_wash.render <work folder> [--times=0,900] [--part 0/2]
      [--scale 0.8] [--samples 16]          (from scripts/comic-blender)
"""
import argparse
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import trailkit  # noqa: E402,F401
import kit  # noqa: E402
import model  # noqa: E402
import numpy as np  # noqa: E402
from shallows_light import daylight  # noqa: E402

from song_wash import stage, wash  # noqa: E402


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("--times", default="", help="ms from the first note; without it, every drawing")
    a.add_argument("--part", default="0/1", help="which of how many runs side by side")
    a.add_argument("--scale", type=float, default=0.8)
    a.add_argument("--samples", type=int, default=16)
    o = a.parse_args()
    os.makedirs(o.work, exist_ok=True)
    with open(os.path.join(o.work, "meta.json"), "w") as f:
        json.dump(dict(window=stage.WINDOW, scale=o.scale), f)
    nth, of = map(int, o.part.split("/"))
    times = [int(t) for t in o.times.split(",")] if o.times else stage.TIMES
    for ms in times[nth::of]:
        began = time.time()
        kit.start()
        wash.build(ms)
        daylight()
        stage.PANEL.set_up(stage.WINDOW, o.scale)
        model.engine(o.samples)
        stem = os.path.join(o.work, f"t{ms:+05d}")
        np.save(stem + "-light.npy", model.shot(stem + "-tmp", "RGBA").astype(np.float16))
        print(f"{ms:+d} ms: {time.time() - began:.1f} s", flush=True)


if __name__ == "__main__":
    main()
