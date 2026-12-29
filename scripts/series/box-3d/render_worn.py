"""The box on the head that wears it, in Blender, from every side.

    python render_worn.py <cameras.json> <asked.json> <folder> [font]

<cameras.json> is draw-views.mts's (the box's sizes). <asked.json> has for each
picture: `turn` of the head and the box, `above` and `far` of the camera,
`foot` (how high the box stands), `ears`, and `box` false to leave that out.
"""

import json
import math
import sys
from pathlib import Path

import bpy
from box_model import BoxModel
from mathutils import Matrix
from PIL import Image
from render_box import PAPER, light, open_scene
from worn_head import WornHead

#: A picture's side, in pixels, what of the rig it shows, and its middle's height.
SIZE, SHOWS, MIDDLE = 560, 92, 62
#: The box's own units in the rig's.
UNIT = 0.5
NUMBER = "8"


def camera(above: float, far: float):
    """Level or a little down, as the figures are drawn, straight at the crown."""
    data = bpy.data.cameras.new("film")
    data.sensor_width, data.clip_end = 36, 1e5
    data.lens = 36 * far / SHOWS
    it = bpy.data.objects.new("film", data)
    a = math.radians(above)
    it.location = (0, -far * math.cos(a), MIDDLE + far * math.sin(a))
    it.rotation_euler = (math.pi / 2 - a, 0, 0)
    bpy.context.scene.collection.objects.link(it)
    bpy.context.scene.camera = it


def picture(asked: dict, sizes: dict, font: str | None, path: Path):
    scene = open_scene(SIZE)
    turned = Matrix.Rotation(math.radians(-asked["turn"]), 4, "Z")
    head = WornHead(asked["ears"])
    head.whole.matrix_world = turned
    if asked.get("box", True):
        box = BoxModel(sizes["box"], sizes["rope"], font, NUMBER)
        up = Matrix.Translation((0, 0, asked["foot"] + box.middle * UNIT))
        tipped = Matrix.Rotation(math.radians(asked.get("tip", 0)), 4, "Y")
        box.whole.matrix_world = up @ tipped @ turned @ Matrix.Scale(UNIT, 4)
    light(0)
    camera(asked["above"], asked["far"])
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
    drawn = Image.open(path)
    paper = Image.new("RGBA", drawn.size, PAPER)
    Image.alpha_composite(paper, drawn).convert("RGB").save(path)


def main(cameras: Path, asked: Path, folder: Path, font: str | None):
    sizes = json.loads(cameras.read_text())
    folder.mkdir(parents=True, exist_ok=True)
    for name, it in json.loads(asked.read_text()).items():
        picture(it, sizes, font, folder / f"{name}.png")
        print(name, flush=True)


if __name__ == "__main__":
    if len(sys.argv) < 4:
        sys.exit("Say cameras.json, what is asked for, and a folder")
    main(*map(Path, sys.argv[1:4]), sys.argv[4] if len(sys.argv) > 4 else None)
