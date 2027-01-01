"""The top of the tallest of the Old Columns, big enough for a whole party:
its capital seen from a little above, the fluted shaft going down."""
import math
from dataclasses import replace

import trailkit  # noqa: F401
import kit
import model
import numpy as np
from kinds import THING
from noise import mix, rgb, smooth, to_linear
from vale import palette as P

import world_noise as wn
from standing import earth, faces_of

from .parts import tufts

AWAY, ABOVE, ROUND = 8.76, 0.94, 2.18
# Where the three stand on it (chapter-1-plan-c.ts): across, away. Their shadows
# are the stone's own, so they tip with it, as the comic's can't.
FEET = ((-1.19, 8.40), (-0.08, 8.40), (1.05, 8.32))


def under_feet(x, y):
    """How dark the stone is under them, 0 to 1: close at the feet, softer to
    the east, away from the sun."""
    dark = np.zeros_like(x)
    for u, v in FEET:
        close = np.hypot((x - u) / 0.40, (y - v) / 0.42)
        cast = np.hypot((x - u - 0.12) / 0.56, (y - v - 0.05) / 0.75)
        dark = np.maximum(dark, np.maximum(0.88 * smooth(1.0, 0.25, close), 0.45 * smooth(1.0, 0.2, cast)))
    return dark


def worn_top(y0):
    """The trodden round of stone, cracked, dust and moss in the cracks."""
    r, a = np.meshgrid(np.linspace(0, 1, 400), np.linspace(0, math.tau, 1400), indexing="ij")
    x, y = (ROUND - 0.002) * r * np.cos(a), (ROUND - 0.002) * r * np.sin(a)
    n = lambda size, k, o=4: wn.at(x, y, size, k, o)
    seam = np.abs(2 * n(1.5, 71, 3) - 1)
    dark = under_feet(x, y + y0)
    crack = smooth(0.030, 0.008, seam) * smooth(0.42, 0.55, n(1.1, 72)) * smooth(0.12, 0.0, dark) * smooth(0.96, 0.90, r)
    col = mix(rgb(P.STONE), rgb(P.STONE_LIT), smooth(0.35, 0.7, n(0.6, 73)))
    col = mix(col, rgb("#a3a35e"), smooth(0.60, 0.74, n(0.5, 74)) * smooth(0.6, 0.95, r) * 0.6)
    col = mix(col, rgb("#7a5b42"), crack * 0.85) * (0.90 + 0.2 * n(0.07, 75, 3)[..., None])
    col = mix(col, rgb("#4c302b"), dark)
    # its edge, drawn: as wide to the eye in front, where we look along the stone, as at the sides
    line = np.hypot(0.006 * np.cos(a), 0.024 * np.sin(a)) / ROUND
    col = mix(col, rgb("#6b4a36"), smooth(1.0, 0.6, np.abs(r - 0.982) / line) * 0.75)
    # it bends down onto the capital's own edge, so that no step shows between the two
    z = (0.02 * (n(0.5, 76) - 0.5) - 0.02 * crack) * smooth(0.96, 0.88, r)
    z = z - np.interp(ROUND * r, (ROUND - 0.06, ROUND - 0.03, ROUND), (0.0, 0.003, 0.027))
    me = kit.raw_mesh("worn-top", np.stack([x, y + y0, z], -1).reshape(-1, 3), faces_of(x.shape), earth(), to_linear(np.clip(col, 0, 1)).reshape(-1, 3))
    kit.stand(me, (0, 0, 0), index=THING)


def build(camera, look_only=False):
    y0 = AWAY
    s = kit.Shape("capital", 9)
    old = kit.painted("capital-stone", P.STONE_LIT, second=P.STONE, moss="#9aa35a", mottle=0.10, grain=22, bump=0.4, worn=0.3, vary=0)
    s.use(old).lathe([(ROUND - 0.12, -0.03), (ROUND - 0.03, -0.006), (ROUND, -0.03), (ROUND + 0.01, -0.06), (ROUND - 0.01, -0.13), (ROUND - 0.05, -0.145), (ROUND - 0.03, -0.17), (ROUND - 0.10, -0.24), (1.62, -0.30), (1.50, -0.36)], 128, wobble=0.004)
    turns = np.linspace(0, math.tau, 24 * 12 + 1)
    flute = lambda t, z: (1.46 + 0.02 * z) * (1 - 0.045 * abs(math.sin(t * 12)) ** 0.7)
    s.sheet([[(flute(t, z) * math.cos(t), flute(t, z) * math.sin(t), z) for t in turns] for z in (-0.30, -0.7, -1.2, -2.4)], smooth=False)
    kit.stand(s.mesh(), (0, y0, 0), index=THING)
    worn_top(y0)
    tufts([(2.06 * math.cos(a), y0 + 2.06 * math.sin(a)) for a in (2.75, 2.9, 3.05, 3.3, 3.45, 5.9, 6.1, 6.2, 0.05, 0.25)], 0.11)
    model.sun()
    model.sky()
    return replace(camera, eye=ABOVE, horizon=100.0)
