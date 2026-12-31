"""The wall from inside the court, close to us: its coping, whoever looks over
it, and the blocks under it (shallows-rim-front)."""
import math

import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import hue
from shallows.stonework import ruin

from paved import lengths
from shallows_dusk import dusk

from .views import PANEL

FACE = 2.4                       # how far away the coping's face is
TOP, HIGH, DEEP = 0.545, 0.078, 0.34
WEED = ("#5f8747", "#7ba458", "#48703f")


def coping(s, stones):
    for a, b in lengths(s.rnd, -1.7, 1.7, 0.31, (0.85, 1.15)):
        s.use(s.rnd.choice(stones)).box(((a + b) / 2, FACE + DEEP / 2 + s.rnd.uniform(-0.004, 0.004), TOP - HIGH / 2 + s.rnd.uniform(-0.003, 0.003)), (b - a - 0.007, DEEP, HIGH), 0.010, (s.rnd.uniform(-0.008, 0.008), 0, 0))


def blocks(s, stones):
    for j in range(2):
        z = TOP - HIGH - 0.15 * (j + 0.5)
        for a, b in lengths(s.rnd, -1.7, 1.7, 0.24, (0.75, 1.3)):
            s.use(s.rnd.choice(stones)).box(((a + b) / 2, FACE + 0.045 + 0.13 + s.rnd.uniform(-0.004, 0.004), z), (b - a - 0.007, 0.26, 0.143), 0.009)
    s.use(hue("#4d3f4a", worn=0, vary=0)).box((0, FACE + 0.22, TOP - 0.26), (3.4, 0.20, 0.42), 0.002)  # no light between them


def weed(s):
    """Tufts of it, hung from under the coping, dry at the tips."""
    r = s.rnd
    greens = [hue(c, second="#a0b86a", grain=40, worn=0, vary=0) for c in WEED]
    for _ in range(26):
        x = r.uniform(-1.6, 1.6)
        for _ in range(r.randrange(4, 9)):
            u, long = x + r.gauss(0, 0.016), r.uniform(0.018, 0.060)
            bend = r.uniform(-0.008, 0.008)
            s.use(r.choice(greens)).tube([(u + bend * v * v, FACE + 0.036 - 0.008 * math.sin(v * 2.5), TOP - HIGH + 0.004 - long * v) for v in (0, 0.35, 0.7, 1.0)], [0.0035, 0.0048, 0.0036, 0.0008], 5)


def shells(s):
    r = s.rnd
    s.use(hue("#efe2d2", second="#c9b6a6", worn=0.3, vary=0))
    for _ in range(12):
        x, z = r.uniform(-1.5, 1.5), TOP - HIGH - r.uniform(0.05, 0.24)
        for _ in range(r.randrange(3, 8)):
            s.ball((x + r.gauss(0, 0.014), FACE + 0.043, z + r.gauss(0, 0.010)), r.uniform(0.0028, 0.0062), (1, 0.8, 1), 2)


def build(camera, look_only=False):
    s, stones = kit.Shape("wall-front", 7), (ruin(0), ruin(1))
    blocks(s, stones)
    coping(s, stones)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = kit.Shape("wall-growth", 8)
    weed(s)
    shells(s)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    dusk()
    return camera
