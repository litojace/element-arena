"""The fences that close the map: a white railing along the river with a pair
of gate posts at each footbridge, and a picket fence before the south
garden. Nobody stands behind either, so both are part of the ground."""
import plazakit  # noqa: F401
import kit
from game_view import DOWN, UNIT, UP, place
from kinds import LITTLE

from . import palette as P
from .boxes import box, plate

RAILING = 102       # the white railing's foot line
PICKETS = 30        # px south of the gate line: the picket fence's foot
BRIDGE_ROOM, GATE_ROOM = 30, 72   # how far each is open on either side


def paint(color, **how):
    return kit.hue(color, **{"rough": 0.5, "mottle": 0.03, "bump": 0.04, "worn": 0, "vary": 0, **how})


def spans(ends, middles, room):
    """What is left of a line when it opens `room` px round each middle."""
    a, out = ends[0], []
    for m in sorted(middles):
        out.append((a, m - room))
        a = m + room
    return out + [(a, ends[1])]


def railing(s, layout, x0, x1):
    white, shade = paint("#fbf8f1", glow=0.16), paint("#e9e3d6", glow=0.10)
    bridges, wide = layout["river"]["bridges"], layout["size"][0]
    for x in range(8, wide, 28):
        if x0 < x < x1 and all(abs(x - b) >= BRIDGE_ROOM + 8 for b in bridges):
            box(s.use(white), (x - 2.6, x + 2.6), (RAILING - 4, RAILING), (0, 27), 0.7)
            box(s.use(shade), (x - 3.6, x + 3.6), (RAILING - 5, RAILING + 1), (27, 29.4), 0.7)
    for a, b in spans((0, wide), bridges, BRIDGE_ROOM + 6):
        a, b = max(a, x0), min(b, x1)
        if a < b:
            for up, half in ((23, 1.9), (11, 1.5)):
                box(s.use(white), (a, b), (RAILING - 3, RAILING + 0.6), (up - half, up + half), 0.7)
    for b in bridges:
        for side in (-1, 1):
            x = b + side * 34
            if x0 < x < x1:
                box(s.use(paint(P.WOOD, second=P.WOOD_DARK, wood=True, glow=0.16)), (x - 5, x + 5), (RAILING - 9, RAILING + 1), (0, 36), 1.2)
                box(s.use(paint(P.WOOD_DARK)), (x - 6.4, x + 6.4), (RAILING - 10.4, RAILING + 2.4), (36, 39), 1.0)
                s.use(paint(P.GILT, rough=0.3)).ball([float(v) for v in place(x, RAILING - 4, 43)], 0.052, (1, 1, 1), 3)


def pickets(s, layout, x0, x1):
    gate, foot = layout["gate"], layout["gate"]["y"] + PICKETS
    face, rail = (paint(c, second=P.FENCE_DARK, wood=True, mottle=0.06, bump=0.14, glow=0.16) for c in P.FENCE)
    deep = 3 / DOWN
    for k, x in enumerate(range(10, layout["size"][0], 30)):
        if not (x0 < x < x1) or abs(x - gate["x"]) < GATE_ROOM:
            continue
        tall = 29 + (k * 7 % 3) * 0.7
        left, right, y = x / UNIT, (x + 10) / UNIT, -foot / DOWN
        s.use(face).slab([(left, 0), (right, 0), (right, (tall - 6) / UP), ((left + right) / 2, tall / UP), (left, (tall - 6) / UP)], y, y + deep)
    for a, b in spans((0, layout["size"][0]), [gate["x"]], GATE_ROOM):
        a, b = max(a, x0), min(b, x1)
        if a < b:
            for py in (12, 23):
                plate(s.use(rail), (a, b), (gate["y"] + py - 1.9, gate["y"] + py + 1.9), foot + 2.2, 0, 2.2, 0.7)
    for side in (-1, 1):
        x = gate["x"] + side * (GATE_ROOM + 1)
        if x0 < x < x1:
            box(s.use(rail), (x - 5.5, x + 5.5), (foot - 7, foot + 3), (0, 34), 1.2)
            box(s.use(paint(P.FENCE_DARK)), (x - 7, x + 7), (foot - 8.4, foot + 4.4), (34, 37), 1.0)


def stand(layout, window):
    x0, x1, y0, y1 = window
    s = kit.Shape("fences", 3)
    if y0 < RAILING:
        railing(s, layout, x0, x1)
    if y1 > layout["gate"]["y"]:
        pickets(s, layout, x0, x1)
    return kit.stand(s.mesh(), (0, 0, 0), index=LITTLE) if s.v else None
