"""The old festival ring (high-steps-ring): flags round one round stone, a
flame cut in every stone of their rim, sixty years of fires in the middle; the
slope behind it up to the Terrace's cliff. Seen from above a fighter's head."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
import paved
import peaks_ash
from hearth_town import basalt, festival
from kinds import LITTLE, PAVING, THING
from kit import Shape, hue
from noise import smooth
from peaks_hours import DUSK

from . import props
from .terrace import far_up
from .views import on

MIDDLE = 7.5                                       # how far off the round stone is
RINGS = (0.0, 0.525, 1.125, 1.80, 2.40, 2.80)
STONES, TURN = (1, 7, 12, 18, 30), 0.037
LIFT = 0.055                                       # the rim stands a hand high
TONES = (("#a5949a", "#b8a7a6"), ("#988792", "#ab9a9f"), ("#b1a09c", "#c6b5a8"), ("#9f8e98", "#b0a0a4"))
SOOT = (("#6e5f6c", "#85747c"), ("#5f5160", "#776874"), ("#7c6c76", "#918086"))
POLES = ((-0.36, 1.32), (0.36, 1.32), (-0.56, 0.98), (0.56, 0.98))
TALL = 1.30


def paint(tones):
    return [hue(a, second=b, mottle=0.20, grain=14, bump=0.45, worn=0.45, vary=0) for a, b in tones]


def flags():
    s, clean, black = Shape("ring-flags", 41), paint(TONES), paint(SOOT)
    s.move((0, MIDDLE, 0))
    burnt = lambda x, y: math.hypot(x, y) < 1.35 * s.rnd.uniform(0.7, 1.15)
    shade = lambda x, y: s.rnd.choice(black if burnt(x, y) else clean)
    paved.stone(s.use(black[1]), [(RINGS[1] * 0.985 * math.cos(t), RINGS[1] * 0.985 * math.sin(t)) for t in (k * math.tau / 44 for k in range(44))], 0.0, edge=0.014)
    for i in range(1, 4):
        paved.ring(s, (0, 0), RINGS[i], RINGS[i + 1], STONES[i], shade, gap=0.020, uneven=0.005, start=TURN + 0.3 * i, edge=0.014, bend=0.18)
    s.move((0, MIDDLE, LIFT))
    paved.ring(s, (0, 0), RINGS[4], RINGS[5], STONES[4], lambda x, y: s.rnd.choice(clean[1:]), gap=0.022, uneven=0.006, start=TURN, edge=0.020, deep=0.16, bend=0.18)
    s.move()
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    s = Shape("ring-bed").use(hue("#4e4050", second="#655664", mottle=0.35, grain=40, bump=0.8, worn=0, vary=0))
    s.lathe([(RINGS[5] - 0.05, -0.06), (RINGS[5] - 0.05, -0.024), (0.004, -0.024)], 60, (0, MIDDLE, 0), close=False)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def flames():
    """One cut in every stone of the rim: full at its foot, its tip outward."""
    s = Shape("ring-flames", 42)
    deep, lip = hue("#5a4a5c", second="#6c5a68", mottle=0.2, worn=0, vary=0), hue("#d2c0ae", second="#e2d2bc", worn=0, vary=0)
    step, wide = math.tau / STONES[4], RINGS[5] - RINGS[4]
    along = [(i / 24) ** 1.6 for i in range(25)]
    half = lambda t: 0.30 * math.sqrt(min(1, 4 * t)) * (1 - t) ** 0.8
    for n in range(STONES[4]):
        def at(t, side, up):
            a, r = TURN + (n + 0.5 + side * half(t)) * step, RINGS[4] + (0.13 + 0.74 * t) * wide
            return r * math.cos(a), MIDDLE + r * math.sin(a), LIFT + up
        s.use(deep).sheet([[at(t, side, 0.009) for t in along] for side in (1, -1)], both=True)
        s.use(lip).tube([at(t, 1, 0.006) for t in along] + [at(t, -1, 0.006) for t in along[::-1]], 0.0065, 5)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE).visible_shadow = False


def slope():
    """Two shelves between the ring and the Terrace, steps up through both."""
    basalt.bench("ring-low", -13.5, 13.5, 13.0, 0.50, 2.4, 0.115, 43, 9.0, (-0.62, 0.62))
    basalt.bench("ring-high", -6.6, 6.6, 15.3, 0.88, 2.4, 0.115, 44, 2.4, (-0.55, 0.55))
    s = Shape("ring-steps", 45)
    basalt.flight(s, 0, 13.75, 0.0, 0.50, 0.50, 4)
    basalt.flight(s, 0, 16.05, 0.48, 0.88, 0.44, 4)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def lie(x, y, z):
    """The ash lies level with the ring's flags, and is banked up against the
    shelf behind."""
    out = np.hypot(x, y - MIDDLE)
    return z * smooth(RINGS[5], RINGS[5] + 0.5, out) - 0.10 * smooth(RINGS[5] + 0.02, RINGS[5] - 0.10, out) + 0.16 * smooth(11.6, 13.2, y) ** 2


def build(camera, look_only=False):
    flags()
    flames()
    slope()
    far_up()
    trod = lambda x, y, broad: np.clip(np.exp(-((x / 1.0) ** 2)) + np.exp(-(((np.hypot(x, y - MIDDLE) - 3.3) / 0.6) ** 2)), 0, 1) * (0.4 + 0.6 * broad)
    peaks_ash.ground("ring-ash", 5.1, 13.9, trod, 46, wide=0.86, lie=lie)
    for gx, gz in POLES:
        festival.pole(gx * MIDDLE, gz * MIDDLE, TALL)
    props.candles(camera, (900, 568, 126, 47), (2720, 572, 146, 48), (250, 704, 226, 49), (3330, 724, 246, 50))
    props.glass(camera, (2960, 612, 112, 3))
    props.grit(camera, 40, (560, 885), 51, lambda x, y: math.hypot(x, y - MIDDLE) > RINGS[5] + 0.2)
    DUSK.light()
    return camera
