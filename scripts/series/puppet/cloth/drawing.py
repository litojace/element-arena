"""A clean line drawing of a garment on its figure: every piece's outline, and
its folds as thinner lines, dark in a fold's bottom and pale on its back.
"""

import tempfile
from dataclasses import dataclass
from pathlib import Path

import bpy
import film_view
import numpy as np
from garment import Garment
from over import what_lies_over
from shapes import Part
from wear import Wearing, Worn

#: The pieces' tints; the figure is left pale, so that the garment is read first.
TINTS = {
    "body": (0.93, 0.62, 0.58),
    "hem": (0.86, 0.45, 0.42),
    "sleeve": (0.97, 0.74, 0.68),
    "cuff": (0.99, 0.87, 0.52),
    "collar": (0.98, 0.80, 0.76),
}
PALE = 0.55
VALLEY, RIDGE = (0.45, 0.13, 0.12), (1.0, 0.95, 0.92)
#: How sharply a surface turns, in radians over a rig unit, before it is drawn as
#: a fold; how far it is evened out first, how close to an outline no fold is
#: drawn, and how long a fold is at least (rig units).
FOLDS, EVENED, CLEAR, SHORTEST = 0.2, 0.42, 0.55, 2.2
#: A net is made finer so often before it is drawn.
FINER = 2


@dataclass
class Seen:
    """Where a picture is taken from, and how many pixels a rig unit is in it."""

    camera: object
    size: tuple
    unit: float


def drawn(it: Wearing, worn: Worn, seen: dict[str, Seen], line: int = 2):
    """A picture of each view, and what covers what in the first of them."""
    # (An upper arm is all in its sleeve; where the net gives way it would show.)
    sleeved = {f"upperArm{side}" for side in worn.sleeves}
    shown = [part for part in worn.figure.parts if part.name not in sleeved]
    parts = [_paled(part) for part in [*shown, *worn.standing]]
    first = len(parts) + 1
    parts += pieces(it, worn)
    film_view.open_scene(parts)
    with tempfile.TemporaryDirectory() as folder:
        scratch = Path(folder) / "seen.exr"
        placed = {name: view.camera() for name, view in seen.items()}
        which = {
            name: film_view.which_parts(placed[name], view.size, scratch)
            for name, view in seen.items()
        }
        name, view = next(iter(seen.items()))
        lies = what_lies_over(parts, first, placed[name], view.size, scratch, which[name])
        _give_off_normals()
        pictures = {}
        for name, view in seen.items():
            normals = film_view.rendered(placed[name], view.size, scratch)[:, :, :3]
            pictures[name] = _inked(normals, which[name], parts, first, view.unit, line)
    return pictures, lies


def _inked(normals, which, parts, first: int, unit: float, line: int) -> np.ndarray:
    picture = film_view.painted(which, parts, line)
    ink = (picture == (np.array(film_view.INK) * 255).astype(np.uint8)).all(2)
    for lines, color in zip(_folds(normals, which, first, unit), (VALLEY, RIDGE), strict=True):
        picture[lines & ~ink] = np.array(color) * 255
    return picture


def pieces(it: Wearing, worn: Worn) -> list[Part]:
    """The garment's pieces as parts, finer than they fell."""
    out = []
    for garment, points in [
        (it.garment, worn.coat),
        *((it.garment.sleeves[side], points) for side, points in worn.sleeves.items()),
    ]:
        points, faces, piece_of = _finer(garment, points)
        for k, name in enumerate(garment.pieces):
            tint = TINTS[name.rstrip("LR")]
            own = [face for face, piece in zip(faces, piece_of, strict=True) if piece == k]
            out.append(Part(name, "coat", tint, points, own))
    return out


def _paled(part: Part) -> Part:
    color = tuple(1 - (1 - c) * PALE for c in part.color)
    return Part(part.name, part.whose, color, part.points, part.faces, part.shared, part.soft)


def _finer(garment: Garment, points: np.ndarray):
    mesh = bpy.data.meshes.new("net")
    mesh.from_pydata(points.tolist(), [], garment.faces)
    mesh.polygons.foreach_set("material_index", garment.piece_of)
    for _ in garment.pieces:
        mesh.materials.append(None)
    net = bpy.data.objects.new("net", mesh)
    bpy.context.scene.collection.objects.link(net)
    net.modifiers.new("finer", "SUBSURF").levels = FINER
    seen = net.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    out = (
        np.array([vertex.co for vertex in seen.vertices]),
        [tuple(face.vertices) for face in seen.polygons],
        [face.material_index for face in seen.polygons],
    )
    bpy.data.objects.remove(net)
    return out


