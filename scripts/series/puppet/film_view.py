"""The film's camera in 3D, and what it sees.

Each room of the film is drawn from one eye (`places.json`): a thing at the
place's own `plane` line of feet is drawn at its true size, and one further off
smaller by that much. So a spot in the picture and how far it is from that
plane are a place in the world, and back again.
"""

import json
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector

FRAME = (1080, 1920)
#: A champion's height in rig units.
TALL = 85
PLACES = json.loads((Path(__file__).parent / "places.json").read_text())
INK = (0.13, 0.08, 0.06)
PAPER = (0.80, 0.83, 0.87)
#: How many times smaller than the film's frame a picture is rendered.
SMALLER = 2


class FilmView:
    """Coordinates are the place's own drawing units, as in the film's code."""

    def __init__(self, place: str, camera: dict):
        self.place = PLACES[place]
        self.eye = self.place["eye"]
        self.focal = self.place["focal"]
        #: How high the eye is over the ground of that plane.
        self.high = self.place["plane"] - self.eye[1]
        #: A champion's rig unit in the world, at the size the place gives it.
        self.true = self.place["tall"] * self.high / TALL
        if "middle" in camera:
            # (In rig units: what it looks at, across and up, and how wide.)
            x, up = camera["middle"]
            self.x, self.y = self.film(self.room((x, 0, up)))
            self.zoom = FRAME[0] / (camera["wide"] * self.true)
        else:
            self.x, self.y, self.zoom = camera["x"], camera["y"], camera["zoom"]

    def world(self, spot, depth: float) -> Vector:
        """The place seen at `spot`, `depth` behind the plane (below 0: nearer)."""
        far = (self.focal + depth) / self.focal
        return Vector(
            (
                self.eye[0] + (spot[0] - self.eye[0]) * far,
                depth,
                self.high - (spot[1] - self.eye[1]) * far,
            )
        )

    def room(self, spot) -> Vector:
        """A place in rig units: to the right of the eye, behind the plane, up."""
        return Vector((self.eye[0], 0, 0)) + Vector(spot) * self.true

    def spot(self, it: dict) -> Vector:
        """Either way a pose may say where something is."""
        return self.room(it["room"]) if "room" in it else self.world(it["film"], it["depth"])

    def film(self, at: Vector) -> tuple[float, float]:
        near = self.focal / (self.focal + at.y)
        return (
            self.eye[0] + (at.x - self.eye[0]) * near,
            self.eye[1] + (self.high - at.z) * near,
        )

    def pixel(self, at: Vector) -> tuple[float, float]:
        return self.pixel_of(self.film(at))

    def pixel_of(self, drawn) -> tuple[float, float]:
        """Of a spot in the place's own drawing units."""
        x, y = drawn
        return (
            FRAME[0] / 2 + (x - self.x) * self.zoom,
            FRAME[1] / 2 + (y - self.y) * self.zoom,
        )

    def unit_at(self, depth: float) -> float:
        """A champion's rig unit in the world, drawn `1` big at that depth."""
        return (self.focal + depth) / self.focal

    def camera(self):
        at = Vector((self.eye[0], -self.focal, self.high))
        return lens_camera(at, self.focal * self.zoom, self.pixel_of(self.eye), FRAME)


def lens_camera(at: Vector, focal: float, middle, size):
    """Level, from `at` straight away from us: `focal` pixels to a unit, one unit
    off, with its own height and side at `middle` in a picture of that size."""
    data = bpy.data.cameras.new("film")
    data.sensor_fit, data.sensor_width = "HORIZONTAL", 36
    data.lens = 36 * focal / size[0]
    data.shift_x = (size[0] / 2 - middle[0]) / size[0]
    data.shift_y = (middle[1] - size[1] / 2) / size[0]
    data.clip_end = 1e5
    return _placed(data, at, Vector((0, 1, 0)), Vector((0, 0, 1)))


