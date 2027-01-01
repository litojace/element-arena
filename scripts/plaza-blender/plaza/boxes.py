"""Straight built things given in the game's px. `drawn` places what stands
`back` px behind the foot line by where it is seen, not by how high it is."""
import plazakit  # noqa: F401
import numpy as np
from game_view import DOWN, UNIT, UP, place


def box(s, x, y, up, chamfer=1.0):
    """A box from x0 to x1, y0 to y1 on the ground and up0 to up1 over it;
    `chamfer` px off its edges."""
    mid = place(sum(x) / 2, sum(y) / 2, sum(up) / 2)
    return s.box([float(v) for v in mid], ((x[1] - x[0]) / UNIT, (y[1] - y[0]) / DOWN, (up[1] - up[0]) / UP), chamfer / UNIT)


def spot(x, y, up):
    """The place `up` px over (x, y) on the ground."""
    return tuple(float(v) for v in place(x, y, up))


def drawn(x, py, foot=0.0, back=0.0):
    """The place seen at (x, py), `back` px of ground behind the line `foot`."""
    y = foot - back
    return tuple(float(v) for v in place(x, y, y - py))


def plate(s, x, py, foot=0.0, back=0.0, thick=4.0, chamfer=1.0):
    """An upright plate that fills x0 to x1, py0 to py1 (the picture's px)
    with its face: `thick` px of ground deep behind it."""
    top, low = foot - back - py[0], foot - back - py[1]
    return box(s, x, (foot - back - thick, foot - back), (low, top), chamfer)


def panel(s, x, py, r, foot=0.0, back=0.0, thick=4.0, bevel=1.2, n=7, roof=0.0):
    """An upright plate with round corners (`r` px), its front edge taken off.
    Its thickness hides behind its face; `roof` px more of it are seen, above."""
    a = np.linspace(0, np.pi / 2, n)
    half, tall, mid = (x[1] - x[0]) / 2, (py[1] - py[0]) / 2, ((x[0] + x[1]) / 2, (py[0] + py[1]) / 2)
    r = min(r, half, tall)

    def ring(inset, deep):
        q, out = max(r - inset, 0.1), []
        for k, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
            for b in a + k * np.pi / 2:
                out.append(drawn(mid[0] + sx * (half - r) + q * np.cos(b), mid[1] + sy * (tall - r) + q * np.sin(b), foot, back + deep))
        return out

    far = ring(0, thick)
    if roof:
        far = [(x, y + roof / DOWN, z) for x, y, z in ring(0, bevel)]
    rows = [far, ring(0, bevel), ring(bevel * 0.35, bevel * 0.35), ring(bevel, 0)]
    s.sheet([row + row[:1] for row in rows])
    return s.add(rows[-1], [tuple(range(len(rows[-1])))])


def cut_out(s, points, foot=0.0, back=0.0, thick=1.5):
    """A flat shape standing up, its outline given in the picture's px."""
    n = len(points)
    near, far = ([drawn(x, py, foot, back + deep) for x, py in points] for deep in (0, thick))
    sides = [((i + 1) % n, i, n + i, n + (i + 1) % n) for i in range(n)]
    return s.add(near + far, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + sides)
