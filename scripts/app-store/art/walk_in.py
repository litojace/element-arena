"""A place the game shows from above, seen as a champion standing in it sees
it: the same model (court-blender, plaza-blender), through a level camera.

  python walk_in.py <kitchen|plaza> <work folder with layout.json> <out.png>
                    [--scale 1.6] [--samples 16] [--window x0,x1,row0,row1]

The camera's units are the comic's (panel_camera.py): eyes on row 504.
"""
import argparse
import json
import os
import sys
from types import SimpleNamespace

HERE = os.path.dirname(os.path.abspath(__file__))
KITS = {name: os.path.normpath(os.path.join(HERE, "..", "..", name)) for name in ("court-blender", "plaza-blender", "welcome-blender", "comic-blender")}
sys.path[:0] = KITS.values()

import courtkit  # noqa: E402,F401
import kit  # noqa: E402
import model  # noqa: E402
import numpy as np  # noqa: E402

WINDOW = 800, 2800, -260, 900


def camera(spot, eye, focal):
    """Our eyes over a spot of the place (the game's px), looking straight up its map."""
    from game_view import place
    from measure import DeckCamera
    x, y, _ = place(*spot)
    return DeckCamera(x=float(x), y=float(y), eye=eye, focal=focal)


def kitchen(layout):
    """Sweet Kitchen's whole counter, its treats on it."""
    import importlib
    import render
    import sand
    court = importlib.import_module(layout["folder"] + ".court")
    x0, x1, y0, y1 = layout["windows"]["around"]
    sand.lay(lambda x, y: court.lie(x, y, layout, True), (x0 - 60, x1 + 60, y0 - 170, y1 + 260), 3.0)
    court.stand_round(layout, "dress")
    court.cover(layout)
    render.lights(court.LIGHT)
    return importlib.import_module(layout["folder"] + ".air").AIR


def plaza(layout):
    """The Plaza from its square to the stage: the ground, and every thing on
    the map that stands within sight, where the map has it."""
    import bpy
    import plazakit  # noqa: F401
    import render_plaza
    from game_view import place
    from plaza import scene
    scene.the_ground(layout, PLAZA_GROUND, 4.0)
    x0, x1, y0, y1 = PLAZA_GROUND
    for s in layout["standing"]:
        if s["key"].startswith(MADE_WAY) or not (x0 < s["x"] < x1 and y0 < s["y"] < y1):
            continue
        before = set(bpy.context.scene.objects)
        scene.one_thing(s["key"], layout)
        bpy.context.view_layer.update()
        to = place(s["x"], s["y"], s["up"])
        for o in set(bpy.context.scene.objects) - before:
            o.location = [float(a) + s["k"] * b for a, b in zip(to, o.location)]
            o.scale = [s["k"] * b for b in o.scale]
    render_plaza.lights(True)
    from plaza import air
    return air.AIR


# The picture's device stands where the fountain does.
MADE_WAY = "fountain-"
PLAZA_GROUND = 300, 2400, -260, 1330
PLAZA_SPOT = 1350, 1290
PLACES = {"plaza": (plaza, lambda layout: camera(PLAZA_SPOT, .95, 2100.0)), "kitchen": (kitchen, lambda layout: camera(KITCHEN_SPOT, .65, 2100.0))}
KITCHEN_SPOT = 800, 690


def painted(work, name, air):
    """The comic's brush over it, the sky behind whatever stands."""
    import paint_scene
    from heights_hours import SUNRISE
    layer = paint_scene.PanelLayer(work, name)
    return paint_scene.painted(layer, "far", SimpleNamespace(AIR={"far": air}, SKY=SUNRISE.sky, SETTLE={}))


def main():
    a = argparse.ArgumentParser()
    a.add_argument("place", choices=PLACES)
    a.add_argument("work")
    a.add_argument("out")
    a.add_argument("--scale", type=float, default=1.6)
    a.add_argument("--samples", type=int, default=16)
    a.add_argument("--window", default=",".join(map(str, WINDOW)))
    o = a.parse_args()
    with open(os.path.join(o.work, "layout.json")) as f:
        layout = json.load(f)
    window = tuple(float(v) for v in o.window.split(","))
    kit.start()
    build, stand = PLACES[o.place]
    air = build(layout)
    stand(layout).set_up(window, o.scale)
    model.engine(o.samples)
    stem = os.path.join(o.work, "seen")
    np.save(stem + "-light.npy", model.shot(stem + "-tmp", "RGBA").astype(np.float16))
    model.passes(stem)
    with open(stem + "-meta.json", "w") as f:
        json.dump(dict(layer="far", window=window, scale=o.scale, back=0.0), f)
    import paint_scene
    paint_scene.save(painted(o.work, "seen", air), o.out)
    print("wrote", o.out)


if __name__ == "__main__":
    main()
