"""The canyon's cover: tall stacks of rock and low ones, no two alike. Each
fills its solid footprint: its foot along the front edge, its top along the
back one."""
from dataclasses import dataclass

import courtkit  # noqa: F401
import bpy
import kit
from kinds import THING
from kit import Shape, hue

from game_view import place
from rock import Beds, Cut, block, rounded

from . import palette as P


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


def _bed(name, x0, x1, y0, y1, foot, top, stone, beds, seed, hard):
    """One bed of a stack: a slab with broken edges, a few shallow cracks down
    its side; the hard ones keep their corners. All its marks are small beside
    the slab, or they would fold into each other."""
    worn = 0.015 if hard else 0.045
    cut = Cut(profile=((0, worn), (0.22, worn * 0.15), (0.70, 0.0), (1, worn * 0.7)), lumps=0.026, beds=0.012, cracks=0.030,
              apart=0.34, chips=0.012, dust=0.05 if foot == 0 else 0.0, round=0.012 if hard else 0.03, fine=0.009, broken=0.028 if hard else 0.0)
    return block(name, rounded(x0, y0, x1, y1, 0.36 if hard else 0.52, uneven=0.10, seed=seed), top, stone, beds, cut, foot=foot, seed=seed)


@dataclass(frozen=True)
class Stack:
    """Beds lying on each other, over a part of the cover's width (0 to 1).
    Each bed: its top in drawn px, how far it draws in on each side, how far
    it leans (px, toward the side the piece turns to), and if it is a hard one.
    `back`: how far behind the front edge it stands; `deep`: how deep it is
    (px of ground), if not as deep as the footprint leaves for its height."""
    span: tuple
    beds: tuple
    back: float = 0
    deep: float = 0


# Each piece is a shape of its own. The foot of the first stack lies on the
# front of the footprint and its top on the back of it.
BALANCED = (Stack((0, 1), ((15, 0.5, 0, False), (20, 5, 0, True), (34, 7, 2, False), (39, 10, 2, True), (50, 13, 2, False), (68, 1, 0, True))),)
TWINS = (
    Stack((0, 0.60), ((19, 0.5, 0, False), (25, 2, 0, True), (47, 4, 0, False), (53, 6, 0, True), (68, 0.5, 0, True))),
    Stack((0.52, 1), ((12, 0, 0, False), (29, 2.5, 0, False), (34, 4.5, 0, True), (43, 5.5, 0, False), (55, 0.5, 0, True)), deep=36),
)
PAIR = (
    Stack((0, 0.68), ((12, 0, 0, False), (17, 4, 0, True), (32, 0.5, 0, True)), back=1),
    Stack((0.65, 1), ((8, 0, 0, False), (17, 1, 0, True)), deep=20),
)
STEPS = (
    Stack((0, 0.52), ((14, 0, 0, False), (20, 2.5, 0, False), (32, 0.5, 0, True)), back=1),
    Stack((0.44, 0.80), ((11, 0, 0, False), (22, 1, 0, True)), deep=31),
    Stack((0.74, 1), ((11, 0, 0, True),), deep=19),
)
# What broke off and lies at the foot: how far along (0 to 1), how big in px.
CHIPS = {BALANCED: ((0.88, 7), (0.72, 4)), TWINS: ((0.10, 5), (0.56, 6), (0.68, 3)), PAIR: ((0.60, 4),), STEPS: ((0.90, 3), (0.36, 4))}
TALL, LOW = (BALANCED, TWINS), (PAIR, STEPS)


def piece(name, foot, shape, turned, stones, seed):
    """One piece of cover on its footprint. `turned`: the shape the other way round."""
    x, y, w, h = foot
    front = y + h - 1
    across = lambda share: x + w * (1 - share if turned else share)
    out = []
    for n, s in enumerate(shape):
        x0, x1 = sorted(across(v) for v in s.span)
        first, low, top = front - s.back, 0.0, s.beds[-1][0]
        deep = s.deep or h - 1 - s.back - top
        for k, (up, draw, lean, hard) in enumerate(s.beds):
            lean = -lean if turned else lean
            out.append(_bed(f"{name}-{n}-{k}", x0 + draw + lean, x1 - draw + lean, first - deep + draw * 0.35, first - draw * 0.45,
                            max(0.0, low - 2.5), up, *stones[hard], seed + 10 * n + k, hard))
            low = up
    return [*out, fallen(f"{name}-foot", [(across(share), front - 1, r) for share, r in CHIPS[shape]])]


def joined(parts):
    """One piece of cover is one thing to hide, show and draw round."""
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts:
        o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    return parts[0]


def cover(layout):
    stones = {False: (P.SMALL, Beds(P.SMALL)), True: (P.CAP, Beds(P.CAP))}
    out, seen = [], {True: 0, False: 0}
    for i, o in enumerate(layout["cover"]):
        tall = o["h"] > 80
        shapes, n = TALL if tall else LOW, seen[tall]
        seen[tall] += 1
        foot = o["x"], o["y"], o["w"], o["h"]
        out.append(joined(piece(f"cover-{i}", foot, shapes[n % len(shapes)], n % 2 == 1, stones, 31 + 40 * i)))
    return out
