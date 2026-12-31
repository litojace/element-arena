"""The canyon's cover: tall stacks of rock and low ones, no two alike. Each
fills its solid footprint from side to side, its foot along the front edge,
and hides no more of a fighter behind it than the first drawing did: a tall
one covers at most 5,260 px of the picture, a low one 2,540."""
from dataclasses import dataclass, replace

import courtkit  # noqa: F401
import bpy
import kit
from kinds import THING
from kit import Shape, hue

from game_view import place
from rock import Beds, Cut, block, chipped, rounded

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


# The three kinds of bed: soft rock the wind has worn, the hard rock that caps
# it, and a boulder. All marks are small beside a bed, or they would fold.
SOFT, HARD, ROUND = "soft", "hard", "round"
CUTS = {
    SOFT: Cut(profile=((0, 0.05), (0.25, 0.008), (0.70, 0.0), (1, 0.035)), lumps=0.030, beds=0.016, cracks=0.032, apart=0.34, chips=0.012, round=0.03, fine=0.009, lip=0.25),
    HARD: Cut(profile=((0, 0.045), (0.35, 0.012), (0.8, 0.0), (1, 0.0)), lumps=0.016, beds=0.010, cracks=0.030, apart=0.30, chips=0.014, dust=0, round=0.010, fine=0.009, lip=0.9, broken=0.028),
    ROUND: Cut(profile=((0, 0.05), (0.18, 0.0), (0.55, 0.012), (0.80, 0.06), (1, 0.15)), lumps=0.035, beds=0.012, cracks=0.030, apart=0.45, chips=0.012, dust=0.05, round=0.05, fine=0.009, lip=0.35),
}


def _bed(name, x0, x1, y0, y1, foot, top, stone, beds, seed, kind):
    """One bed of a stack, from `foot` to `top`."""
    cut = CUTS[kind] if foot == 0 else replace(CUTS[kind], dust=0)
    ring = chipped(x0, y0, x1, y1, 9, seed) if kind == HARD else rounded(x0, y0, x1, y1, 0.62, uneven=0.10, seed=seed)
    return block(name, ring, top, stone, beds, cut, foot=foot, seed=seed)


@dataclass(frozen=True)
class Stack:
    """Beds lying on each other, over a part of the cover's width (0 to 1).
    Each bed: its top in drawn px, how far it draws in on each side, how far
    it leans (px, toward the side the piece turns to), and its kind.
    `back`: how far behind the front edge it stands; `deep`: how deep it is
    (px of ground), if not as deep as the footprint leaves for its height."""
    span: tuple
    beds: tuple
    back: float = 0
    deep: float = 0


# Each piece is a shape of its own. The foot of the first stack lies on the
# front of the footprint and its top on the back of it.
BALANCED = (Stack((0, 1), ((15, 1, 0, SOFT), (25, 11, 0, SOFT), (29, 15, 1, HARD), (43, 20, 2, SOFT), (54, 23, 3, SOFT), (71, 14, 0, HARD)), deep=26),)
TWINS = (
    Stack((0, 0.62), ((15, 0.5, 0, SOFT), (29, 5, 0, SOFT), (33, 7, 0, HARD), (56, 11, 0, SOFT), (71, 4, 0, HARD)), deep=26),
    Stack((0.60, 1), ((11, 0, 0, SOFT), (23, 4, 0, SOFT), (33, 7, 0, SOFT), (42, 3, 0, HARD)), deep=21),
)
PAIR = (
    Stack((0, 0.76), ((31, 0, 0, ROUND),), back=1, deep=25),
    Stack((0.70, 1), ((14, 0, 0, ROUND),), deep=17),
)
LEDGE = (
    Stack((0.20, 1), ((9, 0, 0, SOFT), (15, 5, 0, SOFT), (25, 1, 0, HARD)), back=1, deep=17),
    Stack((0, 0.34), ((13, 0, 0, ROUND),), deep=15),
)
# What broke off and lies at the foot: how far along (0 to 1), how big in px.
CHIPS = {BALANCED: ((0.90, 6), (0.76, 3.5)), TWINS: ((0.08, 4), (0.58, 5)), PAIR: ((0.62, 3.5),), LEDGE: ((0.90, 3), (0.42, 4))}
TALL, LOW = (BALANCED, TWINS), (PAIR, LEDGE)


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
        for k, (up, draw, lean, kind) in enumerate(s.beds):
            lean = -lean if turned else lean
            out.append(_bed(f"{name}-{n}-{k}", x0 + draw + lean, x1 - draw + lean, first - deep + draw * 0.35, first - draw * 0.45,
                            max(0.0, low - 2.5), up, *stones[kind], seed + 10 * n + k, kind))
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
    soft, cap = Beds(P.SMALL), Beds(P.CAP)
    stones = {SOFT: (P.SMALL, soft), ROUND: (P.SMALL, soft), HARD: (P.CAP, cap)}
    out, seen = [], {True: 0, False: 0}
    for i, o in enumerate(layout["cover"]):
        tall = o["h"] > 80
        shapes, n = TALL if tall else LOW, seen[tall]
        seen[tall] += 1
        foot = o["x"], o["y"], o["w"], o["h"]
        out.append(joined(piece(f"cover-{i}", foot, shapes[n % len(shapes)], n % 2 == 1, stones, 31 + 40 * i)))
    return out
