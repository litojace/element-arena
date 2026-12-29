"""What stands in a scene, as plain solids, and its light."""

import json
import math
import subprocess
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector

from eye import world
from people import puppet

HERE = Path(__file__).parent
sys.path += [str(HERE.parent / "puppet"), str(HERE.parent / "box-3d")]
from box_model import BoxModel, linear, paint  # noqa: E402
from shapes import block, drum, ellipsoid, tube  # noqa: E402

GRAY = "#b9b2a8"
#: How wide a cone still is at its top, of its foot.
TIP = 0.08


def open_room(air: float):
    """`air` is how much light comes from everywhere: little, for a hard shadow."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples, scene.cycles.use_denoising = 24, False
    scene.view_settings.view_transform = "Standard"
    sky = scene.world = bpy.data.worlds.new("air")
    sky.use_nodes = True
    shine = sky.node_tree.nodes["Background"].inputs
    shine["Color"].default_value, shine["Strength"].default_value = linear("#dfe6f2"), air
    return scene


def toward_light(light: dict) -> Vector:
    """`aside`: degrees round from straight behind the picture to our right (180 is
    behind us); `up`: degrees over the floor."""
    aside, up = math.radians(light["aside"]), math.radians(light["up"])
    return Vector((math.sin(aside) * math.cos(up), math.cos(aside) * math.cos(up), math.sin(up)))


def shine(light: dict):
    sun = bpy.data.lights.new("light", "SUN")
    sun.energy, sun.angle = light.get("power", 3), math.radians(light.get("soft", 1))
    it = bpy.data.objects.new("light", sun)
    it.rotation_euler = toward_light(light).to_track_quat("Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(it)


def _solid(shape: str, wide: float, deep: float, high: float, hole: float):
    """About its own middle."""
    if shape == "block":
        return block((-wide / 2, -deep / 2, -high / 2), (wide / 2, deep / 2, high / 2))
    if shape == "drum":
        points, faces = drum((0, 0), 1, -high / 2, high / 2)
        return points * (wide / 2, deep / 2, 1), faces
    if shape == "cone":
        points, faces = drum((0, 0), 1, -high / 2, high / 2)
        points[points[:, 2] > 0, :2] *= TIP
        return points * (wide / 2, deep / 2, 1), faces
    if shape == "ball":
        return ellipsoid(Vector(), (wide / 2, deep / 2, high / 2), Matrix.Identity(3))
    if shape == "sheet":
        return _holed(wide / 2, deep / 2, hole)
    raise ValueError(
        f"No solid is called {shape!r}: block, drum, cone, ball, sheet, the box, line or puppet"
    )


def _holed(wide: float, deep: float, hole: float, around: int = 64):
    """Flat, with a round hole in its middle, `hole` across."""
    turn = np.linspace(0, 2 * np.pi, around, endpoint=False)
    circle = np.stack([np.cos(turn), np.sin(turn), np.zeros(around)], axis=1)
    points = np.concatenate([circle * hole / 2, circle * (wide, deep, 0)])
    beside = [(i, (i + 1) % around) for i in range(around)]
    return points, [(i, j, j + around, i + around) for i, j in beside]


def _the_box(number: str):
    """The real one, by the sizes that the drawing has (props/box-size.ts)."""
    asked = "import{BOX,ROPE}from'./props/box-size';console.log(JSON.stringify([BOX,ROPE]))"
    told = subprocess.run(
        ["npx", "tsx", "-e", asked], cwd=HERE.parent, capture_output=True, text=True, check=True
    )
    size, rope = json.loads(told.stdout)
    it = BoxModel(size, rope, None, number)
    return it.whole, (size["half"] * 2, size["deep"], size["tall"] + size["lid"])


def _look(color: str, it: dict):
    """Its paint: `mirror` for ice and still water, `clear` 0 to 1 for glass."""
    if not (it.get("mirror") or it.get("clear")):
        return paint(color)
    own = bpy.data.materials.new(it["name"])
    own.use_nodes = True
    shader = own.node_tree.nodes["Principled BSDF"].inputs
    shader["Base Color"].default_value = linear(color)
    shader["Roughness"].default_value = 0.02
    shader["Metallic"].default_value = it.get("mirror", 0)
    shader["Alpha"].default_value = 1 - it.get("clear", 0)
    return own


def place(it: dict):
    """One thing, its size, and its named spots. `at` its foot's middle, `turn` and `tilt` as the box has them
    (box-view.ts), `roll` clockwise as we see it: about its middle, in degrees."""
    own = {name: Vector((x, -toward, up)) for name, (x, toward, up) in it.get("spots", {}).items()}
    if it["shape"] == "line":
        return _line(it), None, {}
    if it["shape"] == "puppet":
        # (It is turned about the floor under it, not about a middle.)
        thing, on_it = puppet(it)
        size, own = (0, 0, 0), own | on_it
    elif it["shape"] == "the box":
        thing, size = _the_box(str(it.get("number", 10)))
    else:
        size = it["size"]
        points, faces = _solid(it["shape"], *size, it.get("hole", 0))
        mesh = bpy.data.meshes.new(it["name"])
        mesh.from_pydata(points.tolist(), [], faces)
        mesh.materials.append(_look(it.get("color", GRAY), it))
        thing = bpy.data.objects.new(it["name"], mesh)
        bpy.context.scene.collection.objects.link(thing)
    thing.name = it["name"]
    turn, tilt, roll = (math.radians(it.get(way, 0)) for way in ("turn", "tilt", "roll"))
    big = it.get("times", 1)
    turned = (
        Matrix.Rotation(roll, 4, "Y")
        @ Matrix.Rotation(tilt, 4, "X")
        @ Matrix.Rotation(-turn, 4, "Z")
    )
    middle = world(it["at"]) + Vector((0, 0, size[2] * big / 2))
    thing.matrix_world = Matrix.Translation(middle) @ turned @ Matrix.Scale(big, 4)
    if it.get("isImage"):
        thing.matrix_world = Matrix.Scale(-1, 4, (0, 0, 1)) @ thing.matrix_world
    # Counted from its foot's middle in front of us, before it turns.
    lift = Vector((0, 0, -size[2] / 2))
    return thing, size, {name: thing.matrix_world @ (at + lift) for name, at in own.items()}


def _line(it: dict):
    """A tail, a rope, an arm: `along` spots of the room, `thick`."""
    points, faces = tube([world(spot) for spot in it["along"]], it["thick"] / 2)
    mesh = bpy.data.meshes.new(it["name"])
    mesh.from_pydata(points.tolist(), [], faces)
    mesh.materials.append(_look(it.get("color", GRAY), it))
    line = bpy.data.objects.new(it["name"], mesh)
    bpy.context.scene.collection.objects.link(line)
    return line


def corners(thing, size, _spots) -> dict[str, Vector]:
    """Its eight corners in the room: front or back, left or right as its front is
    read, top or foot."""
    named = {}
    for a, x in (("left", -0.5), ("right", 0.5)):
        for b, y in (("front", -0.5), ("back", 0.5)):
            for c, z in (("foot", -0.5), ("top", 0.5)):
                own = Vector((x * size[0], y * size[1], z * size[2]))
                named[f"{b} {a} {c}"] = thing.matrix_world @ own
    return named
