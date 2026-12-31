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


def pillar(i, x, y, w, h, beds, cap):
    """Soft red beds the wind has narrowed, under a slab that it couldn't."""
    y1, side = y + h - 1, 1 if i % 2 else -1
    deep = h - PILLAR_UP
    waist = ((0, 0.0), (0.10, 0.02), (0.22, 0.065), (0.50, 0.105), (0.62, 0.075), (0.70, 0.12), (0.90, 0.145), (1, 0.10))
    body = Cut(profile=waist, lumps=0.045, beds=0.028, cracks=0.07, apart=0.36, chips=0.016, dust=0.07, round=0.0, fine=0.010)
    slab = Cut(profile=((0, 0.10), (0.30, 0.02), (0.42, 0.0), (1, 0.02)), lumps=0.05, beds=0.014, cracks=0.07, apart=0.45, chips=0.018, dust=0.0, round=0.035, fine=0.010)
    return (
        block(f"pillar-{i}", rounded(x + 3, y1 - deep, x + w - 3, y1, 0.55), PILLAR_UP * 0.80, P.SMALL, beds, body, seed=31 + i),
        block(f"pillar-cap-{i}", rounded(x + 4 + 2 * side, y1 - deep - 1, x + w - 4 + 2 * side, y1 - 2, 0.45), PILLAR_UP - 2, P.CAP, cap, slab, foot=PILLAR_UP * 0.74, seed=61 + i),
        fallen(f"pillar-foot-{i}", ((x + (w - 9 if side > 0 else 9), y1 - 4, 8), (x + (w - 22 if side > 0 else 22), y1 - 2, 4.5))),
    )


def boulder(i, x, y, w, h, beds):
    y1, side = y + h - 1, 1 if i % 2 else -1
    big = Cut(profile=((0, 0.03), (0.2, 0.0), (0.55, 0.01), (0.8, 0.05), (1, 0.12)), lumps=0.05, beds=0.024, cracks=0.08, apart=0.40, chips=0.014, dust=0.05, round=0.06, fine=0.010)
    a, b = (x + 1, x + w - 17) if side > 0 else (x + 17, x + w - 1)
    c, d = (x + w - 26, x + w - 1) if side > 0 else (x + 1, x + 26)
    return (
        block(f"boulder-{i}", rounded(a, y1 - (h - BOULDER_UP), b, y1 - 2, 0.62), BOULDER_UP - 1, P.SMALL, beds, big, seed=91 + i),
        block(f"boulder-low-{i}", rounded(c, y1 - 21, d, y1, 0.66), BOULDER_UP * 0.58, P.SMALL, beds, big, seed=95 + i),
        fallen(f"boulder-foot-{i}", (((a + b) / 2 - 8 * side, y1 - 1, 4.5),)),
    )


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
        out.append(joined(pillar(i, *at, beds, cap) if o["h"] > 80 else boulder(i, *at, beds)))
    return out
