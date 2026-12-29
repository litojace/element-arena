"""The head that wears the box, as a solid (worn.json), and how far its drawing
from the side is really turned: the yaw at which the solid's lenses, eye and
ears are where the drawing has them.

    python worn_head.py
"""

import json
from math import cos, radians, sin
from pathlib import Path

import bpy
import numpy as np
from box_model import paint
from mathutils import Quaternion, Vector

MEASURES = json.loads((Path(__file__).parent / "worn.json").read_text())
FUR, CREAM, BAND, BRASS, GLASS, INK, INNER = (
    *("#f3b53f", "#fbe6bd", "#1f7f9c", "#a8742b"),
    *("#8fe6f5", "#1b1512", "#cdeef0"),
)


def on_skull(x: float, z: float, proud: float = 0.0):
    """A spot on the front of the skull from its middle, and the way out of it."""
    half = np.array(MEASURES["head"]["half"])
    inside = 1 - (x / half[0]) ** 2 - (z / half[2]) ** 2
    if inside < 0:
        raise ValueError(f"({x}, {z}) is not on the skull")
    spot = np.array([x, -half[1] * inside**0.5, z])
    out = spot / half**2
    out /= np.linalg.norm(out)
    return spot + proud * out, out


def seen_at(yaw: float) -> dict[str, float]:
    """How far right of the skull's middle each is seen when the face is turned
    `yaw` degrees to the picture's left."""
    a = radians(yaw)

    def across(spot):
        return spot[0] * cos(a) + spot[1] * sin(a)

    lens, eye = MEASURES["lens"], MEASURES["eye"]
    lenses = [across(on_skull(s * lens["at"][0], lens["at"][1], lens["proud"])[0]) for s in (1, -1)]
    x, y, _ = MEASURES["ear"]["at"]
    return {
        "near lens": lenses[0],
        "far lens": lenses[1],
        "eye": across(on_skull(*eye["at"])[0]),
        "near ear": across((x, y)),
        "far ear": across((-x, y)),
    }


def nearest_yaw(names=None) -> float:
    """The yaw at which those, or all, are nearest to where they are drawn."""
    drawn = MEASURES["drawnFromTheSide"]

    def off(yaw):
        seen = seen_at(yaw)
        return sum((seen[name] - drawn[name]) ** 2 for name in names or drawn)

    return min(np.arange(0, 90.5, 0.5), key=off)


class WornHead:
    """The solid in Blender, all of it hung on `whole`, that stands at the feet."""

    def __init__(self, ears: list[dict]):
        """`ears`: where each one's middle is from the skull's, and its `lean`."""
        self.whole = bpy.data.objects.new("head", None)
        bpy.context.scene.collection.objects.link(self.whole)
        self.middle = np.array(MEASURES["head"]["middle"])
        self.ball("skull", (0, 0, 0), MEASURES["head"]["half"], FUR)
        self.ball("muzzle", MEASURES["muzzle"]["at"], MEASURES["muzzle"]["half"], CREAM)
        self.ball("nose", (0, -33, -4.5), (2.4, 1.8, 1.8), INK)
        self.band()
        for side in (-1, 1):
            self.lens(side)
            self.eye(side)
        for ear in ears:
            self.ear(**ear)

    def ball(self, name, at, half, color, turned=None):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32)
        it = bpy.context.object
        bpy.ops.object.shade_smooth()
        it.name = name
        it.data.materials.append(paint(color))
        it.parent = self.whole
        it.location, it.scale = self.middle + np.array(at), half
        if turned is not None:
            it.rotation_mode = "QUATERNION"
            it.rotation_quaternion = turned
        return it

    def disc(self, name, at, out, half, color):
        turned = Vector(out).to_track_quat("-Y", "Z")
        return self.ball(name, at, (half[0], 0.9, half[1]), color, turned)

    def lens(self, side):
        it = MEASURES["lens"]
        x, z = it["at"]
        spot, out = on_skull(side * x, z, it["proud"])
        self.disc("rim", spot, out, [it["wide"]] * 2, BRASS)
        self.disc("glass", spot + 0.6 * out, out, [it["wide"] * 0.68] * 2, GLASS)

    def eye(self, side):
        it = MEASURES["eye"]
        spot, out = on_skull(side * it["at"][0], it["at"][1], -0.2)
        self.disc("eye", spot, out, it["half"], INK)

    def band(self):
        """Round the skull, a little out of it, higher before than behind."""
        half, steps, rings = np.array(MEASURES["head"]["half"]), 72, 6
        low, high = MEASURES["band"]["low"], MEASURES["band"]["high"]
        spots = []
        for edge in np.linspace(low, high, rings):
            for k in range(steps):
                turn = 2 * np.pi * k / steps
                z = edge - 1.5 * (1 + np.cos(turn)) / 2
                wide = (1 - (z / half[2]) ** 2) ** 0.5 + 0.02
                spots.append((half[0] * wide * np.sin(turn), half[1] * wide * np.cos(turn), z))
        faces = [
            (r + k, r + (k + 1) % steps, r + steps + (k + 1) % steps, r + steps + k)
            for r in range(0, (rings - 1) * steps, steps)
            for k in range(steps)
        ]
        mesh = bpy.data.meshes.new("band")
        mesh.from_pydata([tuple(self.middle + np.array(s)) for s in spots], [], faces)
        mesh.materials.append(paint(BAND))
        it = bpy.data.objects.new("band", mesh)
        bpy.context.scene.collection.objects.link(it)
        it.parent = self.whole

    def ear(self, at, lean=0.0):
        """A flat round ear, leaning out by `lean` degrees."""
        side = 1 if at[0] > 0 else -1
        turned = Quaternion((0, 1, 0), radians(side * lean))
        half = MEASURES["ear"]["half"]
        self.ball(f"ear {side}", at, half, FUR, turned)
        inner = (at[0], at[1] - half[1] * 0.55, at[2])
        self.ball(f"inner ear {side}", inner, (half[0] * 0.66, 2.0, half[2] * 0.68), INNER, turned)


if __name__ == "__main__":
    for name in ("near lens", "far lens", "eye"):
        print(f"{name} alone: {nearest_yaw([name]):.1f} degrees")
    print(f"both ears: {nearest_yaw(['near ear', 'far ear']):.1f} degrees")
    print(f"all of them: {nearest_yaw():.1f} degrees")
