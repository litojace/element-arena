"""The river's two banks along the north edge, built of stone, and the wooden
footbridges. The water is live: the ground picture is open between the banks
(cut.py), and a bridge is a picture laid over the gap."""
import plazakit  # noqa: F401
import kit
import numpy as np
from kinds import LITTLE, THING

from . import palette as P
from .boxes import box

FAR = (-172, -158)   # the far bank's coping, from and to (y)
FACE = 20            # px of wall under it, down to the water
NEAR = (-8, 1)       # the near bank's coping
SUNK = -60           # px: the ground under the river, out of sight
HALF = 34            # a bridge's deck, half its width


def gap(y):
    """Px from the river and its two copings; below 0 in them."""
    return np.maximum(FAR[0] - y, y - NEAR[1])


def bed(y):
    """Where the ground drops away."""
    return (y > FAR[0] + 6) & (y < NEAR[1] - 4)


def opening(layout):
    """The rows the live water shows through, from and to."""
    return FAR[1] + FACE, NEAR[0]


def stone(i, colors=P.BANK):
    return kit.hue(colors[i % len(colors)], second="#a8a598", mottle=0.08, grain=14, bump=0.16, worn=0.15, vary=0)


def banks(window):
    x0, x1, y0, _ = window
    if y0 > NEAR[1]:
        return
    s = kit.Shape("banks", 7)
    spans = lambda long, shift: [(k, k * long + shift, (k + 1) * long + shift) for k in range(int((x0 - shift) // long), int((x1 - shift) // long) + 1)]
    for k, a, b in spans(46, 0):
        box(s.use(stone(k * 7 % 11)), (a + 0.5, b - 0.5), FAR, (-5, 1.6), 1.2)
    for row, (top, foot) in enumerate(((-5, -12), (-12, -24))):
        for k, a, b in spans(30, 15 * (row % 2)):
            box(s.use(stone((k * 5 + row) % 7, P.WALL if row == 0 else P.WET)), (a + 0.5, b - 0.5), (FAR[1] - 8, FAR[1] - 1.5), (foot, top - 0.5), 1.4)
    for k, a, b in spans(58, 20):
        box(s.use(stone(k * 7 % 11)), (a + 0.5, b - 0.5), NEAR, (-5, 1.6), 1.2)
    return kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def footbridge(_key):
    """`footbridge`: planks over two beams, a railing on either side; its
    near end at the anchor."""
    s = kit.Shape("footbridge", 5)
    y0, y1 = -172, 0
    woods = [kit.hue(c, second=P.WOOD_DARK, wood=True, mottle=0.08, bump=0.22, worn=0, vary=0) for c in P.PLANKS]
    beam = kit.hue(P.WOOD_DARK, second="#4c3222", wood=True, mottle=0.06, bump=0.15, worn=0, vary=0)
    for side in (-1, 1):
        x = side * (HALF - 5)
        box(s.use(beam), (x - 4, x + 4), (y0, y1), (-7, -1), 1)
    n = 18
    for k in range(n):
        a, b = (y0 + (y1 - y0) * (k + d) / n for d in (0, 1))
        box(s.use(woods[k * 5 % len(woods)]), (-HALF + 0.6 * (k % 2), HALF - 0.6 * (k % 3 == 0)), (a + 0.5, b - 0.5), (-1, 2.0), 0.8)
    post = kit.hue(P.WOOD, second=P.WOOD_DARK, wood=True, mottle=0.06, bump=0.12, worn=0, vary=0)
    for side in (-1, 1):
        x = side * (HALF - 1)
        for k, y in enumerate(np.linspace(y0 + 4, y1 - 4, 8)):
            end = k in (0, 7)
            w, tall = (3.4, 34) if end else (2.4, 27)
            box(s.use(post), (x - w, x + w), (y - w, y + w), (-4, tall), 0.8)
            if end:
                box(s.use(beam), (x - w - 1, x + w + 1), (y - w - 1, y + w + 1), (tall, tall + 2.4), 0.8)
        for up, thick in ((26, 2.4), (14, 1.6)):
            box(s.use(post), (x - thick, x + thick), (y0 + 4, y1 - 4), (up - thick, up + thick * 0.6), 0.7)
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)
