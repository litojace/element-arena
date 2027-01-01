"""The playroom's floorboards: long straight planks, each with a grain and a
tone of its own, the same plank in every picture that shows it."""
import courtkit  # noqa: F401
import bpy
import kit
import numpy as np
from kinds import GROUND
from noise import rgb, to_linear

from game_view import place

from . import palette as P

WIDE, GAP = 30, 1.5   # px down the floor to a plank, and between two


def _wood():
    """Grain along the plank, moved by the plank's own number (tint's alpha)."""
    m = bpy.data.materials.new("boards")
    n = kit.Nodes(m)
    at, own = n.add("NewGeometry").outputs["Position"], n.add("Attribute", attribute_name="tint")
    move = n.add("CombineXYZ", {0: n.math("MULTIPLY", own.outputs["Alpha"], 37.0), 1: n.math("MULTIPLY", own.outputs["Alpha"], 91.0)}).outputs[0]
    moved = n.add("VectorMath", {0: at, 1: move}, operation="ADD").outputs[0]
    veined = n.add("Mapping", {"Vector": moved, "Scale": (0.55, 9, 1)}).outputs[0]
    vein = n.add("TexNoise", {"Vector": veined, "Scale": 2.6, "Detail": 6, "Distortion": 1.3}).outputs[0]
    fine = n.add("TexNoise", {"Vector": n.add("Mapping", {"Vector": moved, "Scale": (2, 60, 1)}).outputs[0], "Scale": 2.0, "Detail": 3}).outputs[0]
    col = n.add("HueSaturation", {"Color": own.outputs[0], "Value": n.ramp(vein, 0.32, 0.68, 0.89, 1.10)}).outputs[0]
    col = n.add("HueSaturation", {"Color": col, "Value": n.ramp(fine, 0.3, 0.7, 0.93, 1.06)}).outputs[0]
    ao = n.add("AmbientOcclusion", {"Distance": 0.3}, samples=8).outputs["AO"]
    n.set("Base Color", n.blend(col, kit.linear(P.SEAM), n.ramp(ao, 0.85, 0.2, 0, 0.7)))
    n.set("Normal", n.add("Bump", {"Height": vein, "Strength": 0.12, "Distance": 0.02}).outputs[0])
    n.set("Roughness", 0.5)
    n.set("Specular IOR Level", 0.25)
    return m


def planks(x0, x1, y0, y1):
    """Each plank's edges (px), tone and number: by its place in the world."""
    for row in range(int(np.floor(y0 / WIDE)), int(np.ceil(y1 / WIDE))):
        r = np.random.default_rng(7000 + row)
        long = float(r.uniform(430, 720))
        off = float(r.uniform(0, long))
        for k in range(int(np.floor((x0 - off) / long)), int(np.ceil((x1 - off) / long))):
            own = np.random.default_rng((row + 500) * 1000 + k + 500)
            tone = rgb(P.BOARDS[int(own.integers(len(P.BOARDS)))]) * float(own.uniform(0.95, 1.05))
            yield off + k * long, off + (k + 1) * long, row * WIDE, (row + 1) * WIDE, tone, float(own.random())


def lay(window):
    """The planks under a window (px: x0, x1, y0, y1), their tops level at 0."""
    points, faces, tints = [], [], []
    for xa, xb, ya, yb, tone, number in planks(*window):
        k = len(points)
        g = GAP / 2
        for dx, up in ((0, -2.5), (0, -0.7), (1.1, 0)):
            points += [place(x, y, up) for x, y in ((xa + g + dx, yb - g - dx), (xb - g - dx, yb - g - dx), (xb - g - dx, ya + g + dx), (xa + g + dx, ya + g + dx))]
        faces += [(k + j * 4 + i, k + j * 4 + (i + 1) % 4, k + (j + 1) * 4 + (i + 1) % 4, k + (j + 1) * 4 + i) for j in (0, 1) for i in range(4)]
        faces.append((k + 8, k + 9, k + 10, k + 11))
        tints += [(*to_linear(tone), number)] * 12
    me = kit.raw_mesh("boards", np.array(points, float), np.array(faces), _wood(), np.array(tints, np.float32), smooth=False)
    return kit.stand(me, (0, 0, 0), index=GROUND)
