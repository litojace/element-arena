"""A pit dug in the ground, seen from low in front: its bank, its dark inside
and the stones thrown round it, alone on a see-through picture."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND, THING
from noise import mix, rgb, smooth, to_linear
from vale import palette as P

import world_noise as wn
from standing import earth, faces_of

THROWN = (("#a98660", "#86654a"), ("#c0a07a", "#9c7a58"))


def kept_behind_the_front(camera, x, y, z, lip):
    """The heights, raised where a point would show lower than the bank before
    the pit does at the same place across: the real ground hides those."""
    unit, row, away = camera.seen(x, y, z)
    front = np.sin(np.linspace(0, 2 * np.pi, x.shape[1])) < 0
    order = np.argsort(unit[lip][front])
    edge = np.interp(unit, unit[lip][front][order], row[lip][front][order])
    return np.where(row > edge, camera.eye - (edge - camera.horizon) * away / camera.focal, z)


def dig(camera, unit, away, half_wide, half_long, deep, seed=8, bank=1.0, stones=120, reach=1.5, dark=0.09):
    """Digs it where it shows; `reach` is how far out its earth lies,
    `dark` how far down the last light goes."""
    cx, cy = camera.spot(unit, away)
    size = half_wide / 0.52
    turn = np.linspace(0, 2 * np.pi, 720)
    out = np.concatenate([np.linspace(0.02, 0.94, 60), np.linspace(0.95, reach, 150)])
    a, d = np.meshgrid(turn, out)
    # its rim wanders; the same all the way in and out
    wander = 1 + 0.06 * np.sin(3 * turn + 0.6 + seed) + 0.05 * np.sin(7 * turn + 2) + 0.03 * np.sin(13 * turn + seed)
    x, y = half_wide * d * wander * np.cos(a), half_long * d * wander * np.sin(a)
    at = lambda blob, k, octaves=5: wn.at(x + 40 + seed, y, blob * size, k, octaves)
    mid, fine = at(0.5, 2), at(0.10, 3, 4)
    inside = smooth(1.02, 0.90, d + (fine - 0.5) * 0.06)
    edge = reach - 0.08
    rise = np.exp(-(((d - 1.10) / 0.12) ** 2)) * 0.055 * bank * (0.55 + 0.9 * mid) + smooth(edge, 1.2, d) * 0.012 * fine
    z = rise * size * (1 - inside) - inside * deep * smooth(1.0, 0.72, d) - inside * 0.03 - 0.02
    z = z + (fine - 0.5) * 0.02 * size * smooth(1.45, 1.2, d)
    dug = mix(rgb("#a87c52"), rgb("#8a6040"), smooth(0.35, 0.65, mid))
    col = mix(mix(rgb(P.ROAD), rgb(P.ROAD_LIT), fine), dug, smooth(edge, 1.12, d + (mid - 0.5) * 0.5))
    col = mix(col, rgb("#2a1a17"), smooth(0.0, -dark * size, z))
    lip = int(np.argmin(np.abs(out - 1.22)))
    z = np.where(d < 1.0, kept_behind_the_front(camera, x + cx, y + cy, z, lip), z)
    kit.stand(kit.raw_mesh("pit", np.stack([x + cx, y + cy, z], -1).reshape(-1, 3), faces_of(x.shape), earth(), to_linear(np.clip(col, 0, 1)).reshape(-1, 3)), (0, 0, 0), index=GROUND)
    s = kit.Shape("thrown", 3)
    kinds = [kit.hue(c, second=c2, grain=24, bump=0.5, worn=0.3, vary=0) for c, c2 in THROWN]
    r = np.random.default_rng(seed)
    for k in range(stones):
        t, big = float(r.uniform(0, math.tau)), k < stones * 0.38
        e = float(r.normal(1.05, 0.03) if big else r.uniform(1.1, reach - 0.08)) * float(np.interp(t, turn, wander))
        q = float(r.uniform(0.022, 0.050) if big else r.uniform(0.008, 0.018)) * size ** 0.85
        s.use(kinds[k % 2]).ball((cx + half_wide * e * math.cos(t), cy + half_long * e * math.sin(t), 0.02 * size if big else 0.0), q, (1.25, 1, 0.8), 2, 0.4)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
