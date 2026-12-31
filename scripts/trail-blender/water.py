"""Water for any land: a sheet at one level whose colour says how deep it is,
with foam where the land asks for it, light nets on it and small waves."""
import numpy as np

import kit
from kinds import WATER
from noise import mix, rgb, smooth, to_linear

F = np.float32
DRY = -1.5  # a level under this says: no water here


def depths(deep, colours):
    """The colour of water so deep (Blender units): `colours` from the
    shallowest to the deepest, as (depth, colour)."""
    out = np.broadcast_to(rgb(colours[0][1]), (*deep.shape, 3)).astype(F)
    for (d0, _), (d1, c) in zip(colours, colours[1:]):
        out = mix(out, rgb(c), smooth(d0, d1, deep))
    return out


def froth(xs, ys, spots, thick=0.05):
    """Foam round what stands in the water: `spots` are ovals (x, y, half its
    width, half its depth), each broken here and there."""
    foam = np.zeros((len(ys), len(xs)), F)
    for k, (cx, cy, a, b) in enumerate(spots):
        reach = 1.0 + 5 * thick / min(a, b)
        i = np.nonzero(np.abs(ys - cy) < b * reach)[0]
        j = np.nonzero(np.abs(xs - cx) < a * reach)[0]
        if not len(i) or not len(j):
            continue
        window = np.ix_(i, j)
        x, y = np.meshgrid(xs[j], ys[i])
        d = np.hypot((x - cx) / a, (y - cy) / b)
        turn = np.arctan2(y - cy, x - cx)
        torn = 0.72 + 0.28 * np.sin(turn * 5 + k * 2.1) * np.sin(turn * 3 - k)
        near = np.exp(-(((d - 1) * min(a, b) / thick) ** 2)) * torn
        # a thin ripple runs out from it
        out = np.exp(-(((d - 1) * min(a, b) / thick - 3.2) ** 2) * 2.0) * 0.42 * torn
        foam[window] = np.maximum(foam[window], np.maximum(near, out))
    return foam


def pour(xs, ys, level, colour, foam, *, nets=(2.6, 6.0), net="#dffaf0", name="water", rough=0.16, still=0.0):
    """The sheet over a grid of points. `colour` is what the depth gives it,
    `foam` 0 to 1; `nets` is how many meshes of light to a unit (across,
    away), `still` calms its waves."""
    x, y = np.meshgrid(xs, ys)
    h, w = x.shape
    i = np.arange(h * w).reshape(h, w)
    faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    z = np.broadcast_to(np.asarray(level, F), x.shape)
    faces = faces[z.reshape(-1)[faces].max(1) > DRY]
    tint = np.concatenate([to_linear(np.clip(colour, 0, 1)), np.clip(foam, 0, 1)[..., None]], -1).reshape(-1, 4)
    me = kit.raw_mesh(name, np.stack([x, y, z], -1).reshape(-1, 3), faces, _material(name, nets, net, rough, still), tint)
    return kit.stand(me, (0, 0, 0), index=WATER)


def _material(name, nets, net, rough, still):
    m = kit.D.materials.new(name)
    n = kit.Nodes(m)
    tint, at = n.add("Attribute", attribute_name="tint"), n.add("NewGeometry").outputs["Position"]
    drift = n.add("TexNoise", {"Vector": at, "Scale": 1.6, "Detail": 3})
    bent = n.add("VectorMath", {0: at, 1: n.add("VectorMath", {0: drift.outputs[1], 1: (0.35, 0.5, 0)}, operation="MULTIPLY").outputs[0]}, operation="ADD").outputs[0]
    spread = n.add("Mapping", {"Vector": bent, "Scale": (nets[0], nets[1], 0.0)}).outputs[0]
    fold = n.add("TexNoise", {"Vector": spread, "Scale": 1.0, "Detail": 1.5, "Distortion": 0.6}).outputs[0]
    where = n.add("TexNoise", {"Vector": at, "Scale": 0.9, "Detail": 4}).outputs[0]
    line = n.math("MULTIPLY", n.ramp(n.math("ABSOLUTE", n.math("SUBTRACT", fold, 0.5)), 0.045, 0.0, 0, 1), n.ramp(where, 0.40, 0.66, 0, 0.42))
    col = n.blend(tint.outputs["Color"], kit.linear(net), n.math("MULTIPLY", line, 1 - still))
    froth = n.add("TexNoise", {"Vector": at, "Scale": 13, "Detail": 5}).outputs[0]
    foam = n.ramp(n.math("ADD", tint.outputs["Alpha"], n.math("MULTIPLY", n.math("SUBTRACT", froth, 0.5), 0.9)), 0.42, 0.62, 0, 0.95)
    n.set("Base Color", n.blend(col, kit.linear("#fbfff8"), foam))
    n.set("Roughness", n.math("ADD", n.math("MULTIPLY", foam, 0.6), rough))
    n.set("Specular IOR Level", 0.35)
    wave = n.add("Mapping", {"Vector": bent, "Scale": (2.2, 6.5, 0.0)}).outputs[0]
    ripple = n.add("TexNoise", {"Vector": wave, "Scale": 1.7, "Detail": 5}).outputs[0]
    n.set("Normal", n.add("Bump", {"Height": ripple, "Strength": 0.32 * (1 - still), "Distance": 0.12}).outputs[0])
    return m
