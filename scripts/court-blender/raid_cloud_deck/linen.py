"""Soft things: pillows, the sheet's fold, the rolls down both sides and the
blanket that hangs over the bed's foot."""
import math

import courtkit  # noqa: F401
import numpy as np
from noise import smooth

from built import Built, at
from . import palette as P
from . import plan


def spread(s, across, rows, point, flip=False):
    """A cloth through point(u, v), u from -1 to 1 across, v from -1 to 1 up."""
    u, v = np.linspace(-1, 1, across), np.linspace(-1, 1, rows)
    grid = [[at(*point(a, b)) for a in (u[::-1] if flip else u)] for b in v]
    return s.sheet(grid)


def pillow(n, x, foot, half, high, tone):
    """Plump in its middle, its corners drawn out; it leans on what is behind it."""
    s = Built(f"pillow-{n}")
    lean, thick, turn = 0.20, 24, math.sin(n * 2.3) * 0.055

    def body(front):
        def point(u, v):
            # Its sides draw in between the corners.
            w = half * u * (1 - 0.09 * (1 - v * v) * abs(u)) 
            h = high / 2 * (1 + v * (1 - 0.13 * (1 - u * u) * abs(v)))
            fat = thick * (max(0.0, (1 - u ** 4) * (1 - v ** 4)) ** 0.5)
            fat *= 1 - 0.10 * math.exp(-((u * 2.2) ** 2 + ((v - 0.95) * 2.6) ** 2))   # where a head's been
            return x + w * math.cos(turn) - (h - high / 2) * math.sin(turn), foot - lean * h + front * fat * 0.65, h + w * math.sin(turn) * 0.76
        return point
    s.use(P.linen(tone))
    spread(s, 29, 21, body(1))
    spread(s, 29, 21, body(-1), flip=True)
    # Piping round its seam.
    rim = [(u, -1) for u in np.linspace(-1, 1, 15)] + [(1, v) for v in np.linspace(-1, 1, 11)[1:]] + [(u, 1) for u in np.linspace(1, -1, 15)[1:]] + [(-1, v) for v in np.linspace(1, -1, 11)[1:]]
    s.use(P.piping(tone)).rod([body(0)(u, v) for u, v in rim], 2.2, 6)
    s.done()


def pillows():
    for n, one in enumerate(plan.PILLOWS):
        pillow(n, *one)


def fold():
    """The sheet turned down over the blanket: a soft double roll, its lace edge toward us."""
    s, f = Built("fold"), plan.FOLD
    s.use(P.linen(0))
    for dy, r, up in ((-9, f["r"], 8), (3, f["r"] * 0.72, 5)):
        xs = np.linspace(-6, 1606, 60)
        s.tube([at(x, f["y"] + dy + 1.3 * math.sin(x / 61 + dy), up + 1.0 * math.sin(x / 37)) for x in xs], [r / 100 * (0.94 + 0.08 * math.sin(x / 83 + dy)) for x in xs], 14)
    s.done()


def roll(name, x, back, front, tone):
    """A long soft roll, drawn in and tied near both its ends."""
    s, r = Built(name), plan.ROLLS["r"]
    ys = np.linspace(back + 3, front - 3, 46)
    far = np.minimum(ys - ys[0], ys[-1] - ys) / 0.65
    wide = r * (0.30 + 0.70 * np.sqrt(np.clip(far / 26, 0, 1))) * (1 + 0.02 * np.sin(ys / 17))
    s.use(P.linen(tone)).tube([at(x, y, 13) for y in ys], [float(w) / 100 for w in wide], 22)
    s.use(P.piping(tone))
    for y in (back + 20, front - 20):
        ring = [at(x + r * 1.02 * math.cos(t), y, 13 + r * 0.76 * 1.02 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 26)]
        s.tube(ring, 0.020, 6)
    s.done()


def rolls():
    cuts = plan.ROLLS["cuts"]
    for side, x in enumerate((-plan.ROLLS["out"], 1600 + plan.ROLLS["out"])):
        for k, (a, b) in enumerate(zip(cuts, cuts[1:])):
            roll(f"roll-{side}-{k}", x, a, b, (k + side) % 2)


def hanging():
    """The blanket over the bed's foot: its folds open toward the hem."""
    h = plan.HANG
    s = Built("hanging")

    def point(u, v):
        x = 800 + 842 * u
        down = (1 - v) / 2
        hem = h["hem"] + 9 * abs(math.sin(x / 1684 * 11 * math.pi))
        wave = math.sin(x / 31 + 1.4 * math.sin(x / 140)) * 0.6 + math.sin(x / 74 + 2) * 0.4
        return x, h["y"] + h["fold"] * wave * smooth(0.05, 0.9, down) + 5 * math.sin(min(down * 6, math.pi / 2)), h["top"] + (hem - h["top"]) * down

    s.use(P.blanket())
    spread(s, 420, 18, point)
    s.use(P.hem())
    for down, thick in ((0.84, 2.0), (1.0, 3.4)):
        s.rod([tuple(np.add(point(u, 1 - 2 * down), (0, 2, 0))) for u in np.linspace(-1, 1, 420)], thick, 6)
    s.done()
