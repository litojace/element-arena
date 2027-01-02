"""Renders one layer of a comic's backdrop: its light, and what the pen needs.

  python render.py <work folder> <place> mid|far [--scale 0.8] [--samples 64]
                   [--window x0,x1,row0,row1] [--camera name] [--quick] [--lit]

`place` is a folder here (trails_end) with a module a layer. The files left in
the work folder are the trail kit's own kind (trail-blender/model.py).
"""
import argparse
import importlib
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import trailkit  # noqa: E402,F401
import kit  # noqa: E402
import model  # noqa: E402
import numpy as np  # noqa: E402

import cloud_floor  # noqa: E402
import fog  # noqa: E402
import fog_brush  # noqa: E402
from panel_camera import TALL, WIDE  # noqa: E402


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("place")
    a.add_argument("layer")
    a.add_argument("--scale", type=float, default=0.8)
    a.add_argument("--samples", type=int, default=64)
    a.add_argument("--window", default="")
    a.add_argument("--camera", default="panel")
    a.add_argument("--quick", action="store_true", help="less grass and no pen passes: a look at the light")
    a.add_argument("--lit", action="store_true", help="the light saved before is kept: only the pen's passes and the fog are made")
    a.add_argument("--clouds", choices=("balls", "fog"), default="fog", help="what clouds are made of; those not yet drawn as fog stay balls")
    o = a.parse_args()
    cloud_floor.OF_FOG = o.clouds == "fog"
    began = time.time()
    os.makedirs(o.work, exist_ok=True)
    kit.start()
    views = importlib.import_module(o.place + ".views").VIEWS
    camera = importlib.import_module(f"{o.place}.{o.layer}").build(views[o.camera], o.quick)
    window = tuple(float(v) for v in o.window.split(",")) if o.window else (0, WIDE, 0, TALL)
    print(f"built {o.layer} in {time.time() - began:.0f} s", flush=True)
    camera.set_up(window, o.scale)
    model.engine(o.samples)
    stem = os.path.join(o.work, f"{o.camera}-{o.layer}")
    if not o.lit:
        np.save(stem + "-light.npy", model.shot(stem + "-tmp", "RGBA").astype(np.float16))
    print(f"lit at {time.time() - began:.0f} s", flush=True)
    if not o.quick:
        model.passes(stem)
    if os.path.exists(fog_brush.path(stem)):
        os.remove(fog_brush.path(stem))
    model.engine(o.samples)
    if fog.alone():
        np.save(fog_brush.path(stem), model.shot(stem + "-tmp", "RGBA").astype(np.float16))
        print(f"fog at {time.time() - began:.0f} s", flush=True)
    with open(stem + "-meta.json", "w") as f:
        json.dump(dict(layer=o.layer, place=o.place, window=window, scale=o.scale, back=0.0), f)
    print(f"done in {time.time() - began:.0f} s", flush=True)


if __name__ == "__main__":
    main()
