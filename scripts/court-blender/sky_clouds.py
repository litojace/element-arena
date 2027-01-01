"""Renders the clouds that stand in a court's sky: the story's soft fog
(comic-blender/fog.py, docs/scenery-style.md "Clouds").

  python sky_clouds.py <work folder> [--samples 24]

Only for a model with a clouds.py of its own: CLOUDS, each cloud's middle
across (game px), its foot's row, how wide (px), how many puffs, how flat; and
SKY_TO, the lowest row that shows any. They stand behind everything else, so
they are rendered alone, in the surround's own window. Run after `around` is
rendered: leaves around-fog.npy beside it and says so in around-meta.json
(`clouds`), for the model's air.py to paint with fog_brush.py.
"""
import argparse
import importlib
import json
import os
import time

import courtkit  # noqa: F401
import fog
import fog_brush
import kit
import model
import numpy as np
from camera import FAR, UNIT
from trails_end.cumulus import cloud, land


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("--samples", type=int, default=24)
    o = a.parse_args()
    began = time.time()
    stem = os.path.join(o.work, "around")
    with open(stem + "-meta.json") as f:
        meta = json.load(f)
    clouds = importlib.import_module(meta["folder"] + ".clouds")
    x0, x1, top, foot = meta["window"]
    kit.start()
    for seed, (x, row, wide, many, flat) in enumerate(clouds.CLOUDS):
        cloud(seed, x / UNIT, row, wide / UNIT, many, flat)
    land()
    model.sun()
    model.sky()
    model.look(FAR, (x0, x1, top, clouds.SKY_TO), meta["scale"])
    model.engine(o.samples)
    fog.alone()
    seen = model.shot(stem + "-tmp", "RGBA")
    whole = np.zeros((round((foot - top) * meta["scale"]), *seen.shape[1:]), np.float16)
    whole[: len(seen)] = seen
    np.save(fog_brush.path(stem), whole)
    with open(stem + "-meta.json", "w") as f:
        json.dump({**meta, "clouds": stem}, f)
    print(f"clouds: done in {time.time() - began:.0f} s", flush=True)


if __name__ == "__main__":
    main()
