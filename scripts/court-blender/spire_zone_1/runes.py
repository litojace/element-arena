"""The marks let into the ring round the seal: old letters of three strokes
each, never a word of ours."""
import courtkit  # noqa: F401
import numpy as np
from noise import smooth

# Strokes in a box 2 high and 1.2 wide, its middle at 0: (x, y, x, y).
MARKS = (
    ((0, -1, 0, 1), (0, -1, 0.6, -0.4), (0, -0.2, 0.6, 0.4)),
    ((-0.4, -1, -0.4, 1), (0.4, -1, 0.4, 1), (-0.4, -0.3, 0.4, 0.3)),
    ((0, -1, 0, 1), (0, 1, 0.55, 0.4), (0, 1, -0.55, 0.4)),
    ((-0.5, 1, 0.5, -1), (-0.5, -1, 0.5, 1), (0, 0, 0, 0)),
    ((0, -1, 0, 1), (-0.55, -0.45, 0, -1), (0.55, -0.45, 0, -1)),
    ((-0.35, -1, -0.35, 1), (-0.35, -1, 0.45, -0.3), (0.45, -0.3, -0.35, 0.3)),
)
MANY, HIGH, THICK = 20, 10.5, 1.9


def _stroke(a, b, x0, y0, x1, y1):
    dx, dy = x1 - x0, y1 - y0
    t = np.clip(((a - x0) * dx + (b - y0) * dy) / max(dx * dx + dy * dy, 1e-6), 0, 1)
    return np.hypot(a - x0 - t * dx, b - y0 - t * dy)


def runes(rho, turn, middle):
    """1 where a rune is let in, 0 elsewhere. `middle`: the ring's own radius."""
    k = np.floor(turn * MANY)
    a = (turn * MANY - k - 0.5) / MANY * 2 * np.pi * middle / HIGH
    b = (rho - middle) / HIGH
    out = np.zeros(rho.shape, np.float32)
    for n, mark in enumerate(MARKS):
        here = (np.mod(k * 5 + 2, len(MARKS)) == n) & (np.abs(b) < 1.4)
        if here.any():
            near = np.minimum.reduce([_stroke(a, b, *s) for s in mark]) * HIGH
            out = np.where(here, smooth(THICK, THICK - 1.1, near), out)
    return out
