"""Still water: it mirrors the sky it faces and whatever stands over it, shows
the sand through its thin edge, and has a line of light where it ends. The
trail maps' water (water.py) is colored by its depth instead: right from above
and for the sea, but a pool seen this low is a mirror.

`reflect_sky` once a scene, after its lights; then `lay` for each sheet.
"""
import trailkit  # noqa: F401
import bpy
import kit
import numpy as np
from kinds import WATER
from noise import smooth

import world_noise as wn
from standing import faces_of

F = np.float32
CLEAR, FULL = 0.004, 0.085  # how deep: the bed still shows, all mirror


def reflect_sky(camera, sky, strength=1.0, band=None):
    """Mirrors see the painter's own sky (paint.Sky), each part at the height
    it is painted at, or from and to the climbs of `band` (up for each unit out)
    for a camera that looks down; the light on everything else stays as it was."""
    world = bpy.context.scene.world
    n = world.node_tree.nodes
    link = world.node_tree.links.new
    plain, out = n["Background"], n["World Output"]
    way = n.new("ShaderNodeSeparateXYZ")
    link(n.new("ShaderNodeTexCoord").outputs["Generated"], way.inputs[0])
    level = n.new("ShaderNodeVectorMath")  # how far it goes for how high it climbs
    level.operation = "LENGTH"
    flat = n.new("ShaderNodeCombineXYZ")
    link(way.outputs["X"], flat.inputs[0])
    link(way.outputs["Y"], flat.inputs[1])
    link(flat.outputs[0], level.inputs[0])
    climb = n.new("ShaderNodeMath")
    climb.operation = "DIVIDE"
    link(way.outputs["Z"], climb.inputs[0])
    link(level.outputs["Value"], climb.inputs[1])
    up = n.new("ShaderNodeMapRange")  # 0 at the horizon, 1 at the picture's top
    up.inputs["From Min"].default_value, up.inputs["From Max"].default_value = band or (0.0, camera.horizon / camera.focal)
    link(climb.outputs[0], up.inputs["Value"])
    ramp = n.new("ShaderNodeValToRGB")
    tones = list(reversed(sky.colours))
    stops = ramp.color_ramp.elements
    while len(stops) < len(tones):
        stops.new(0.5)
    for i, tone in enumerate(tones):
        stops[i].position, stops[i].color = i / (len(tones) - 1), kit.linear(tone)
    link(up.outputs[0], ramp.inputs[0])
    seen = n.new("ShaderNodeBackground")
    seen.inputs[1].default_value = strength
    link(ramp.outputs[0], seen.inputs[0])
    either = n.new("ShaderNodeMixShader")
    link(n.new("ShaderNodeLightPath").outputs["Is Glossy Ray"], either.inputs[0])
    link(plain.outputs[0], either.inputs[1])
    link(seen.outputs[0], either.inputs[2])
    link(either.outputs[0], out.inputs[0])


def rings(x, y, spots):
    """Thin ripples round what stands in it, 0 to 1: `spots` are (x, y, radius)."""
    lines = np.zeros(np.shape(x), F)
    for k, (cx, cy, r) in enumerate(spots):
        d, turn = np.hypot(x - cx, y - cy), np.arctan2(y - cy, x - cx)
        torn = 0.55 + 0.45 * np.sin(turn * 2 + k * 2.1) * np.sin(turn * 3 - k)
        for out, weight in ((1.12, 1.0), (1.9, 0.75), (2.9, 0.45)):
            lines = np.maximum(lines, weight * torn * np.exp(-(((d - r * out) / 0.024) ** 2)))
    return lines


def lay(camera, reach, level, depth, *, lines=None, bed="#b98d86", body=None, light="#fff0d6", name="still-water", rough=0.085, waves=0.075, most=0.94, rows=700, columns=1500):
    """A sheet from reach[0] to reach[1] away. `depth(x, y)`: how deep it is
    there; `lines(x, y)`: ripples and foam that catch the light, 0 to 1; `bed`:
    what the water leaves of the color of the sand under it, or `body`, its own
    color where no bed is built; `waves` breaks the mirror up, `most` is how
    much of a mirror it is where it is deep."""
    away = np.geomspace(*reach, rows)[:, None].astype(F)
    unit = np.broadcast_to(np.linspace(-500, 4100, columns, dtype=F)[None], (rows, columns))
    x, y = camera.spot(unit, away)
    x, y = np.asarray(x, F), np.broadcast_to(np.asarray(y, F), unit.shape)
    caught = lines(x, y) if lines else np.zeros_like(x)
    return over(name, x, y, np.full_like(x, level), depth(x, y), caught, mirror(name, bed, body, light, rough, waves, most))


def over(name, x, y, z, depth, caught, stuff):
    """A sheet of any shape (tables of points, clockwise ring by ring outward
    or row by row), `depth` and `caught` for each of its points; `stuff` is a
    `mirror`."""
    deep = np.clip(np.broadcast_to(depth, x.shape), 0, 1)
    broken = wn.at(x, y, 0.55, 431, 3)
    edge = np.exp(-(((deep - 0.003) / 0.0022) ** 2)) * 0.75 * smooth(0.36, 0.56, broken)
    told = np.stack([deep, np.maximum(caught, edge), np.zeros_like(deep), np.ones_like(deep)], -1).reshape(-1, 4)
    points = np.stack([x, y, z], -1).reshape(-1, 3)
    me = kit.raw_mesh(name, points, faces_of(x.shape), stuff, told.astype(F))
    return kit.stand(me, (0, 0, 0), index=WATER)


def mirror(name, bed="#b98d86", body=None, light="#fff0d6", rough=0.085, waves=0.075, most=0.94):
    """What still water is made of (`lay` says what each is)."""
    m = kit.D.materials.new(name)
    n = kit.Nodes(m)
    tree = m.node_tree
    link = tree.links.new
    told, at = n.add("Attribute", attribute_name="tint"), n.add("NewGeometry").outputs["Position"]
    split = n.add("SeparateColor", {0: told.outputs["Color"]})
    deep, caught = split.outputs[0], split.outputs[1]
    spread = n.add("Mapping", {"Vector": at, "Scale": (0.7, 2.4, 0.0)}).outputs[0]
    ripple = n.add("TexNoise", {"Vector": spread, "Scale": 1.5, "Detail": 2}).outputs[0]
    bump = n.add("Bump", {"Height": ripple, "Strength": waves, "Distance": 0.05}).outputs[0]
    under = ("BsdfDiffuse", body) if body else ("BsdfTransparent", bed)
    through = n.add(under[0], {"Color": kit.linear(under[1])}).outputs[0]
    mirror = n.add("BsdfAnisotropic", {"Color": (0.97, 0.95, 0.96, 1), "Roughness": rough, "Normal": bump}).outputs[0]
    shine = n.add("Emission", {"Color": kit.linear(light), "Strength": 0.9}).outputs[0]
    water = n.add("MixShader", {0: n.ramp(deep, CLEAR, FULL, 0.30, most), 1: through, 2: mirror}).outputs[0]
    whole = n.add("MixShader", {0: n.math("MULTIPLY", caught, 0.75), 1: water, 2: shine}).outputs[0]
    link(whole, next(o for o in tree.nodes if o.type == "OUTPUT_MATERIAL").inputs[0])
    return m