def _give_off_normals():
    """From here on every part gives off which way it faces, seen by the camera."""
    paint = bpy.data.materials.new("faces")
    paint.use_nodes = True
    nodes, links = paint.node_tree.nodes, paint.node_tree.links
    nodes.clear()
    glow, out = nodes.new("ShaderNodeEmission"), nodes.new("ShaderNodeOutputMaterial")
    turned = nodes.new("ShaderNodeVectorTransform")
    turned.vector_type, turned.convert_from, turned.convert_to = "NORMAL", "WORLD", "CAMERA"
    # (Light can't be below nothing: half of each, and a half.)
    halved = nodes.new("ShaderNodeVectorMath")
    halved.operation = "MULTIPLY_ADD"
    halved.inputs[1].default_value = halved.inputs[2].default_value = (0.5, 0.5, 0.5)
    links.new(nodes.new("ShaderNodeNewGeometry").outputs["Normal"], turned.inputs[0])
    links.new(turned.outputs[0], halved.inputs[0])
    links.new(halved.outputs[0], glow.inputs["Color"])
    links.new(glow.outputs[0], out.inputs["Surface"])
    for it in bpy.context.scene.objects:
        if it.type == "MESH":
            it.data.shade_smooth()
            it.data.materials[0] = paint


def _soft(field: np.ndarray, near: float) -> np.ndarray:
    reach = int(3 * near)
    bell = np.exp(-0.5 * (np.arange(-reach, reach + 1) / near) ** 2)
    bell /= bell.sum()
    for axis in (0, 1):
        field = np.apply_along_axis(np.convolve, axis, field, bell, "same")
    return field


def _folds(normals: np.ndarray, which: np.ndarray, first: int, unit: float):
    """Where the garment turns most: in a valley, and on a ridge."""
    right, up = (_soft(normals[:, :, k] * 2 - 1, unit * EVENED) for k in (0, 1))
    down_r, along_r = np.gradient(right, 1 / unit)
    down_u, along_u = np.gradient(up, 1 / unit)
    # How the surface turns as one goes along each way of the picture.
    a, b, c = along_r, (along_u - down_r) / 2, -down_u
    middle, half = (a + c) / 2, np.hypot((a - c) / 2, b)
    inside = which >= first
    for step in range(1, int(unit * CLEAR) + 1):
        # (Not beside an outline: there it turns away from us.)
        for axis in (0, 1):
            for way in (step, -step):
                inside &= np.roll(which, way, axis) == which
    angle = np.arctan2(2 * b, a - c) / 2
    valley = _crests(half - middle, angle + np.pi / 2) & inside
    ridge = _crests(half + middle, angle) & inside
    return tuple(_long_ones(lines, unit * SHORTEST) for lines in (valley, ridge))


def _long_ones(lines: np.ndarray, shortest: float) -> np.ndarray:
    """Without the specks; and two pixels thick."""
    left = set(zip(*np.nonzero(lines), strict=True))
    out = np.zeros_like(lines)
    while left:
        piece = [left.pop()]
        for r, c in piece:
            for near in [(r + i, c + j) for i in (-1, 0, 1) for j in (-1, 0, 1)]:
                if near in left:
                    left.remove(near)
                    piece.append(near)
        if np.ptp(piece, axis=0).max() >= shortest:
            out[tuple(np.transpose(piece))] = True
    out[1:] |= out[:-1]
    out[:, 1:] |= out[:, :-1]
    return out


def _crests(turns: np.ndarray, across: np.ndarray) -> np.ndarray:
    """Thin lines where it turns more than on either side of them."""
    rows, columns = np.indices(turns.shape)
    # (Rows go down where the angle goes up.)
    dx, dy = np.cos(across), -np.sin(across)
    out = turns > FOLDS
    for way in (1.5, -1.5):
        r = (rows + dy * way).round().astype(int).clip(0, turns.shape[0] - 1)
        c = (columns + dx * way).round().astype(int).clip(0, turns.shape[1] - 1)
        out &= turns >= turns[r, c]
    return out
