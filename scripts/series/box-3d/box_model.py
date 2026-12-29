"""The box as a real thing in Blender: planks, ropes, bows, a lid of two boards,
its label, tag and number. The measure for our drawing of it, never its picture.

In the drawing's own units (its size comes from props/box-size.ts): x to its
right as its front is read, y away from whoever reads it, z up; its middle is
at the world's middle.
"""

import math
from itertools import pairwise

import bpy
from mathutils import Vector

WOOD, RIM, TOP, FOOT = "#b27a45", "#a56d3a", "#cd985d", "#a8733f"
INSIDE, PAPER, TAG, STAMP, FADED = "#2a1710", "#f4ead5", "#e9c98f", "#c8202f", "#dd8f8c"
INK, CHALK, NAIL = "#1b1512", "#f6f0e2", "#5d3c22"
THICK = 4
GAP = 0.5


def linear(color: str):
    parts = [int(color[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in parts] + [1]


def paint(color: str):
    if color in bpy.data.materials:
        return bpy.data.materials[color]
    it = bpy.data.materials.new(color)
    it.use_nodes = True
    shader = it.node_tree.nodes["Principled BSDF"]
    shader.inputs["Base Color"].default_value = linear(color)
    shader.inputs["Roughness"].default_value = 0.9
    return it


class BoxModel:
    def __init__(self, size: dict, rope: dict, font: str | None, number: str = "10"):
        self.size, self.rope, self.number = size, rope, number
        self.whole = bpy.data.objects.new("box", None)
        bpy.context.scene.collection.objects.link(self.whole)
        self.font = bpy.data.fonts.load(font) if font else None
        self.middle = (size["tall"] + size["lid"]) / 2
        self.near = -size["deep"] / 2
        self.body()
        self.lid()
        for x in rope["at"]:
            self.tie(x)
            self.bow(x)
        self.front()

    def add(self, name, data, color):
        """A thing of one color that turns with the box."""
        data.materials.append(paint(color))
        it = bpy.data.objects.new(name, data)
        bpy.context.scene.collection.objects.link(it)
        it.parent = self.whole
        return it

    def block(self, name, x, y, z, color, bevel=0.5):
        """From where to where along each way, up from the box's foot."""
        spots = [(a, b, c - self.middle) for a in x for b in y for c in z]
        faces = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(spots, [], faces)
        it = self.add(name, mesh, color)
        if bevel:
            edges = it.modifiers.new("edges", "BEVEL")
            edges.width, edges.segments = bevel, 2

    def body(self):
        half, tall = self.size["half"], self.size["tall"]
        near, far = self.near, -self.near
        inside = THICK - 1
        self.block(
            "inside",
            (-half + inside, half - inside),
            (near + inside, far - inside),
            (inside, tall),
            INSIDE,
            0,
        )
        for low, high in ((0, 20), (20, 39), (39, tall)):
            z = (low + (GAP if low else 0), high)
            self.block("front plank", (-half, half), (near, near + THICK), z, WOOD)
            self.block("back plank", (-half, half), (far - THICK, far), z, WOOD)
            for x in ((-half, -half + THICK), (half - THICK, half)):
                self.block("side plank", x, (near + THICK, far - THICK), z, WOOD)
            for side in (-1, 1):
                for y in (near + 3.6, far - 3.6):
                    for up in (low + 6, high - 6):
                        self.nail((side * half, y, up))
        x = (-half + THICK, half - THICK)
        seams = (near + THICK, -22, 0, 22, far - THICK)
        for a, b in pairwise(seams):
            self.block("foot board", x, (a, b - GAP), (0, THICK), FOOT)

    def lid(self):
        out = self.size["half"] + self.size["over"]
        deep = -self.near + self.size["over"]
        low, high = self.size["tall"], self.size["tall"] + self.size["lid"]
        self.block("rim", (-out, out), (-deep, deep), (low, high - 1), RIM)
        for y in ((-deep, -GAP / 2), (GAP / 2, deep)):
            self.block("lid board", (-out, out), y, (high - 1.2, high), TOP)

    def nail(self, at):
        self.ball("nail", at, (0.7, 1.3, 1.3), NAIL)

    def ball(self, name, at, size, color, turned=(0, 0, 0)):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12)
        it = bpy.context.object
        it.name = name
        it.data.materials.append(paint(color))
        it.parent = self.whole
        it.location = (at[0], at[1], at[2] - self.middle)
        it.scale, it.rotation_euler = size, turned

    def tube(self, name, points, thick, color):
        curve = bpy.data.curves.new(name, "CURVE")
        curve.dimensions, curve.bevel_depth, curve.use_fill_caps = "3D", thick / 2, True
        line = curve.splines.new("POLY")
        line.points.add(len(points) - 1)
        for point, (x, y, z) in zip(line.points, points):
            point.co = (x, y, z - self.middle, 1)
        self.add(name, curve, color)

    def tie(self, x):
        """One rope all round, its twists as short dark pieces."""
        out = 1.2
        tall, high = self.size["tall"], self.size["tall"] + self.size["lid"] + out
        near = self.near - out
        edge = near - self.size["over"]
        ring = [(near, 0.8), (near, tall), (edge, tall), (edge, high)]
        ring += [(-y, z) for y, z in reversed(ring)]
        ring.append(ring[0])
        for (y0, z0), (y1, z1) in pairwise(ring):
            a, b = Vector((x, y0, z0)), Vector((x, y1, z1))
            self.tube("rope", [a, b], self.rope["lined"] - 0.4, self.rope["rope"])
            long, twist = (b - a).length, self.rope["twist"]
            for k in range(int(long // twist)):
                c = a.lerp(b, k * twist / long)
                d = a.lerp(b, (k + self.rope["shade"]) * twist / long)
                self.tube("twist", [c, d], self.rope["lined"], self.rope["dark"])

    def bow(self, x):
        y = self.near - self.size["over"] - 2.6
        z = self.size["tall"] + self.size["lid"] - 5
        color = self.rope["rope"]
        for side in (-1, 1):
            turned = (0, side * math.radians(8), 0)
            self.ball("bow", (x + side * 6.4, y, z), (5.4, 1.8, 3.9), color, turned)
            self.tube("bow end", [(x, y, z), (x + side * 5, y - 1.4, z - 9)], 2.4, color)
        self.ball("knot", (x, y - 1, z), (3, 2.4, 3), "#c9a46a")

    def sheet(self, name, outline, lift, color):
        """Something flat on its front: x, and up from its foot."""
        mesh = bpy.data.meshes.new(name)
        spots = [(x, self.near - lift, z - self.middle) for x, z in outline]
        mesh.from_pydata(spots, [], [tuple(range(len(spots)))])
        self.add(name, mesh, color)

    def words(self, what, x, z, size, color, turn=0.0, lean=0.0, wide=1.0):
        text = bpy.data.curves.new(what, "FONT")
        text.body, text.size, text.shear = what, size, lean
        text.align_x, text.align_y = "CENTER", "CENTER"
        if self.font:
            text.font = self.font
        it = self.add(what, text, color)
        it.location = (x, self.near - 0.6, z - self.middle)
        it.rotation_euler = (math.pi / 2, math.radians(-turn), 0)
        it.scale = (wide, 1, 1)

    def front(self):
        """What is written on it, about where the drawing has it. (The stamp is
        plain here: what it hides is never written down.)"""
        label = [(-36.4, 57), (14.4, 57.6), (15.6, 25.6), (10, 22), (-35.4, 21.2)]
        self.sheet("label", label, 0.2, PAPER)
        self.words("DO NOT", -10.8, 52.4, 15, INK, 1.6)
        self.words("OPEN", -10.4, 43, 15, INK, 1.6, wide=1.15)
        self.sheet("stamp", [(-34.6, 37), (12, 40.2), (12.8, 28.6), (-33.6, 25.4)], 0.4, STAMP)
        self.sheet(
            "stamp's middle", [(-33, 35.6), (10.8, 38.6), (11.4, 30.2), (-32.2, 27)], 0.5, FADED
        )
        self.sheet("tag", [(-34, 11), (-29.6, 19), (5.6, 17.6), (5, 2), (-30, 3.2)], 0.3, TAG)
        self.words("to the", -14, 13.8, 9, INK, -3, 0.2, 1.3)
        self.words("last door", -12, 6.8, 9, INK, -3, 0.2, 1.3)
        self.words(self.number, 25.6, 18.5, 58, CHALK, 0, wide=0.75)
