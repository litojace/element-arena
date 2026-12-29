"""The film's camera, and where a spot of the room lands in its picture.

A spot is [across, toward, up] as in engine/perspective.ts: across from the eye's
middle, toward us from the place's own plane, up from the floor. In Blender's
world that is x, -y, z.
"""

import math

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

#: The film's picture, in pixels.
FRAME = (1080, 1920)
#: How many times smaller it is rendered.
SMALLER = 2
#: A picture's middle for a camera that is given by where it looks.
MIDDLE = {"x": FRAME[0] / 2, "y": FRAME[1] / 2, "zoom": 1}
WIDE = 36


def world(spot) -> Vector:
    across, toward, up = spot
    return Vector((across, -toward, up))


class Eye:
    """Either a set's own eye, level: `x`, `y`, `foot`, `far` as in its art file.
    Or a free one, `far` its focal length, looking `to` a spot: `at` another; or
    `off` so far, `above` degrees over it and `aside` degrees round to our right."""

    def __init__(self, eye: dict, camera: dict | None):
        self.camera = camera or MIDDLE
        self.far = eye["far"]
        if "to" in eye:
            self.x, self.y = MIDDLE["x"], MIDDLE["y"]
            self.at = world(eye["at"]) if "at" in eye else self._round(eye)
            looks = world(eye["to"]) - self.at
            if looks.length < 1e-6:
                raise ValueError(f"The eye looks at where it is: {eye}")
        else:
            self.x, self.y = eye["x"], eye["y"]
            self.at = Vector((0, -self.far, eye["foot"] - self.y))
            looks = Vector((0, 1, 0))
        self.looks = looks.normalized()
        self.seer = self._place(looks)

    @staticmethod
    def _round(eye: dict) -> Vector:
        above, aside = math.radians(eye["above"]), math.radians(eye.get("aside", 0))
        way = Vector(
            (math.sin(aside) * math.cos(above), -math.cos(aside) * math.cos(above), math.sin(above))
        )
        return world(eye["to"]) + way * eye["off"]

    def _place(self, looks: Vector):
        data = bpy.data.cameras.new("film")
        data.sensor_fit, data.sensor_width, data.clip_end = "HORIZONTAL", WIDE, 1e6
        zoom = self.camera["zoom"]
        data.lens = WIDE * self.far * zoom / FRAME[0]
        data.shift_x = (self.camera["x"] - self.x) * zoom / FRAME[0]
        data.shift_y = (self.y - self.camera["y"]) * zoom / FRAME[0]
        it = bpy.data.objects.new("film", data)
        it.location = self.at
        it.rotation_euler = looks.to_track_quat("-Z", "Y").to_euler()
        scene = bpy.context.scene
        # (What lands where depends on the picture's shape: before any measuring.)
        scene.render.resolution_x, scene.render.resolution_y = (n // SMALLER for n in FRAME)
        scene.collection.objects.link(it)
        scene.camera = it
        return it

    def pixel(self, at: Vector) -> tuple[float, float] | None:
        """In the film's picture; none for what is behind the eye."""
        seen = world_to_camera_view(bpy.context.scene, self.seer, at)
        if seen.z <= 0:
            return None
        return seen.x * FRAME[0], (1 - seen.y) * FRAME[1]

    def film(self, at: Vector) -> list[float] | None:
        """In the place's own drawing units, as the film's code counts them."""
        pixel = self.pixel(at)
        if pixel is None:
            return None
        zoom = self.camera["zoom"]
        middle = (self.camera["x"], self.camera["y"])
        return [round(middle[i] + (pixel[i] - FRAME[i] / 2) / zoom, 1) for i in (0, 1)]

    @staticmethod
    def is_in_picture(pixel) -> bool:
        return pixel is not None and all(0 <= pixel[i] <= FRAME[i] for i in (0, 1))
