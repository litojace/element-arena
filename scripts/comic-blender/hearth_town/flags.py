"""The village's paving: worn flags in loose courses, no two joints straight."""
import trailkit  # noqa: F401
import kit
from kinds import PAVING
from kit import Shape, hue
from noise import wave
import numpy as np

from paved import stone

TONES = (("#ab968e", "#bfab9f"), ("#948090", "#a893a0"), ("#c0ab9b", "#d2bea9"), ("#a18c94", "#b39d9e"), ("#b59d96", "#c6b0a4"))
JOINT = ("#5c4a55", "#75636a")


def lay(area, course=0.60, long=0.66, seed=31, keep=None, tones=TONES, joint=JOINT):
    """`area`: x0, x1, y0, y1; `keep(x, y)`: leave out what nobody sees;
    `joint`: the earth between them."""
    x0, x1, y0, y1 = area
    s = Shape("hearth-flags", seed)
    paint = [hue(a, second=b, mottle=0.18, grain=14, bump=0.4, worn=0.42, vary=0) for a, b in tones]
    n = round((y1 - y0) / course)
    deep = (y1 - y0) / n
    xs = np.linspace(x0, x1, 400)
    lines = [y0 + deep * j + 0.085 * (wave(xs, seed + j, 2.3) * 2 - 1) for j in range(n + 1)]
    line = lambda j, x: float(np.interp(x, xs, lines[j]))
    for j in range(n):
        x = x0 - long * s.rnd.random()
        lean = s.rnd.uniform(-0.03, 0.03)
        while x < x1:
            e, next_lean = x + long * s.rnd.uniform(0.62, 1.45), s.rnd.uniform(-0.05, 0.05)
            if not keep or keep((x + e) / 2, y0 + deep * (j + 0.5)):
                g = 0.009
                a0, a1, b0, b1 = x + g - lean, x + g + lean, e - g - next_lean, e - g + next_lean
                mid = lambda p, q: (p + q) / 2
                corners = [(a0, line(j, a0) + g), (mid(a0, b0), line(j, mid(a0, b0)) + g), (b0, line(j, b0) + g), (b1, line(j + 1, b1) - g), (mid(a1, b1), line(j + 1, mid(a1, b1)) - g), (a1, line(j + 1, a1) - g)]
                stone(s.use(s.rnd.choice(paint)), corners, s.rnd.uniform(-0.004, 0.004), edge=0.010)
            x, lean = e, next_lean
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    s = Shape("hearth-joints").use(hue(joint[0], second=joint[1], mottle=0.35, grain=40, bump=0.8, worn=0, vary=0))
    s.box(((x0 + x1) / 2, (y0 + y1) / 2, -0.024), (x1 - x0, y1 - y0 + 0.3, 0.03), 0.001)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def grit(spots, seed=170):
    """Bits of basalt that came down the steps: (x, y) and how big."""
    s = Shape("hearth-grit", seed).use(hue("#6a5a70", second="#897890", worn=0.35, vary=0))
    for x, y, r in spots:
        s.ball((x, y, r * 0.35), r, (1.3, 1, 0.75), 1, 0.4)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
