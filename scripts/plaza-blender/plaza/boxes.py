"""Straight built things given in the game's px. `drawn` places what stands
`back` px behind the foot line by where it is seen, not by how high it is."""
import plazakit  # noqa: F401
from game_view import DOWN, UNIT, UP, place


def box(s, x, y, up, chamfer=1.0):
    """A box from x0 to x1, y0 to y1 on the ground and up0 to up1 over it;
    `chamfer` px off its edges."""
    mid = place(sum(x) / 2, sum(y) / 2, sum(up) / 2)
    return s.box([float(v) for v in mid], ((x[1] - x[0]) / UNIT, (y[1] - y[0]) / DOWN, (up[1] - up[0]) / UP), chamfer / UNIT)


def drawn(x, py, foot=0.0, back=0.0):
    """The place seen at (x, py), `back` px of ground behind the line `foot`."""
    y = foot - back
    return tuple(float(v) for v in place(x, y, y - py))


def plate(s, x, py, foot=0.0, back=0.0, thick=4.0, chamfer=1.0):
    """An upright plate that fills x0 to x1, py0 to py1 (the picture's px)
    with its face: `thick` px of ground deep behind it."""
    top, low = foot - back - py[0], foot - back - py[1]
    return box(s, x, (foot - back - thick, foot - back), (low, top), chamfer)
