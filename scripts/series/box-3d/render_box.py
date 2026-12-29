"""Blender's own view of the box from every camera that our drawing used, and
how far apart the two put its corners.

    python render_box.py <folder draw-views.mts wrote> [font]

Reads <folder>/cameras.json; writes <folder>/<view>-3d.png and
blender-corners.json, which tests/unit/series-box-view.test.ts holds the drawing
to: copy it here when the box or views.json changes.
"""

import json
import math
import sys
from pathlib import Path

import bpy  # noqa: I001 (mathutils comes with it)
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Vector
from PIL import Image

from box_model import BoxModel, linear

PAPER = "#cdd5de"


def open_scene(size: int):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples, scene.cycles.use_denoising = 48, False
    scene.render.resolution_x = scene.render.resolution_y = size
    scene.render.film_transparent = True
    scene.render.image_settings.color_mode = "RGBA"
    scene.view_settings.view_transform = "Standard"
    world = scene.world = bpy.data.worlds.new("air")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = linear("#ffffff")
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.62
    return scene


def light(roll: float):
    """From above, a little to the left and from our side: from the picture's
    above, so against the picture's own turn."""
    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy, sun.angle = 2.2, 0.2
    it = bpy.data.objects.new("sun", sun)
    toward = Vector((-0.35, -0.56, 0.75))
    toward = Matrix.Rotation(math.radians(roll), 3, "Y").inverted() @ toward
    it.rotation_euler = toward.to_track_quat("Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(it)
    return it


def camera_for(view: dict, focal: float, zoom: float, size: int):
    """The view's words (how high, how far) as a camera, upright up to where the
    drawing's own pitches; its frame's middle on the box's."""
    above, down = math.radians(view["above"]), math.radians(view["down"])
    data = bpy.data.cameras.new("film")
    data.sensor_width, data.clip_end = 36, 1e5
    data.lens = 36 * focal * zoom / size
    data.shift_y = -math.tan(above - down) * focal * zoom / size
    it = bpy.data.objects.new("film", data)
    it.location = (0, -view["far"] * math.cos(above), view["far"] * math.sin(above))
    it.rotation_euler = (math.pi / 2 - down, 0, 0)
    bpy.context.scene.collection.objects.link(it)
    bpy.context.scene.camera = it
    return it


def corners_here(scene, camera, box, view, zoom, size) -> list[dict]:
    """Every corner as Blender's camera sees it, from the box's middle in the
    drawing's units: right and down."""
    found = []
    for corner in view["corners"]:
        x, up, away = corner["spot"]
        seen = world_to_camera_view(
            scene, camera, box.whole.matrix_world @ Vector((x, away, up - box.middle))
        )
        at = ((seen.x - 0.5) * size / zoom, (0.5 - seen.y) * size / zoom)
        found.append({"spot": corner["spot"], "at": [round(v, 3) for v in at]})
    return found


def most_apart(ours: list[dict], view: dict) -> float:
    """The most any corner is off between Blender and the drawing."""
    return max(
        math.dist(mine["at"], [drawn["at"][i] - view["middle"][i] for i in (0, 1)])
        for mine, drawn in zip(ours, view["corners"], strict=True)
    )


def main(folder: Path, font: str | None):
    asked = json.loads((folder / "cameras.json").read_text())
    size, zoom = asked["sheet"]["size"], asked["sheet"]["zoom"]
    measured = {}
    for name, view in asked["views"].items():
        scene = open_scene(size)
        box = BoxModel(asked["box"], asked["rope"], font)
        turned = Matrix.Rotation(math.radians(-view["view"]["turn"]), 4, "Z")
        tipped = Matrix.Rotation(math.radians(view["view"]["tilt"]), 4, "X")
        box.whole.matrix_world = tipped @ turned
        light(view["roll"])
        camera = camera_for(
            {**view["view"], "down": view["camera"]["down"]}, view["camera"]["focal"], zoom, size
        )
        bpy.context.view_layer.update()
        ours = corners_here(scene, camera, box, view, zoom, size)
        measured[name] = {"view": view["view"], "corners": ours}
        path = folder / f"{name}-3d.png"
        scene.render.filepath = str(path)
        bpy.ops.render.render(write_still=True)
        picture = Image.open(path).rotate(-view["roll"], Image.Resampling.BICUBIC)
        paper = Image.new("RGBA", picture.size, PAPER)
        Image.alpha_composite(paper, picture).convert("RGB").save(path)
        print(f"{name}: corners at most {most_apart(ours, view):.3f} units apart", flush=True)
    (folder / "blender-corners.json").write_text(json.dumps(measured))


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit("Say the folder that draw-views.mts wrote")
    main(Path(sys.argv[1]), sys.argv[2] if len(sys.argv) > 2 else None)
