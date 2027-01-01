"""Small flowers in the grass: daisies, buttercups and clover in loose drifts,
away from the paths and from everybody's feet."""
import plazakit  # noqa: F401
import kit
import nature
import numpy as np
from game_view import place
from kinds import LITTLE

from . import palette as P

DRIFTS = (("#ffffff", "#fdf6ee"), ("#ffd95e", "#ffe88f"), ("#ffb3d0", "#ffd3e4"), ("#ffffff", "#ffe9f2"), ("#bcd0ff", "#dfe7ff"))
EVERY = 24000  # px² of grass to a drift
SUNK = -3.0    # px: their heads sit in the grass, no bare stems


CHEER = 0.35    # how much of a petal shows in the shade too
PARK = 46       # drifts in the park south of the hedge, each of one color


def park(where, window, seed=72):
    """The park's wildflowers, in wide drifts that thin toward their edges."""
    r = np.random.default_rng(seed)
    x0, x1, y0, y1 = window
    (wide, tall), margin = where.layout["size"], where.layout["margin"]
    kinds = [[nature.flowers(400 + 10 * i + k, tones, "#5f9440", bloom=1.15, many=4, wide=1.9, cheer=CHEER) for k in range(3)] for i, tones in enumerate(P.WILD)]
    for d in range(PARK):
        mid, reach = (r.uniform(-margin, wide + margin), r.uniform(tall + 45, tall + margin)), r.uniform(50, 120)
        for _ in range(16):
            a, q, size, turn, kind = r.uniform(0, 6.283), np.sqrt(r.random()) * reach, r.uniform(0.8, 1.1), r.uniform(-0.6, 0.6), int(r.integers(3))
            x, y = mid[0] + np.cos(a) * q, mid[1] + np.sin(a) * q * 0.45
            if x0 < x < x1 and tall + 30 < y < y1 and where.meadow(np.array([x]), np.array([y]))[0] > 10:
                kit.stand(kinds[d % len(kinds)][kind], [float(v) for v in place(x, y, SUNK)], size, turn, index=LITTLE)


def verge(where, window, seed=73):
    """Flowers along the white railing, one cushion every few steps."""
    r = np.random.default_rng(seed)
    kinds = [nature.flowers(500 + i, tones, "#5f9440", bloom=1.4, many=4, wide=1.2, cheer=CHEER) for i, tones in enumerate(P.WILD)]
    x, wide = 14.0, where.layout["size"][0]
    while x < wide:   # the same numbers in every window, as in scatter
        y, kind = r.uniform(72, 94), kinds[int(r.integers(len(kinds)))]
        if window[0] < x < window[1] and window[2] < y and all(abs(x - b) > 50 for b in where.layout["river"]["bridges"]):
            kit.stand(kind, [float(v) for v in place(x, y, SUNK)], 1.0, 0, index=LITTLE)
        x += r.uniform(34, 54)


def scatter(where, window, seed=71):
    """The meadow's drifts. Every window draws the whole map's numbers, so a
    flower stands in the same place in each of two overlapping tiles."""
    r = np.random.default_rng(seed)
    x0, x1, y0, y1 = window
    (wide, tall), margin = where.layout["size"], where.layout["margin"]
    kinds = [[nature.flowers(10 * i + k, tones, "#5f9440", bloom=1.4, many=3, wide=1.5, cheer=CHEER) for k in range(4)] for i, tones in enumerate(DRIFTS)]
    feet = np.array(where.feet())
    for _ in range(int((wide + 2 * margin) * (tall + 2 * margin) / EVERY)):
        x, y, kind = r.uniform(-margin, wide + margin), r.uniform(-margin, tall + margin), kinds[int(r.integers(len(kinds)))]
        for _ in range(int(r.integers(2, 5))):
            px, py, which, size, turn = x + r.normal(0, 24), y + r.normal(0, 13), int(r.integers(4)), r.uniform(0.86, 1.12), r.uniform(-0.6, 0.6)
            if not (x0 < px < x1 and y0 < py < y1):
                continue
            free = float(where.meadow(np.array([px]), np.array([py]))[0]) > 14 and (np.hypot(feet[:, 0] - px, (feet[:, 1] - py) * 1.5) > feet[:, 2] + 12).all()
            if free and where.track(np.array([px]), np.array([py]))[1][0] < 0 and where.pitch(px, py) > 20:
                kit.stand(kind[which], [float(v) for v in place(px, py, SUNK)], size, turn, index=LITTLE)
