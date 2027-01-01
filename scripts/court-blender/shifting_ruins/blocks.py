"""The block towers: painted wooden blocks, stacked by a child. Each tower is a
table of its blocks, no two alike; together they fill the solid footprint from
side to side, and no block stands higher than the footprint's back edge is
drawn (cut.py checks both)."""
from dataclasses import dataclass

import numpy as np

from . import felt as f
from . import palette as P
from .build import Toy

STEP = 20.0        # px up to a layer, and px down the floor to a row
CUBE, BRICK, ARCH, ROOF, DRUM = "cube", "brick", "arch", "roof", "drum"
WIDTHS = {CUBE: 1, DRUM: 1, BRICK: 2, ARCH: 2, ROOF: 2}


@dataclass(frozen=True)
class Block:
    kind: str
    paint: int
    mark: str = "star"


def c(paint, mark):
    return Block(CUBE, paint, mark)


C, B, S, M, L, O = P.CORAL, P.BUTTER, P.SKY, P.MINT, P.LILAC, P.PEACH
# A tower: its rows from the back to the front, each row its layers from the
# floor up, each layer its blocks from left to right. None: nothing there.
LONG_A = (
    ((c(C, "star"), c(S, "moon"), c(M, "circle"), c(B, "heart")),),
    ((Block(BRICK, S), Block(ARCH, B)), (c(C, "heart"), c(M, "triangle"), Block(ROOF, C))),
)
LONG_B = (
    ((c(L, "moon"), c(B, "star"), c(C, "diamond"), c(S, "circle")),),
    ((Block(ARCH, M), Block(BRICK, L)), (Block(ROOF, S), c(B, "moon"), c(O, "star"))),
)
SHORT_A = (
    ((c(O, "diamond"), c(L, "star")), (c(B, "circle"), c(S, "star"))),
    ((Block(BRICK, M),), (c(L, "star"), c(O, "moon")), (Block(DRUM, S), None)),
)
SHORT_B = (
    ((c(M, "heart"), c(C, "moon")), (c(O, "star"), c(L, "heart"))),
    ((Block(BRICK, C),), (c(S, "diamond"), c(B, "heart")), (None, Block(DRUM, M))),
)
LONG, SHORT = (LONG_A, LONG_B), (SHORT_A, SHORT_B)


def _marked(t, x0, x1, y0, y1, up0, up1, paint, mark):
    """A maple cube with a painted panel and a raised shape on its front and top."""
    wide, edge = x1 - x0, (x1 - x0) * 0.12
    t.use(P.maple()).box(x0, x1, y0, y1, up0, up1, 0.022)
    t.use(P.paint(paint)).box(x0 + edge, x1 - edge, y1 - 1, y1 + 0.5, up0 + edge * 0.76, up1 - edge * 0.76, 0.006)
    mid = (x0 + x1) / 2
    t.use(P.coat(P.CREAM)).front(mark, mid, y1 + 0.9, (up0 + up1) / 2, wide * 0.24, 1.0)
    t.use(P.paint(paint)).box(x0 + edge, x1 - edge, y0 + edge * 0.65, y1 - edge * 0.65, up1 - 1, up1 + 0.45, 0.006)
    t.use(P.coat(P.CREAM)).top(f.put(mark, mid, (y0 + y1) / 2, wide * 0.24), up1 + 0.3, 0.6, 0)


def _brick(t, x0, x1, y0, y1, up0, up1, paint):
    """Two cubes long, painted whole, a cream line and pegs along its face."""
    t.use(P.paint(paint)).box(x0, x1, y0, y1, up0, up1, 0.03)
    mid = (up0 + up1) / 2
    t.use(P.coat(P.CREAM)).box(x0 + 5, x1 - 5, y1 - 1, y1 + 0.35, mid - 1.1, mid + 1.1, 0.004)
    for k in range(3):
        t.use(P.coat(P.CREAM)).disc(x0 + (x1 - x0) * (k + 1) / 4, y1 + 0.8, mid, 3.4, 1.2, 20)
        t.use(P.paint(paint, True)).disc(x0 + (x1 - x0) * (k + 1) / 4, y1 + 1.0, mid, 1.6, 1.0, 14)


