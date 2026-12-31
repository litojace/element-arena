"""Renders the court in Blender, one picture of the game at a time.

  python render.py <work> --what court|beyond|world|block-0.. [--scale 2]
                   [--samples 48] [--window x0,x1,y0,y1] [--state cracked|crumbled] [--name n] [--only light|passes]

`court` is the floor with the strips above and below it, `beyond` the far side over those, `world` everything
round it, `block-N` one piece of cover alone. All are the same world under
the same sun. Leaves what paint_court.py reads: <work>/<name>-*.npy.
"""
import argparse
import json
import time

import tools  # noqa: F401
import bpy
import kit
import model
import numpy as np

import cover
import lens as lenses
import scenery


def window(plan, what):
    """The world px a picture covers (x0, x1, y0, y1)."""
    if what == "court":
        return 0, plan["width"], -plan["stands"], plan["height"] + plan["apron"]
    if what == "beyond":
        return 0, plan["width"], -plan["stands"] - plan["beyond"], -plan["stands"]
    if what == "world":
        r = plan["surround"]
        return r["x"], r["x"] + r["w"], r["y"], r["y"] + r["h"]
    b, pad = plan["blocks"][int(what.split("-")[1])], plan["pad"]
    return b["x"] - pad, b["x"] + b["w"] + pad, b["y"] - pad, b["y"] + b["h"] + pad


def lights(lens):
    """The game's own sun, and the light the canyon throws back at its shaded
    side; that one casts no shadow, so there is only ever one."""
    model.sun(lens.sun_way(), 2.0, "#fff0dc", 0.09)
    model.sun((0.75, 0.45, -0.45), 0.85, "#ffe2c2", 0.6)
    bpy.context.scene.collection.objects[-1].data.use_shadow = False
    model.sky("#c2cdee", 0.46)


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("--what", required=True)
    a.add_argument("--scale", type=float, default=2.0)
    a.add_argument("--samples", type=int, default=48)
    a.add_argument("--window", default="")
    a.add_argument("--state", choices=cover.STATES, default="whole")
    a.add_argument("--name", default="")
    a.add_argument("--only", choices=("light", "passes"), help="half the work, for a picture too big to do in one go")
    o = a.parse_args()
    began, lens = time.time(), lenses.load(o.work)
    kit.start()
    view = tuple(float(v) for v in o.window.split(",")) if o.window else window(lens.plan, o.what)
    alone = int(o.what.split("-")[1]) if o.what.startswith("block") else None
    (scenery.world if alone is None else scenery.lay_sand)(lens, view, max(1.0, 1 / o.scale))
    ground = set(bpy.context.scene.objects)
    for i in range(len(lens.plan["blocks"])):
        if alone is None or alone == i:
            cover.raise_block(lens, i, o.state)
    for thing in bpy.context.scene.objects:
        if alone is not None and thing in ground:
            thing.is_holdout = True      # the block alone, the sand cut out of it
        elif alone is None and thing not in ground:
            thing.visible_camera = False  # its shadow only: the game draws it apart
    lights(lens)
    print(f"{o.what}: built in {time.time() - began:.0f} s", flush=True)
    stem = f"{o.work}/{o.name or o.what}"
    model.look(lens, view, o.scale)
    model.engine(o.samples)
    if o.only != "passes":
        np.save(stem + "-light.npy", model.shot(stem + "-tmp", "RGBA").astype(np.float16))
    if o.only != "light":
        model.passes(stem)
    with open(stem + "-meta.json", "w") as f:
        json.dump(dict(what=o.what, window=view, scale=o.scale, back=model.BACK), f)
    print(f"{o.what}: done in {time.time() - began:.0f} s", flush=True)


if __name__ == "__main__":
    main()
