"""The paper screen: two leaves of it standing folded on the deck, wooden bars
over paper, the Glare behind it and bamboo's shade on it."""
import math

import trailkit  # noqa: F401
import kit
from kinds import GLASS, THING
from kit import Shape, hue, timber

from .views import PANEL

X0, X1, FOOT, TALL, FOLD = 1030, 1410, 690, 330, 20
ACROSS, DOWN, SKIRT = 4, 6, 0.2


def _frame(k):
    """Its two leaves: where each begins, how long, which way it turns."""
    far, near = PANEL.away_at(FOOT), PANEL.away_at(FOOT + FOLD)
    a, b = (*PANEL.spot(X0, far),), (*PANEL.spot((X0 + X1) / 2, near),)
    c = PANEL.spot(X1, far)
    for p, q in ((a, b), (b, c)):
        yield p, math.hypot(q[0] - p[0], q[1] - p[1]), math.atan2(q[1] - p[1], q[0] - p[0])


def leaf(at, long, turn, high, seed):
    wood = lambda n: timber(("#8a5a36", "#7a4d2d")[n % 2], "#55331c", rough=0.4, bump=0.2, worn=0.2)
    s, paper, shade = Shape("screen", seed), Shape("paper", seed), Shape("paper-shade", seed)
    for one in (s, paper, shade):
        one.move((at[0], at[1], 0), (0, 0, turn))
    side, rail, deep = 0.055, 0.050, 0.042
    for x in (side / 2, long - side / 2):
        s.use(wood(0)).box((x, 0, high / 2), (side, deep, high), 0.006)
    for z in (rail / 2 + 0.02, high - rail / 2):
        s.use(wood(1)).box((long / 2, 0, z), (long - 2 * side, deep, rail), 0.005)
    low = SKIRT * high
    s.use(timber("#a4754a", "#6e4729", rough=0.4, bump=0.2)).box((long / 2, 0.004, low / 2 + 0.03), (long - 2 * side, 0.016, low - 0.04), 0.003)
    s.use(wood(1)).box((long / 2, 0, low + 0.02), (long - 2 * side, deep * 0.9, 0.032), 0.004)
    top, left, right = high - rail, side, long - side
    for i in range(1, ACROSS):
        s.use(wood(0)).box((left + (right - left) * i / ACROSS, -0.004, (low + top) / 2), (0.016, 0.020, top - low), 0.003)
    for j in range(1, DOWN):
        s.use(wood(0)).box((long / 2, -0.006, low + (top - low) * j / DOWN), (right - left, 0.018, 0.016), 0.003)
    lit = hue("#fbf5e4", second="#fffdf4", mottle=0.08, grain=26, bump=0.1, glow=0.42, worn=0, vary=0)
    paper.use(lit).sheet([[(left, 0.008, low), (right, 0.008, low)], [(left, 0.008, top), (right, 0.008, top)]], smooth=False)
    kit.stand(paper.mesh(), (0, 0, 0), index=THING)
    _shade(shade, left, right, low, top)
    kit.stand(shade.mesh(), (0, 0, 0), index=GLASS)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _shade(s, left, right, low, top):
    """One stem and hanging leaves, gray on the paper, cut at its edges."""
    r = s.rnd
    s.use(hue("#d3d8bd", second="#dfe2ca", mottle=0.1, glow=0.36, bump=0.0, worn=0, vary=0))
    y = 0.0065
    x = left + (right - left) * r.uniform(0.3, 0.6)
    s.sheet([[(x, y, low), (x + 0.045, y, low)], [(x + 0.03, y, top), (x + 0.070, y, top)]], smooth=False)
    for _ in range(26):
        long, turn = r.uniform(0.17, 0.27), r.uniform(-2.3, -0.9)
        px, pz = r.uniform(left + 0.05, right - 0.05), low + (top - low) * r.uniform(0.45, 0.98)
        ux, uz = math.cos(turn), math.sin(turn)
        pts = [(px + ux * long * u - uz * w, pz + uz * long * u + ux * w) for u, w in ((0, 0), (0.3, 0.018), (0.6, 0.014), (1, 0), (0.6, -0.014), (0.3, -0.018))]
        if all(left < a < right and low < b < top for a, b in pts):
            s.add([(a, y, b) for a, b in pts], [tuple(range(6))])


def stand():
    k = PANEL.away_at(FOOT) / PANEL.focal
    for i, (at, long, turn) in enumerate(_frame(k)):
        leaf(at, long, turn, TALL * k, 11 + 6 * i)
