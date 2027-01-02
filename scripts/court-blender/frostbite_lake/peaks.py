"""The mountains behind the wood: summits with a spur running down toward us,
lit on one side and blue on the other, and a paler range behind them."""
import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND
from noise import mix, rgb, smooth

import world_noise as wn
from game_view import place

from . import palette as P
from . import skins

F = np.float32
FROM, TO = -860, 2460
# Each range: where its foot is (px), how deep it is, how high its land lies
# (drawn px), how high its summits stand, how far apart, how pale it is,
# and how low its gaps come.
NEAR = dict(foot=-80, deep=26, low=24, high=(52, 92), apart=265, pale=0.0, least=8, seed=3)
HILLS = dict(foot=-76, deep=16, low=22, high=(26, 46), apart=120, pale=0.12, least=20, seed=5)
FAR = dict(foot=-112, deep=22, low=14, high=(80, 120), apart=205, pale=0.45, least=0, seed=8)


def _linear(c):
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def _form(x, t, r):
    """How high the range stands at x and how far up its slope (0 to 1)."""
    rnd = np.random.default_rng(r["seed"])
    n = lambda wide, k, o: wn.at(x, t * 120, wide, 760 + r["seed"] * 5 + k, o) - 0.5
    bent = x + n(70, 1, 3) * 44 + n(22, 2, 2) * 10
    high = np.zeros_like(x)
    at = FROM - 100.0
    while at < TO + 200:
        top = float(rnd.uniform(*r["high"]))
        half, lean = top * float(rnd.uniform(1.5, 1.9)), float(rnd.uniform(-46, 46))
        spur = np.abs(bent - at - lean * (1 - t)) / half
        high = np.maximum(high, top * (1 - spur - 0.72 * (1 - t)))
        at += r["apart"] * float(rnd.uniform(0.55, 1.25))
    folds = np.abs(n(46, 3, 4)) * 2
    return np.maximum(high, r["least"]) + 7 * t * (0.5 - folds) + 3 * n(15, 4, 3)


def _range(name, r):
    x, t = np.meshgrid(np.arange(FROM, TO, 2.5, dtype=F), np.linspace(0, 1, 64, dtype=F))
    high = _form(x, t, r)
    y = r["foot"] - r["deep"] * t
    up = r["low"] + high * smooth(0, 0.08, t)
    steep = np.abs(np.gradient(high, axis=1)) / 2.5
    n = lambda wide, k, o: wn.at(x, y - up, wide, 790 + r["seed"] + k, o)
    share = np.clip(high / 92, 0, 1)
    rock = smooth(0.50, 0.60, n(30, 1, 4) + 0.10 * smooth(0.5, 0.9, steep) - 0.16 * smooth(0.55, 0.95, share)) * smooth(0.05, 0.2, share)
    colour = mix(rgb(P.PEAK), rgb(P.PEAK_LIT), 0.35 + 0.65 * share)
    colour = mix(colour, rgb(P.PEAK_ROCK), rock * 0.62)
    colour = mix(colour, rgb("#d3daea"), r["pale"])
    i = np.arange(x.size).reshape(x.shape)
    faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    mesh = kit.raw_mesh(name, np.stack(place(x, y, up), -1).reshape(-1, 3), faces, skins.ground(), _linear(colour).reshape(-1, 3))
    kit.stand(mesh, (0, 0, 0), index=GROUND)


def build():
    _range("foothills", HILLS)
    _range("peaks-near", NEAR)
    _range("peaks-far", FAR)