def _cut(t, outline, x0, y0, y1, up0, paint, trim=None):
    """A block sawn from a plank: its outline (px across from x0, px up) facing us."""
    (ax, ay, az), (_, by, _) = t.at(x0, y1, up0), t.at(x0, y0, up0)
    ring = [(ax + u / 100, az + v / 76) for u, v in outline]
    t.use(P.paint(paint))
    t.s.slab(ring, ay, by)


def _arch(t, x0, x1, y0, y1, up0, up1, paint):
    wide, tall, r = x1 - x0, up1 - up0, (x1 - x0) * 0.24
    a = np.linspace(0, np.pi, 18)
    hole = [(wide / 2 + r * np.cos(v), r * 0.76 * np.sin(v)) for v in a]
    # Two halves, so that each is a plain outline.
    left = [(0.4, 0), *[(u, v) for u, v in hole[::-1][:9]], (wide / 2, r * 0.76), (wide / 2, tall), (0.4, tall)]
    right = [(wide / 2, tall), (wide / 2, r * 0.76), *[(u, v) for u, v in hole[::-1][9:]], (wide - 0.4, 0), (wide - 0.4, tall)]
    for half in (left, right):
        _cut(t, half, x0, y0, y1, up0, paint)
    t.use(P.coat(P.CREAM)).rod([(x0 + u, y1 + 0.2, up0 + v) for u, v in ((wide / 2 + (r + 3.4) * np.cos(v), (r + 3.4) * 0.76 * np.sin(v)) for v in np.linspace(np.pi - 0.14, 0.14, 18))], 1.0, 8)


def _roof(t, x0, x1, y0, y1, up0, up1, paint):
    wide, tall = x1 - x0, up1 - up0
    _cut(t, [(0.5, 0), (wide - 0.5, 0), (wide - 0.5, 2.5), (wide / 2 + 2, tall), (wide / 2 - 2, tall), (0.5, 2.5)], x0, y0, y1, up0, paint)
    t.use(P.coat(P.CREAM)).disc(x0 + wide / 2, y1 + 0.6, up0 + tall * 0.42, 5.2, 1.2)
    t.use(P.paint(paint, True)).disc(x0 + wide / 2, y1 + 0.9, up0 + tall * 0.42, 3.4, 1.2)


def _drum(t, x0, x1, y0, y1, up0, up1, paint):
    """A turned cylinder standing on end."""
    r, tall = (x1 - x0) / 2 - 1, up1 - up0
    mid = (x0 + x1) / 2, (y0 + y1) / 2
    t.use(P.paint(paint)).turned([(r - 1, 0), (r, 1), (r, tall - 1.4), (r - 1.6, tall)], *mid, up0)
    t.use(P.coat(P.CREAM)).turned([(r + 0.3, tall * 0.42), (r + 0.3, tall * 0.62)], *mid, up0)
    t.use(P.maple()).top(f.oval(*mid, r * 0.66), up0 + tall - 0.3, 0.6, 0.5)


def tower(name, foot, table):
    """Its blocks on the footprint: the front row's faces on the near edge."""
    x, y, w, h = foot
    t, front = Toy(name), y + h - 1.2
    for n, row in enumerate(table[::-1]):
        y1 = front - n * (STEP - 0.4)
        for k, layer in enumerate(row):
            column = 0
            for b in layer:
                wide = WIDTHS[b.kind] if b else 1
                if b:
                    unit = w / sum(WIDTHS[o.kind] if o else 1 for o in layer)
                    put = x + column * unit + 0.3, x + (column + wide) * unit - 0.3, y1 - STEP + 0.8, y1, k * STEP * 0.985, (k + 1) * STEP * 0.985
                    if b.kind == CUBE:
                        _marked(t, *put, b.paint, b.mark)
                    else:
                        {BRICK: _brick, ARCH: _arch, ROOF: _roof, DRUM: _drum}[b.kind](t, *put, b.paint)
                column += wide
    return t.stand()