def flat_camera(middle: Vector, wide: float, toward: str):
    """Straight down, the film's camera at the picture's foot; or level, from
    the scene's right, left, front or back."""
    data = bpy.data.cameras.new(toward)
    data.type, data.ortho_scale, data.clip_end = "ORTHO", wide, 1e5
    looks, up = {
        "above": (Vector((0, 0, -1)), Vector((0, 1, 0))),
        "right": (Vector((-1, 0, 0)), Vector((0, 0, 1))),
        "left": (Vector((1, 0, 0)), Vector((0, 0, 1))),
        "front": (Vector((0, 1, 0)), Vector((0, 0, 1))),
        "back": (Vector((0, -1, 0)), Vector((0, 0, 1))),
    }[toward]
    return _placed(data, middle - looks * 5000, looks, up)


def _placed(data, at: Vector, looks: Vector, up: Vector):
    camera = bpy.data.objects.new(data.name, data)
    turned = Matrix((looks.cross(up), up, -looks)).transposed()
    camera.matrix_world = Matrix.Translation(at) @ turned.to_4x4()
    bpy.context.scene.collection.objects.link(camera)
    return camera


def leave_out(names: set[str], out: bool = True):
    """From here on those parts are not seen; or are again."""
    for it in bpy.context.scene.objects:
        if it.name.split(".")[-1] in names:
            it.hide_render = out


def open_scene(parts):
    """Every part as a mesh of one plain color, whatever the light."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for number, part in enumerate(parts, start=1):
        mesh = bpy.data.meshes.new(part.id)
        mesh.from_pydata(part.points.tolist(), [], part.faces)
        paint = bpy.data.materials.new(part.id)
        paint.use_nodes = True
        nodes, links = paint.node_tree.nodes, paint.node_tree.links
        nodes.clear()
        glow = nodes.new("ShaderNodeEmission")
        # (Its number, not its color: read back below, whole.)
        glow.inputs["Color"].default_value = (number, 0, 0, 1)
        out = nodes.new("ShaderNodeOutputMaterial")
        links.new(glow.outputs["Emission"], out.inputs["Surface"])
        mesh.materials.append(paint)
        it = bpy.data.objects.new(part.id, mesh)
        bpy.context.scene.collection.objects.link(it)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 1
    scene.cycles.use_denoising = False
    scene.cycles.pixel_filter_type, scene.cycles.filter_width = "BOX", 0.01
    scene.cycles.max_bounces = 0
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = "OPEN_EXR"
    scene.render.image_settings.color_depth = "32"


def rendered(camera, size, scratch: Path) -> np.ndarray:
    """What the materials give off, for every pixel: red, green, blue, there."""
    scene = bpy.context.scene
    scene.camera = camera
    scene.render.resolution_x, scene.render.resolution_y = size
    scene.render.filepath = str(scratch)
    bpy.ops.render.render(write_still=True)
    image = bpy.data.images.load(str(scratch))
    seen = np.empty(size[0] * size[1] * 4, dtype=np.float32)
    image.pixels.foreach_get(seen)
    bpy.data.images.remove(image)
    scratch.unlink()
    return seen.reshape(size[1], size[0], 4)[::-1]


def which_parts(camera, size, scratch: Path) -> np.ndarray:
    """For every pixel, the number of the part it shows; 0 for none."""
    return np.rint(rendered(camera, size, scratch)[:, :, 0]).astype(int)


def painted(which: np.ndarray, parts, line: int = 2, things=None) -> np.ndarray:
    """Flat colors, and ink wherever one part ends before another. `things`: by a
    part's number, the thing it is of, where some are one with no line between."""
    colors = np.array([PAPER] + [part.color for part in parts])
    picture = colors[which]
    ends = np.zeros(which.shape, bool)
    of = which if things is None else np.asarray(things)[which]
    for step in range(1, line + 1):
        ends[:, step:] |= of[:, step:] != of[:, :-step]
        ends[step:, :] |= of[step:, :] != of[:-step, :]
    picture[ends] = INK
    return (picture * 255).astype(np.uint8)
