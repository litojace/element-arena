"""The evening after the finale: a pond on the grass by the houses, for a King
(plaza-pond: what it changes of the evening's square)."""
import math

import kit
import numpy as np
from kinds import THING, WATER
from noise import mix, rgb, smooth, to_linear
from plaza_hours import EVENING

from . import borrowed, square
from .borrowed import SIZE
from .views import PANEL

from plaza import palette as P
from plaza import pondside

BANK, EDGE = (2900, 720, 250, 65), (2900, 716, 234, 55)   # ovals in the picture: middle, half sizes (backdrops/plaza-fountain.ts)
WET = -0.030                                              # how low the water lies


def oval(shape, a, z=0.0):
    """Where the picture's oval lies on the ground, a point for each angle."""
    x, row, rx, ry = shape
    away = PANEL.focal * (PANEL.eye - z) / (row + ry * np.sin(a) - PANEL.horizon)
    return np.stack(PANEL.spot(x + rx * np.cos(a), away), -1)


def hollow(x, y):
    """About how far outside the water's edge, less than 0 in it."""
    u, row, _ = PANEL.seen(x, y, 0.0)
    return (np.hypot((u - EDGE[0]) / (EDGE[2] + 5), (row - EDGE[1]) / (EDGE[3] + 3)) - 1) * 0.5


def water():
    a = np.linspace(0, math.tau, 161)
    rim = oval(EDGE, a)
    middle = rim[:-1].mean(0)
    k = np.linspace(0.001, 1.04, 50)[:, None, None]
    at = middle + (rim - middle) * k
    deep = mix(rgb(P.POND_SHALLOW), rgb(P.POND_DEEP), smooth(1.0, 0.55, np.broadcast_to(k[..., 0], at.shape[:2])))
    i = np.arange(at.shape[0] * at.shape[1]).reshape(at.shape[:2])
    faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)[:, ::-1]
    points = np.concatenate([at, np.full((*at.shape[:2], 1), WET)], -1).reshape(-1, 3)
    kit.stand(kit.raw_mesh("pond", points, faces, kit.tinted("pond", rough=0.18), to_linear(deep).reshape(-1, 3)), (0, 0, 0), index=WATER)


def bank(count=54):
    """Field stones round it, no two alike, moss on some."""
    r = np.random.default_rng(31)
    s = kit.Shape("pond-bank", 31)
    stuff = [kit.hue(c, second="#9d998c", mottle=0.12, grain=9, bump=0.4, worn=0.35, moss=P.MOSS, mossy=0.35, vary=0) for c in P.BANK]
    fine = np.linspace(0, math.tau, 721)
    outer, inner = oval(BANK, fine), oval(EDGE, fine)
    walked = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(outer, axis=0).T))])
    cuts = np.cumsum(r.uniform(0.7, 1.35, count))
    for a, b in zip(np.concatenate([[0], cuts]) / cuts[-1], cuts / cuts[-1]):
        t = np.interp(walked[-1] * (a + b) / 2, walked, np.arange(721))
        mid = (outer[int(t)] + inner[int(t)]) / 2
        way = outer[min(720, int(t) + 2)] - outer[max(0, int(t) - 2)]
        long, wide = walked[-1] * (b - a) * 0.53, 0.062 * r.uniform(0.85, 1.2)
        turn = math.atan2(way[1], way[0])
        _stone(s.use(stuff[int(r.integers(4))]), mid, turn, long, wide, r)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _stone(s, mid, turn, long, wide, r, high=0.042):
    """A rounded stone: a low dome over an uneven outline."""
    a = np.linspace(0, math.tau, 17)
    bumps = r.uniform(-0.10, 0.10, 6)
    wild = 1 + np.interp(a, np.linspace(0, math.tau, 7), np.append(bumps, bumps[0]))
    c, n = math.cos(turn), math.sin(turn)
    rows = []
    for k, z in ((1.0, -0.06), (1.0, 0.25), (0.93, 0.62), (0.74, 0.90), (0.40, 1.0), (0.01, 1.03)):
        u = np.sign(np.cos(a)) * np.abs(np.cos(a)) ** 0.75 * long * k * wild
        v = np.sign(np.sin(a)) * np.abs(np.sin(a)) ** 0.75 * wide * k * wild
        rows.append([(mid[0] + p * c - q * n, mid[1] + p * n + q * c, z * high) for p, q in zip(u, v)])
    s.sheet(rows)


def growing():
    """Cattails at its far side and two pads: the King needs the middle."""
    for x, row, seed in ((2716, 688, 1), (3098, 690, 2), (3050, 676, 3)):
        borrowed.move(borrowed.made_by(lambda: pondside.reeds(f"reeds:{seed}")), (*PANEL.spot(x, PANEL.away_at(row)), WET), SIZE * 0.62)
    for x, row, key in ((2728, 722, "lily:16:true"), (2764, 742, "lily:18:false"), (3090, 724, "lily:20:false")):
        borrowed.move(borrowed.made_by(lambda: pondside.lily(key)), (*PANEL.spot(x, PANEL.away_at(row)), WET + 0.004), SIZE)


def lay():
    water()
    bank()
    growing()


def build(camera, look_only=False):
    lay()
    square.stand(True, look_only, hollow=hollow)
    EVENING.light()
    return camera
