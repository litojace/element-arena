"""The glass down both sides. The camera never sees the side of a wall, so the
house shows its glass in screens across each aisle, facing us, one behind the
other: two round-headed windows from the outer column to a marble pier on the
beds' line. The pier has a colored window of its own, for it is all of a screen
that shows from the middle of the floor."""
import courtkit  # noqa: F401
import kit
from kinds import SOFT, THING
from marblework import column

from game_view import UP, place

from . import palette as P
from .ground import AISLE, SCREENS
from .stone import bronze, marble, shaded, slab, stand
from .window import frame, gleam, lancet, panes

PIER = 8, 54                 # where a pier's sides are, px out from the floor
TALL, BEAM = 104, 110        # a window's height, and where the beam lies


def edge(way, out):
    return 800 + way * (800 + out)


def pier(s, glass, way, row):
    ends = sorted(edge(way, out) for out in PIER)
    a, b = ends
    slab(s, shaded(deep=True), (a - 2, b + 2), (row - 20, row + 11), (0, 13), 0.014)
    slab(s, marble(0), (a + 1, b - 1), (row - 18, row + 8), (12, BEAM + 4), 0.014)
    lancet(s, glass, (a + b) / 2, row + 8.5, 20, 14, 78)
    slab(s, marble(2), (a - 3, b + 3), (row - 21, row + 12), (BEAM + 3, BEAM + 12), 0.02)


def screen(s, glass, shine, way, row, first):
    outs = PIER[1], (PIER[1] + AISLE - 10) / 2, AISLE - 10
    for k in (0, 1):
        x, half = (edge(way, outs[k]) + edge(way, outs[k + 1])) / 2, (outs[k + 1] - outs[k]) / 2 - 8
        panes(glass, *frame(s, x, row, 0, half, TALL), first=first + 2 * k)
        gleam(shine, x, row, half)
    for out in outs[1:]:
        column(s, *place(edge(way, out), row, 0), 0.066, BEAM / UP, marble)
    ends = sorted((edge(way, PIER[1] - 2), edge(way, AISLE)))
    slab(s, marble(1), ends, (row - 9, row + 9), (BEAM, BEAM + 9), 0.012)
    slab(s, bronze(), ends, (row + 8.5, row + 10.5), (BEAM + 1, BEAM + 3), 0.003)
    pier(s, glass, way, row)


def curb(s, way):
    """The aisle's outer edge: a low marble curb, stone by stone."""
    ends = sorted((edge(way, AISLE - 15), edge(way, AISLE - 1)))
    rows = [*range(4, 884, 88), 884]
    for far, near in zip(rows, rows[1:]):
        slab(s, shaded(), ends, (far + 0.3, near - 0.3), (0, 7), 0.01)
        slab(s, marble(0), ends, (far + 0.3, near - 0.3), (6, 11), 0.014)


def build():
    s, glass, shine = (kit.Shape(f"side-{part}") for part in ("screens", "glass", "gleams"))
    for way in (-1, 1):
        curb(s, way)
        for k, row in enumerate(SCREENS):
            screen(s, glass, shine, way, row, k)
    stand(s)
    # Light goes through glass: it throws no shade on the floor. The pen draws
    # no line round a gleam.
    for part, kind in ((glass, THING), (shine, SOFT)):
        kit.stand(part.mesh(), (0, 0, 0), index=kind).visible_shadow = False
