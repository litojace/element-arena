"""Today's Spire, the round seven-storey tower of the world map and the Spire
screen, for the comic: the poster's own model (scripts/spire-poster/model.py),
read and never copied, so the tower is one thing wherever it shows. Without
the rock the poster floats it on: here it stands on land, as on the world map.

It faces us (-y), its foot on z = 0. At scale 1 it is 13.05 tall and 4.3
from its middle to its side.
"""
import os
import random
import sys

import trailkit  # noqa: F401  (first: it opens the trail kit)
import bpy
import kit
from kinds import LITTLE, THING

MODEL = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "spire-poster", "model.py")
FLOATING_ROCK = ("crag(0,0", "for a,R,H in((-.5")  # the poster's lines that build it
TETHER = "tube([tuple(Vector(bk)"  # its line that ties Lumiwick's balloon to its terrace
TETHER_GOLD, TETHER_OURS = ",.02,goldM)", ",.027,tether)"  # ours is thicker: it has to be seen small
# The poster's own numbers for what its pen leaves alone: fire, water, glass
# (1) and the stair's rail (2). Here these are little things.
UNLINED = (1, 2)


def retied(line):
    """The balloon's rope, made of what the script finds as `tether`."""
    if not (line.startswith(TETHER) and line.endswith(TETHER_GOLD)):
        return line
    return line.removesuffix(TETHER_GOLD) + TETHER_OURS


def source(tethered=False):
    """The poster's script without its start (ours has begun) and its rock;
    `tethered` if the balloon's rope is of a material of ours."""
    with open(MODEL, encoding="utf8") as f:
        text = f.read()
    helpers, rest = text.split("# ---- materials\n", 1)
    tower, _ = rest.split("# floating bits\n", 1)
    fresh = "bpy.ops.wm.read_factory_settings(use_empty=True)\n"
    if fresh not in helpers:
        raise SystemExit(f"spire_view: {MODEL} no longer starts as it did; look at source()")
    lines = [line for line in tower.split("\n") if not line.startswith(FLOATING_ROCK)]
    if tethered:
        before, lines = lines, [retied(line) for line in lines]
        if before == lines:
            raise SystemExit(f"spire_view: {MODEL} no longer ties the balloon as it did; look at retied()")
    return helpers.replace(fresh, "") + "\n".join(lines)


def rest_on_itself(material, size):
    """Its bricks and mottling lie on the tower wherever it stands, and its
    worn edges and corners shrink with it."""
    nodes, links = material.node_tree.nodes, material.node_tree.links
    for node in list(nodes):
        if node.type == "NEW_GEOMETRY" and node.outputs["Position"].links:
            own = nodes.new("ShaderNodeTexCoord").outputs["Object"]
            for link in list(node.outputs["Position"].links):
                links.new(own, link.to_socket)
        elif node.type == "BEVEL":
            node.inputs["Radius"].default_value *= size
        elif node.type == "AMBIENT_OCCLUSION":
            node.inputs["Distance"].default_value *= size


def joined(parts, name):
    """Many parts as one object, each where it is, its modifiers applied."""
    bpy.ops.object.select_all(action="DESELECT")
    for part in parts:
        part.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.join()
    whole = bpy.context.view_layer.objects.active
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    whole.name = name
    return whole


def stand_tower(at, size, tether=None):
    """Stands it at `at`. What is of one material is one thing to the pen.
    `tether` is what the balloon's rope is made of, if not the poster's gold."""
    before = set(bpy.data.objects)
    dice, asked = random.getstate(), sys.argv
    sys.argv = [MODEL]  # it reads its own options there
    exec(compile(source(tether is not None), MODEL, "exec"), {"__name__": "poster", "tether": tether})
    random.setstate(dice)
    sys.argv = asked
    groups = {}
    for part in [o for o in bpy.data.objects if o not in before]:
        ours = tether is not None and part.data.materials[0] == tether
        kind = LITTLE if ours or part.pass_index in UNLINED else THING
        groups.setdefault((part.data.materials[0].name, kind), []).append(part)
    for material in {name for name, _ in groups}:
        rest_on_itself(bpy.data.materials[material], size)
    whole = []
    for (material, kind), parts in groups.items():
        one = joined(parts, f"spire-{material}-{kind}")
        one.location, one.scale, one.pass_index = at, (size,) * 3, kind
        whole.append(one)
    return whole


def dimmed(whole, much):
    """Everything on it that shines, shining only `much` as strong: flames,
    lanterns, windows, the crystal."""
    for material in {m for o in whole for m in o.data.materials if m}:
        for node in material.node_tree.nodes:
            socket = node.inputs.get("Emission Strength") or (node.inputs.get("Strength") if node.type == "EMISSION" else None)
            if socket:
                socket.default_value *= much
