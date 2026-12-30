"""The hole the first note came up through (a prop the panels place): a pit in
the road's sand, a bank of thrown-up earth and stones round it. As long as it
is, seen this low it shows as a flat oval. Rendered as its picture lies in the
panel (chapters: bottom 5, height 22): rows 657 to 855.
"""
import math

import trailkit  # noqa: F401
import kit
import model
import numpy as np
from kinds import GROUND, THING
from noise import mix, rgb, smooth, to_linear
from vale import palette as P

import world_noise as wn

F = np.float32
UNIT, AWAY = 1800, 7.45
HALF_WIDE, HALF_LONG, DEEP = 0.52, 1.25, 1.3


def hide_below_the_front(cx, cy):
    """The road before the pit, unseen itself: it hides the pit's outer walls,
    which the real road would."""
    from .mid import earth
    turn = np.linspace(np.pi, 2 * np.pi, 90)
    rim = np.stack([cx + 1.25 * HALF_WIDE * np.cos(turn), cy + 1.25 * HALF_LONG * np.sin(turn), np.full(90, -0.045)], -1)
    toward = rim.copy()
    toward[:, 1] = 0.5
    i = np.arange(89)
    faces = np.stack([i, i + 90, i + 91, i + 1], -1)
    o = kit.stand(kit.raw_mesh("road-before", np.concatenate([rim, toward]), faces, earth()), (0, 0, 0), index=0)
    o.is_holdout, o.visible_shadow, o.visible_diffuse = True, False, False


def build(camera, look_only=False):
    cx, cy = camera.spot(UNIT, AWAY)
    turn = np.linspace(0, 2 * np.pi, 720)
    out = np.concatenate([np.linspace(0.02, 0.94, 60), np.linspace(0.95, 1.5, 150)])
    a, d = np.meshgrid(turn, out)
    # its rim wanders; the same all the way in and out
    wander = 1 + 0.10 * np.sin(3 * turn + 0.6) * 0.6 + 0.05 * np.sin(7 * turn + 2) + 0.03 * np.sin(13 * turn)
    x, y = HALF_WIDE * d * wander * np.cos(a), HALF_LONG * d * wander * np.sin(a)
    mid, fine = wn.at(x + 40, y, 0.5, 2), wn.at(x + 40, y, 0.10, 3, 4)
    inside = smooth(1.02, 0.90, d + (fine - 0.5) * 0.06)
    bank = np.exp(-(((d - 1.10) / 0.12) ** 2)) * 0.055 * (0.55 + 0.9 * mid) + smooth(1.42, 1.2, d) * 0.012 * fine
    z = bank * (1 - inside) - inside * DEEP * smooth(1.0, 0.72, d) - inside * 0.03 - 0.02
    z = z + (fine - 0.5) * 0.02 * smooth(1.45, 1.2, d)
    sand = mix(rgb(P.ROAD), rgb(P.ROAD_LIT), fine)
    dug = mix(rgb("#a87c52"), rgb("#8a6040"), smooth(0.35, 0.65, mid))
    col = mix(sand, dug, smooth(1.42, 1.12, d + (mid - 0.5) * 0.5))
    col = mix(col, rgb("#4a2f25"), smooth(-0.02, -0.38, z))
    i = np.arange(x.size).reshape(x.shape)
    faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    from .mid import earth
    kit.stand(kit.raw_mesh("pit", np.stack([x + cx, y + cy, z], -1).reshape(-1, 3), faces, earth(), to_linear(np.clip(col, 0, 1)).reshape(-1, 3)), (0, 0, 0), index=GROUND)
    hide_below_the_front(cx, cy)
    s = kit.Shape("thrown", 3)
    stones = [kit.hue("#a98660", second="#86654a", grain=24, bump=0.5, worn=0.3, vary=0), kit.hue("#c0a07a", second="#9c7a58", grain=24, bump=0.5, worn=0.3, vary=0)]
    r = np.random.default_rng(8)
    for k in range(120):
        t = float(r.uniform(0, math.tau))
        big = k < 46
        e = float(r.normal(1.05, 0.03) if big else r.uniform(1.1, 1.42)) * float(np.interp(t, turn, wander))
        q = float(r.uniform(0.022, 0.050) if big else r.uniform(0.008, 0.018))
        s.use(stones[k % 2]).ball((cx + HALF_WIDE * e * math.cos(t), cy + HALF_LONG * e * math.sin(t), 0.02 if big else 0.0), q, (1.25, 1, 0.8), 2, 0.4)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    model.sun()
    model.sky()
    return camera
