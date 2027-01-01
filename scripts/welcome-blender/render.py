"""Renders the ship's pictures: their light, and what the pen needs.

  python render.py <work folder> [--only wheel,nest] [--sharp 2] [--samples 16]
                   [--quick]

`layout.json` (make.mts writes it) tells it where each is. The files left there are
the comic kit's own kind (trail-blender/model.py)."""
import argparse
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import comickit  # noqa: E402,F401
import aloft  # noqa: E402
import bpy  # noqa: E402
import fog  # noqa: E402
import kit  # noqa: E402
import model  # noqa: E402
import numpy as np  # noqa: E402
from measure import CAMERA, window  # noqa: E402
from pictures import SCALE, balloon_window  # noqa: E402


def one(work, name, seen, scale, o, camera=CAMERA):
    """One picture of what the camera sees now."""
    began = time.time()
    camera.set_up(seen, scale)
    s = bpy.context.scene
    s.cycles.pixel_filter_type, s.cycles.filter_width = "BLACKMAN_HARRIS", 1.5
    model.engine(o.samples)
    stem = os.path.join(work, f"deck-{name}")
    np.save(stem + "-light.npy", model.shot(stem + "-tmp", "RGBA").astype(np.float16))
    if not o.quick and name not in aloft.RENDERED:
        model.passes(stem)
    with open(stem + "-meta.json", "w") as f:
        json.dump(dict(layer=name, window=seen, scale=scale, back=0.0), f)
    print(f"{name}: {s.render.resolution_x}x{s.render.resolution_y} in {time.time() - began:.0f} s", flush=True)


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("--only", default="")
    a.add_argument("--sharp", type=float, default=2.0, help="pixels rendered to one that is kept")
    a.add_argument("--samples", type=int, default=16)
    a.add_argument("--quick", action="store_true", help="the light alone")
    o = a.parse_args()
    with open(os.path.join(o.work, "layout.json")) as f:
        layout = json.load(f)
    kit.start()
    import scene  # the kit makes some materials as it is read: into this scene
    wanted = [n for n in o.only.split(",") if n] or [*scene.PARTS, "pennant", "balloon", *aloft.RENDERED]
    if any(name in scene.PARTS or name == "pennant" for name in wanted):
        began = time.time()
        things = scene.aboard(layout)
        print(f"built in {time.time() - began:.0f} s", flush=True)
    for name in wanted:
        if name in scene.PARTS:
            scene.show(things, name)
            one(o.work, name, window(layout["pictures"][name]), SCALE[name] * o.sharp, o)
    if "pennant" in wanted:
        from aboard import pennant
        frames = layout["pennantFrames"]
        for i in range(frames):
            pennant.fly(i / frames)
            scene.show(things, None)
            one(o.work, f"pennant-{i:02}", window(layout["pictures"]["pennant"]), SCALE["pennant"] * o.sharp, o)
    if "balloon" in wanted:
        scene.overhead()
        one(o.work, "balloon", balloon_window(layout["balloon"]), SCALE["balloon"] * o.sharp, o)
    for name, module in aloft.RENDERED.items():
        if name in wanted:
            scene.cleared()
            module.lay()
            fog.alone()
            one(o.work, name, module.WINDOW, SCALE[name], o, module.CAMERA)  # soft: no finer than it is kept


if __name__ == "__main__":
    main()
