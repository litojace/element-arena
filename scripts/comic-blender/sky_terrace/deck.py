"""The Terrace itself. Places are the painter's own: its floor points are read
through its plane (scenery/paint/floor-plane.ts) onto the picture, then onto
this camera's ground."""
import math

import trailkit  # noqa: F401
import kit
import paved
from hearth_town import stuff, wax
from hearth_town.masonry import rubble
from kinds import LITTLE, PAVING, THING
from kit import Shape, hue
from peaks import palette as P
from peaks.props import brazier

from .views import PANEL

BACK = 640                     # the row the parapet's foot shows on
MIDDLE, RADIUS = (1800, 734), 2.45
RINGS = ((0.0, 0.22, 1), (0.22, 0.42, 8), (0.42, 0.62, 14), (0.62, 0.81, 20), (0.81, 1.0, 30))
FIRES = ((1800, 693), (1189, 765), (2411, 765))
STONE, COALS = 0.735, 1.10     # how high a brazier's pier is, and its coals
BOWL = 0.447 / 1.15            # the floor's braziers against the trail map's
PIERS = (430, 960, 2640, 3170)
TONES = (("#8d7c88", "#a08e96"), ("#7e6f80", "#928292"), ("#9a8890", "#b0a0a2"), ("#87778a", "#9c8c98"))


def slabs():
    return [hue(a, second=b, mottle=0.22, grain=12, bump=0.4, worn=0.42, vary=0) for a, b in TONES]


def bronze():
    return hue(P.BRONZE, second="#efc680", rough=0.4, metal=0.45, worn=0.4, vary=0)


def on(unit, row):
    return PANEL.spot(unit, PANEL.away_at(row))


def floor(back, circle=True):
    """Courses of long slabs out to the parapet, the ritual circle set in them."""
    s, tones = Shape("terrace-slabs", 71), slabs()
    cx, cy = on(*MIDDLE)
    far, near = PANEL.away_at(back) + 0.3, 4.4
    rows = round((far - near) / 0.72)
    deep = (far - near) / rows
    for j in range(rows):
        y0, y1 = near + deep * j + 0.007, near + deep * (j + 1) - 0.007
        for a, b in paved.lengths(s.rnd, -11, 11, 1.75, (0.75, 1.25)):
            if abs((a + b) / 2) > y1 * 0.64 + 1.4:
                continue
            for part in outside(a + 0.007, b - 0.007, y0, y1, cx, cy) if circle else [[(a + 0.007, y0), (b - 0.007, y0), (b - 0.007, y1), (a + 0.007, y1)]]:
                paved.stone(s.use(s.rnd.choice(tones)), part, s.rnd.uniform(-0.004, 0.004), edge=0.010)
    if circle:
        for i, (a, b, n) in enumerate(RINGS):
            if n > 1:
                paved.ring(s, (cx, cy), RADIUS * a, RADIUS * b, n, lambda x, y: s.rnd.choice(tones), gap=0.014, uneven=0.003, start=0.2 * i, edge=0.010)
            else:
                paved.stone(s.use(tones[2]), [(cx + RADIUS * b * math.cos(t), cy + RADIUS * b * math.sin(t)) for t in (k * math.tau / 40 for k in range(40))], 0.002, edge=0.010)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    s = Shape("terrace-joints").use(hue("#4e4050", second="#655664", mottle=0.35, grain=40, bump=0.8, worn=0, vary=0))
    s.box((0, (near + far) / 2, -0.026), (24, far - near + 0.4, 0.03), 0.001)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    if circle:
        s = Shape("terrace-bronze").use(bronze())
        band(s, cx, cy, RADIUS * 0.850, 0.075)
        for r in (0.81, 0.89):
            band(s, cx, cy, RADIUS * r, 0.018)
        s.use(hue("#5a4c70", second="#8a78b8", rough=0.2, worn=0.4, vary=0))
        for unit, row in FIRES:
            x, y = on(unit, row)
            for r, w in ((0.47, 0.034), (0.39, 0.016)):
                band(s, x, y, r, w)
        kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def band(s, x, y, r, wide):
    """A flat strip let into the floor, round a point."""
    turn = [k * math.tau / 96 for k in range(97)]
    s.sheet([[(x + q * math.cos(t), y + q * math.sin(t), 0.006) for t in turn] for q in (r + wide / 2, r - wide / 2)])


def outside(x0, x1, y0, y1, cx, cy):
    """What is left of a slab beyond the circle: it is cut to the ring."""
    r = RADIUS + 0.014
    ys = [y0 + (y1 - y0) * i / 24 for i in range(25)]
    chord = [math.sqrt(max(0.0, r * r - (y - cy) ** 2)) for y in ys]
    if max(chord) == 0 or x1 < cx - max(chord) or x0 > cx + max(chord):
        return [[(x0, y0), (x1, y0), (x1, y1), (x0, y1)]]
    west = [(min(x1, cx - c), y) for c, y in zip(chord, ys) if min(x1, cx - c) > x0 + 0.004]
    east = [(max(x0, cx + c), y) for c, y in zip(chord, ys) if max(x0, cx + c) < x1 - 0.004]
    parts = []
    if len(west) > 1:
        parts.append([(x0, west[0][1])] + west + [(x0, west[-1][1])])
    if len(east) > 1:
        parts.append([(x1, east[-1][1])] + east[::-1] + [(x1, east[0][1])])
    return parts


def parapet(foot, tall, k, piers):
    """Fitted stones under a pale coping, `foot` the row it stands on; a pier
    with its cold brazier at each of `piers`."""
    away = PANEL.away_at(foot)
    x0, x1 = -away * 0.68, away * 0.68
    s = Shape("terrace-parapet", 72)
    s.move((0, away, 0))
    rubble(s, lambda z: (x0, x1), 0, tall, tall / 3, tall * 0.62)
    s.use(stuff.mortar()).box((0, 0.13, tall / 2), (x1 - x0, 0.2, tall), 0.004)
    s.move()
    x = x0
    while x < x1:
        w = tall * s.rnd.uniform(1.7, 2.4)
        s.use(stuff.dressed()[s.rnd.randrange(2)]).box((x + w / 2, away + 0.10, tall + 0.14 * tall), (w - 0.012, 0.36, 0.28 * tall), 0.018)
        x += w
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    cold = brazier(False, 9)
    for unit in piers:
        kit.stand(cold, (PANEL.spot(unit, away)[0], away - 0.04, 0), k, 0, THING)


def fires(lit):
    for i, (unit, row) in enumerate(FIRES):
        x, y = on(unit, row)
        kit.stand(brazier(lit, 11 + i), (x, y, 0), BOWL, 0, THING)


def candles(*spots):
    for unit, row, tall, seed in spots:
        away = PANEL.away_at(row)
        wax.group(PANEL.spot(unit, away)[0], away, tall * away / PANEL.focal, seed)


def stand(lit=False):
    floor(BACK)
    parapet(BACK, 0.285, 0.80, PIERS)
    fires(lit)
    candles((690, 666, 120, 741), (2915, 668, 132, 742))
