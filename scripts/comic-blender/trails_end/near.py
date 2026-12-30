"""What frames the wide shot in front of the cast: a tuft of long grass with a
few flowers at the picture's left foot (backdrops/vale.ts, `vale-near`). Its
roots lie under the frame, so nothing of it is seen to begin.
"""
import math

import trailkit  # noqa: F401
import kit
import model
import numpy as np
from kinds import LITTLE
from noise import mix, rgb, to_linear
from terrain import grass
from vale import palette as P

F = np.float32
AWAY, FOOT = 3.0, 0.12  # how far ahead it grows, and how high its roots lie


def flower(seed, petal, tall):
    """A daisy with a ragged ring of petals that cup a little, on a bent stem."""
    s = kit.Shape("near-flower", seed)
    r, sway = s.rnd, s.rnd.uniform(-0.05, 0.05)
    s.use(kit.hue("#7d9646", second="#5d7a38", worn=0, vary=0.1)).tube([(0, 0, 0), (sway * 0.4, 0, tall * 0.5), (sway, 0, tall)], [0.0055, 0.0045, 0.0035], 6)
    s.use(kit.hue(petal, second=kit_shade(petal), rough=0.95, mottle=0.16, grain=40, worn=0, vary=0.03))
    n = 9
    for i in range(n):
        a = i * kit.TAU / n + r.uniform(-0.08, 0.08)
        long, wide = 0.036 * r.uniform(0.88, 1.1), 0.0105
        rows = []
        for u in (0.15, 0.45, 0.8, 1.0):
            half = wide * math.sin(math.pi * min(0.93, 0.25 + 0.62 * u))
            d, up = long * u, -0.004 - 0.010 * u * u
            rows.append([(sway + d * math.cos(a) - k * half * math.sin(a), up + abs(k) * 0.002, tall + (d * math.sin(a) + k * half * math.cos(a)) * 0.86) for k in (-1, 0, 1)])
        s.sheet(rows, both=True)
    s.use(kit.hue("#e9ae33", second="#c98524", grain=90, bump=0.9, worn=0)).ball((sway, -0.008, tall), 0.0105, (1, 0.6, 0.9), 3, 0.12)
    return s.mesh()


def kit_shade(colour):
    """The same colour a step deeper, for its mottling."""
    return "#" + "".join(f"{int(int(colour[i:i + 2], 16) * 0.84):02x}" for i in (1, 3, 5))


def ear(seed, tall):
    """An ear of wild grass, gone to seed."""
    s = kit.Shape("near-ear", seed)
    lean = s.rnd.uniform(0.02, 0.09)
    line = lambda u: (lean * u * u, 0, tall * u)
    s.use(kit.hue("#a8994a", worn=0)).tube([line(u) for u in (0, 0.3, 0.6, 0.85, 1.0)], [0.004, 0.0036, 0.003, 0.0026, 0.0015], 5)
    s.use(kit.hue("#dcc06a", second="#b8963f", grain=40, worn=0))
    for i in range(21):
        x, y, z = line(0.72 + 0.28 * i / 20)
        side = (-1, 0, 1)[i % 3] * 0.0052 * (1.15 - i / 26)
        s.ball((x + side, y - 0.003 * (i % 2), z), 0.0058 * s.rnd.uniform(0.85, 1.15), (0.6, 0.6, 1.9), 2)
    return s.mesh()


def build(camera, look_only=False):
    r = np.random.default_rng(5)
    n = 330
    unit = np.concatenate([r.normal(210, 120, n // 2), r.normal(420, 150, n - n // 2)])
    unit = np.clip(unit, 20, 700)
    away = AWAY + r.uniform(-0.25, 0.35, n)
    x, y = camera.spot(unit, away)
    # tallest at the frame's edge, down to nothing on the open side
    tall = (0.36 * np.clip(1.12 - (unit - 90) / 720, 0.3, 1)) * r.uniform(0.55, 1.12, n)
    tint = to_linear(mix(rgb(P.GRASS_LOW), rgb(P.GREEN), np.clip(r.normal(0.45, 0.3, n), 0, 1)[None])[0] * 0.95)
    grass("near-grass", np.stack([x, y], -1), np.full(n, FOOT), tall, tint, 6, lean=0.30)
    for i, (u, tall, petal) in enumerate(((128, 0.30, "#fff3e2"), (205, 0.245, "#f2a3b4"), (330, 0.27, "#c9a8e6"), (425, 0.19, "#ffdc72"), (268, 0.20, "#fff3e2"))):
        x, y = camera.spot(u, AWAY - 0.28)
        kit.stand(flower(i, petal, tall), (float(x), float(y), FOOT), index=LITTLE)
    for i, (u, tall) in enumerate(((95, 0.40), (240, 0.43), (300, 0.37), (480, 0.27))):
        x, y = camera.spot(u, AWAY - 0.1)
        kit.stand(ear(i, tall), (float(x), float(y), FOOT), index=LITTLE)
    model.sun()
    model.sky()
    return camera
