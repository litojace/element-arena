"""Leaves on the ends of twigs: sprays of them, each spray lying in its own
layer. The sun shines through them, and a crown's leaves take the light of the
part of the crown they are in, so that it reads soft and whole."""
import math

import plazakit  # noqa: F401
import kit
import numpy as np
from noise import rgb, to_linear


GOLD, ROSE = (1.08, 1.05, 0.72), (1.10, 0.96, 0.96)   # what light takes on through a leaf, through a petal


def leaf_stuff(name, through, gold):
    """A leaf: matte, and lit from behind it glows `through` its thickness,
    in the color of `gold`."""
    if name in kit.MATERIALS:
        return kit.MATERIALS[name]
    m = kit.D.materials.new(name)
    n = kit.Nodes(m)
    tint = n.add("Attribute", attribute_name="tint").outputs[0]
    face = n.add("BsdfDiffuse", {"Color": tint}).outputs[0]
    behind = n.add("BsdfTranslucent", {"Color": n.blend(tint, (*gold, 1), 1.0, "MULTIPLY")}).outputs[0]
    n.tree.nodes.remove(n.shader)
    both = n.add("MixShader", {0: through, 1: face, 2: behind}).outputs[0]
    n.tree.links.new(both, n.tree.nodes["Material Output"].inputs[0])
    kit.MATERIALS[name] = m
    return m


def unit(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-6)


class Leaf:
    """How one kind's sprays are made: `long` leaves (units), so many to a
    spray, a spray's length, how far a leaf leans off it, how slim a leaf is,
    how much a spray droops and how flat it lies."""

    def __init__(self, long, many, spray, lean=0.9, slim=0.46, droop=0.15, flat=0.7, fold=0.16):
        self.long, self.many, self.spray, self.lean, self.slim, self.droop, self.flat, self.fold = long, many, spray, lean, slim, droop, flat, fold


def sprays(r, tips, ways, outs, tones, how):
    """The leaves of a spray at each tip: `ways` it grows, `outs` the crown's
    own surface there (which the light goes by), `tones` 0 shade to 1 light.
    Gives points, triangles, the way each point is lit and each leaf's tone."""
    n = how.many
    way = unit(ways * (1, 1, 0.45) + r.normal(0, 0.22, ways.shape) - np.array([0, 0, how.droop]))
    lie = unit(np.array([0, 0, how.flat]) + outs * (1 - how.flat) + r.normal(0, 0.16, ways.shape))
    side = unit(np.cross(way, lie))
    lie = np.cross(side, way)
    t = (np.arange(n) + r.uniform(0, 1, (len(tips), n))) / n
    hand = np.where(np.arange(n) % 2, 1.0, -1.0)[None]
    size = r.uniform(*how.long, (len(tips), n)) * (1.08 - 0.45 * t)
    at = tips[:, None] + way[:, None] * (how.spray * (t - 0.42))[..., None] - np.array([0, 0, 1.0]) * (how.droop * how.spray * 0.7 * t ** 2)[..., None]
    at = at + r.normal(0, 0.10 * how.spray, at.shape) * (1, 1, 0.5)
    lean = how.lean * (1.05 - 0.6 * t) * r.uniform(0.7, 1.25, t.shape)
    grow = unit(way[:, None] * np.cos(lean)[..., None] + side[:, None] * (hand * np.sin(lean))[..., None] + r.normal(0, 0.20, at.shape))
    up = unit(lie[:, None] + r.normal(0, 0.28, at.shape))
    across = unit(np.cross(grow, up))
    up = np.cross(across, grow)
    L = size[..., None]
    half, lift = across * L * how.slim * 0.5, up * L * how.fold
    points = np.stack([at, at + grow * L * 0.46 + half + lift * 0.6, at + grow * L, at + grow * L * 0.46 - half + lift * 0.6, at + grow * L * 0.5], -2)
    out = outs[:, None]
    # Turned so that its face looks the way the crown does there.
    flip = (up * out).sum(-1) < 0
    lit = unit(out * 0.80 + np.where(flip[..., None], -up, up) * 0.20)
    first = np.arange(len(tips) * n)[:, None, None] * 5
    tri = np.array([(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)])
    faces = np.where(flip.reshape(-1)[:, None, None], tri[None, :, ::-1], tri[None])
    tone = np.clip(tones[:, None] + r.normal(0, 0.07, t.shape) + 0.16 * (t - 0.5), 0, 1)
    return points.reshape(-1, 3), (first + faces).reshape(-1, 3), np.repeat(lit.reshape(-1, 3), 5, 0), np.repeat(tone.reshape(-1), 5)


def mesh(name, points, faces, lit, tone, greens):
    """The leaves as a mesh; `greens` are the kind's shade, body and light."""
    stops = np.stack([to_linear(rgb(c)) for c in greens])
    petal = stops[1][2] > stops[1][1]
    through = 0.55 if petal else 0.42
    color = np.stack([np.interp(tone, (0, 0.5, 1), stops[:, i]) for i in range(3)], -1)
    me = kit.raw_mesh(name, points, faces, leaf_stuff(f"{'petal' if petal else 'leaf'}{through}", through, ROSE if petal else GOLD), color)
    me.normals_split_custom_set_from_vertices(lit.astype(np.float32).tolist())
    return me
