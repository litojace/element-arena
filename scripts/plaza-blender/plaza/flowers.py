"""Small flowers in the grass: daisies, buttercups and clover in loose drifts,
away from the paths and from everybody's feet."""
import plazakit  # noqa: F401
import kit
import nature
import numpy as np
from game_view import place
from kinds import LITTLE

DRIFTS = (("#ffffff", "#fdf6ee"), ("#ffd95e", "#ffe88f"), ("#ffb3d0", "#ffd3e4"), ("#ffffff", "#ffe9f2"), ("#bcd0ff", "#dfe7ff"))
EVERY = 24000  # px² of grass to a drift
SUNK = -3.0    # px: their heads sit in the grass, no bare stems


def scatter(where, window, seed=71):
    r = np.random.default_rng(seed)
    x0, x1, y0, y1 = window
    kinds = [[nature.flowers(10 * i + k, tones, "#5f9440", bloom=1.4, many=3, wide=1.5) for k in range(4)] for i, tones in enumerate(DRIFTS)]
    feet = np.array(where.feet())
    for _ in range(int((x1 - x0) * (y1 - y0) / EVERY)):
        x, y, kind = r.uniform(x0, x1), r.uniform(y0, y1), kinds[int(r.integers(len(kinds)))]
        for _ in range(int(r.integers(2, 5))):
            px, py = x + r.normal(0, 24), y + r.normal(0, 13)
            free = float(where.meadow(np.array([px]), np.array([py]))[0]) > 14 and (np.hypot(feet[:, 0] - px, (feet[:, 1] - py) * 1.5) > feet[:, 2] + 12).all()
            if free and where.track(np.array([px]), np.array([py]))[1][0] < 0 and where.pitch(px, py) > 20:
                kit.stand(kind[int(r.integers(4))], [float(v) for v in place(px, py, SUNK)], r.uniform(0.86, 1.12), r.uniform(-0.6, 0.6), index=LITTLE)
