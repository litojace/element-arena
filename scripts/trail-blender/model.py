"""Renders one layer of a trail in Blender: the light, and what the pen needs.

  python model.py <work folder> --layer ground|far [--before] [--scale 1.525]
                  [--samples 64] [--window x0,x1,row0,row1]

Reads <work>/layout.json (make.mts) and builds the chapter's land with its
own package, the folder `land` names. Leaves <work>/<layer>-*.npy for paint.py: `light` (the
picture, linear, with alpha), `normal`, `ids` (object, depth, kind) and
`meta.json` (which window of the picture this is, and at what scale).

With --before the land is built as it looks until its story turns it
(trail-turns.ts): layout["before"] tells it, and the files are named
<layer>-before-*.

A window is in painting units: a small one is a quick look at one place.
"""
import argparse
import importlib
import json
import math
import os
import sys
import time

import bpy
import numpy as np
from mathutils import Vector

import kit
from kinds import GLASS
from camera import UNIT

# How far back the camera stands from what it looks at.
BACK = 120.0


def sun(way=(0.74, 0.14, -0.66), energy=4.3, colour="#ffe6b8", angle=0.07):
    """One low sun, from the upper left and a little from our side."""
    light = bpy.data.lights.new("sun", "SUN")
    light.energy, light.angle, light.color = energy, angle, kit.linear(colour)[:3]
    o = bpy.data.objects.new("sun", light)
    o.rotation_euler = Vector(way).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(o)


def sky(colour="#a9c4f0", strength=0.60):
    w = bpy.data.worlds.new("sky")
    w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs[0].default_value, bg.inputs[1].default_value = kit.linear(colour), strength
    bpy.context.scene.world = w


def look(camera, window, scale):
    """Point Blender's camera at a window of the picture (painting units)."""
    x0, x1, r0, r1 = window
    s = bpy.context.scene
    cam = bpy.data.cameras.new("cam")
    cam.type = "ORTHO"
    cam.sensor_fit = "HORIZONTAL"
    cam.ortho_scale = (x1 - x0) / UNIT
    cam.clip_end = 400
    o = bpy.data.objects.new("cam", cam)
    o.rotation_euler = (math.pi / 2 - camera.tilt, 0, 0)
    y = camera.y_at((r0 + r1) / 2)
    o.location = ((x0 + x1) / 2 / UNIT, y - BACK * camera.cos, BACK * camera.sin)
    s.collection.objects.link(o)
    s.camera = o
    s.render.resolution_x, s.render.resolution_y = round((x1 - x0) * scale), round((r1 - r0) * scale)
    s.render.resolution_percentage = 100


def engine(samples):
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    c = s.cycles
    c.device, c.samples = "CPU", samples
    c.use_adaptive_sampling, c.adaptive_threshold = True, 0.02
    c.use_denoising = True
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transparent_max_bounces = 4, 2, 1, 12
    s.render.film_transparent = True
    s.view_settings.view_transform = "Standard"
    s.render.use_persistent_data = True
    s.render.image_settings.file_format = "OPEN_EXR"
    s.render.image_settings.color_depth = "32"


def shot(path, mode="RGB"):
    """Render, and read the picture back as an array (top row first)."""
    s = bpy.context.scene
    s.render.image_settings.color_mode = mode
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(path + ".exr")
    im.colorspace_settings.name = "Non-Color"
    w, h = im.size
    px = np.empty(w * h * 4, np.float32)
    im.pixels.foreach_get(px)
    bpy.data.images.remove(im)
    os.remove(path + ".exr")
    return px.reshape(h, w, 4)[::-1]


def passes(stem):
    """What the pen follows: the surface's direction, and which thing it is."""
    s = bpy.context.scene
    s.cycles.samples, s.cycles.use_denoising, s.cycles.use_adaptive_sampling = 1, False, False
    s.cycles.max_bounces = 0
    s.cycles.pixel_filter_type, s.cycles.filter_width = "BLACKMAN_HARRIS", 0.01
    s.render.film_transparent = True
    layer = s.view_layers[0]
    for o in s.objects:
        o.hide_render = o.pass_index == GLASS
    for name in ("normal", "ids"):
        m = bpy.data.materials.new("pass-" + name)
        m.use_nodes = True
        n = kit.Nodes(m)
        n.tree.nodes.remove(n.shader)
        if name == "normal":
            v = n.add("NewGeometry").outputs["Normal"]
        else:
            o, c = n.add("ObjectInfo"), n.add("CameraData")
            v = n.add("CombineXYZ", {0: o.outputs["Random"], 1: c.outputs["View Z Depth"], 2: o.outputs["Object Index"]}).outputs[0]
        e = n.add("Emission", {0: v})
        n.tree.links.new(e.outputs[0], n.tree.nodes["Material Output"].inputs[0])
        layer.material_override = m
        np.save(f"{stem}-{name}.npy", shot(stem + "-tmp")[..., :3])
    layer.material_override = None


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("--layer", choices=("ground", "far"), required=True)
    a.add_argument("--before", action="store_true")
    a.add_argument("--scale", type=float, default=1.525)
    a.add_argument("--samples", type=int, default=64)
    a.add_argument("--window", default="")
    a.add_argument("--name", default="")
    o = a.parse_args()
    began = time.time()
    with open(os.path.join(o.work, "layout.json")) as f:
        layout = json.load(f)
    layout["before"] = o.before
    kit.start()
    land = importlib.import_module(layout["land"] + "." + o.layer)
    camera, window = land.build(layout)
    if o.window:
        window = tuple(float(v) for v in o.window.split(","))
    print(f"built {o.layer} in {time.time() - began:.0f} s", flush=True)
    stem = os.path.join(o.work, o.name or o.layer + ("-before" if o.before else ""))
    look(camera, window, o.scale)
    engine(o.samples)
    np.save(stem + "-light.npy", shot(stem + "-tmp", "RGBA").astype(np.float16))
    print(f"lit at {time.time() - began:.0f} s", flush=True)
    passes(stem)
    with open(stem + "-meta.json", "w") as f:
        json.dump(dict(layer=o.layer, before=o.before, window=window, scale=o.scale, back=BACK, chapter=layout["chapter"], land=layout["land"]), f)
    print(f"done in {time.time() - began:.0f} s", flush=True)


if __name__ == "__main__":
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    main()
