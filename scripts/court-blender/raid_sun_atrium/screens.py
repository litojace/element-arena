"""The glass down both sides. The camera never sees the side of a wall, so the
house shows its glass in screens across each aisle, facing us, one behind the
other: two round-headed windows between slim columns, clear below, colored in
their heads. An iron beam along the outside ties one to the next."""
import courtkit  # noqa: F401
import kit
from kinds import SOFT, THING
from marblework import column

from game_view import UP, place

from . import palette as P
from .ground import AISLE
from .stone import bronze, iron, marble, slab, stand
from .window import frame, panes

ROWS = 148, 352, 564, 762    # where each stands, behind the block it rises from
INNER = 17                   # px from the floor to the first column
TALL, BEAM = 104, 110        # a window's height, and where the beam lies


def gleam(s, x, row, half):
    """One still, thin streak across the clear panes: there is glass in them."""
    s.use(kit.hue("#dfe8d8", worn=0, vary=0, mottle=0))
    corner = lambda dx, up: (lambda p: (float(p[0]), float(p[2])))(place(x + dx, row, up))
    y = float(place(x, row, 0)[1]) - 0.01
    for dx, wide in ((-0.45 * half, 4.0), (-0.45 * half + 8, 1.6)):
        s.slab([corner(dx, 10), corner(dx + wide, 10), corner(dx + wide + 22, 52), corner(dx + 22, 52)], y, y + 0.004)


def screen(s, glass, shine, way, row, first):
    edge = lambda out: 800 + way * (800 + out)
    outs = INNER, (INNER + AISLE - 10) / 2, AISLE - 10
    for k in (0, 1):
        x, half = (edge(outs[k]) + edge(outs[k + 1])) / 2, (outs[k + 1] - outs[k]) / 2 - 8
        head = frame(s, x, row, 0, half, TALL)
        panes(glass, *head, first=first + 2 * k)
        gleam(shine, x, row, half)
    for out in outs:
        column(s, *place(edge(out), row, 0), 0.066, BEAM / UP, marble)
    ends = sorted((edge(INNER - 9), edge(AISLE)))
    slab(s, marble(1), ends, (row - 9, row + 9), (BEAM, BEAM + 9), 0.012)
    slab(s, bronze(), ends, (row + 8.5, row + 10.5), (BEAM + 1, BEAM + 3), 0.003)


def build():
    s, glass, shine = (kit.Shape(f"side-{part}") for part in ("screens", "glass", "gleams"))
    for way in (-1, 1):
        for k, row in enumerate(ROWS):
            screen(s, glass, shine, way, row, k)
        x = 800 + way * (800 + AISLE - 10)
        for up in (BEAM + 5, 16):
            s.use(iron()).tube([place(x, ROWS[0], up), place(x, 880, up)], 0.034, 6)
    stand(s)
    # Light goes through glass: it throws no shade on the floor.
    # The pen draws no line round a gleam.
    for part, kind in ((glass, THING), (shine, SOFT)):
        kit.stand(part.mesh(), (0, 0, 0), index=kind).visible_shadow = False
