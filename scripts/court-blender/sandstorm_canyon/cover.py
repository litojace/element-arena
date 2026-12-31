"""The canyon's cover: rock pillars under a hard cap, and low boulders. Each
fills its solid footprint: its foot along the front edge, its top along the
back one."""
import courtkit  # noqa: F401
import bpy
import kit
from kinds import THING
from kit import Shape, hue

from game_view import place
from rock import Beds, Cut, block, rounded

from . import palette as P

PILLAR_UP, BOULDER_UP = 69, 33
def _chip():
    return hue(P.RED.tones[1], second=P.RED.tones[0], grain=16, bump=0.4, worn=0.3, vary=0.12)


def fallen(name, spots):
    """Pieces that broke off, lying at the foot: (x, y, how big in px)."""
    s = Shape(name)
    s.use(_chip())
    for x, y, r in spots:
        px, py, pz = place(x, y, r * 0.35)
        s.ball((float(px), float(py), float(pz)), r / 100, (1.15, 1, 0.85), 3, 0.35)
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _bed(name, x0, x1, y0, y1, foot, top, stone, beds, seed, worn=0.045, sharp=0.62):
    """One bed of a stack: a slab whose edges the wind has rounded, a few
    shallow cracks down its side. All its marks are small beside the slab, or
    they would fold into each other."""
    cut = Cut(profile=((0, worn), (0.22, worn * 0.15), (0.70, 0.0), (1, worn * 0.7)), lumps=0.030, beds=0.010, cracks=0.028,
              apart=0.42, chips=0.010, dust=0.05 if foot == 0 else 0.0, round=0.03, fine=0.009)
    return block(name, rounded(x0, y0, x1, y1, sharp, uneven=0.10, seed=seed), top, stone, beds, cut, foot=foot, seed=seed)


def stack(name, x, w, front, deep, layers, seed):
    """Beds lying on each other, from the ground up. Each layer: (its top in
    drawn px, how far it draws in on each side in px, how far it leans, its
    stone and beds)."""
    out, foot = [], 0.0
    for k, (top, draw, lean, stone, beds) in enumerate(layers):
        out.append(_bed(f"{name}-{k}", x + draw + lean, x + w - draw + lean, front - deep + draw * 0.35, front - draw * 0.45,
                        max(0.0, foot - 2.5), top, stone, beds, seed + k))
        foot = top
    return out


def pillar(i, x, y, w, h, beds, cap):
    """Soft red beds the wind has narrowed, under a slab that it couldn't."""
    front, side = y + h - 1, 1 if i % 2 else -1
    soft, hard = (P.SMALL, beds), (P.CAP, cap)
    return [
        *stack(f"pillar-{i}", x, w, front, h - PILLAR_UP, (
            (17, 0.5, 0, *soft), (23, 4.5, 0, *hard), (37, 5.5, side, *soft), (42, 7.5, side, *hard),
            (53, 9, side, *soft), (PILLAR_UP - 1, 1.5, 0, *hard)), 31 + 10 * i),
        fallen(f"pillar-foot-{i}", ((x + (w - 9 if side > 0 else 9), front - 2, 7), (x + (w - 21 if side > 0 else 21), front - 1, 4))),
    ]


def boulder(i, x, y, w, h, beds, cap):
    """Two low stacks, the smaller one come away from the larger."""
    front, side = y + h - 1, 1 if i % 2 else -1
    soft, hard = (P.SMALL, beds), (P.CAP, cap)
    big, small = w * 0.70, w * 0.36
    at = lambda wide, first: x + 0.5 if first == (side > 0) else x + w - wide - 0.5
    deep = h - BOULDER_UP
    return [
        *stack(f"boulder-{i}", at(big, True), big, front - 1, deep, (
            (13, 0, 0, *soft), (18, 2.5, 0, *hard), (BOULDER_UP - 1, 1.5, 0, *soft)), 91 + 10 * i),
        *stack(f"boulder-low-{i}", at(small, False), small, front, 19, ((9, 0, 0, *soft), (17, 1.5, 0, *hard)), 96 + 10 * i),
        fallen(f"boulder-foot-{i}", ((x + w * (0.55 if side > 0 else 0.45), front, 4),)),
    ]


def joined(parts):
    """One piece of cover is one thing to hide, show and draw round."""
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts:
        o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    return parts[0]


def cover(layout):
    beds, cap = Beds(P.SMALL), Beds(P.CAP)
    out = []
    for i, o in enumerate(layout["cover"]):
        at = o["x"], o["y"], o["w"], o["h"]
        out.append(joined((pillar if o["h"] > 80 else boulder)(i, *at, beds, cap)))
    return out
