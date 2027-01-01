"""The Plaza's standing boards with live words: the pitch's scoreboard, the
week's fastest laps, the lap gantry's sign. Here is what holds them: steel
legs, a beveled cabinet, a dark glass, a gold header. Words, numbers and
blinking bulbs are drawn on them by the scene."""
import plazakit  # noqa: F401
import kit
from kinds import THING

from . import palette as P
from .boxes import box, drawn, plate
from .rig import steel


def enamel(color, **how):
    return kit.hue(color, **{"rough": 0.4, "mottle": 0.04, "bump": 0.02, "worn": 0.2, "vary": 0, **how})


def cabinet(s, x, py, glass, header=None, back=0.0):
    """A cabinet whose face fills `x`, `py` (the picture's px); `glass` and
    `header` are the boxes the scene writes in."""
    plate(s.use(enamel(P.CABINET)), x, py, 0, back, 12, 3.2)
    plate(s.use(enamel(P.CABINET_LIT)), (x[0] + 2.4, x[1] - 2.4), (py[0] + 2.4, py[1] - 2.4), 0, back - 1.0, 2, 1.6)
    plate(s.use(enamel(P.GLASS, rough=0.25, worn=0)), *glass, 0, back - 1.8, 2, 0.8)
    if header:
        plate(s.use(enamel(P.GILT_LIT, second=P.GILT, rough=0.35, worn=0, glow=0.22)), *header, 0, back - 2.6, 2, 1.0)
    s.use(steel("#a5abc4"))
    for u in (x[0] + 5, x[1] - 5):
        for v in (py[0] + 5, py[1] - 5):
            s.ball(drawn(u, v, 0, back - 1.4), 0.014, (1, 0.6, 1), 2)


def leg(s, x, top, wide=8):
    """A square steel leg on a bolted foot."""
    box(s.use(steel()), (x - wide / 2, x + wide / 2), (-8, -1), (0, -top), 1.0)
    box(s.use(enamel(P.CONCRETE, rough=0.9, mottle=0.05, bump=0.1)), (x - 12, x + 12), (-12, 1.5), (0, 5), 1.4)
    for side in (-7.5, 7.5):
        s.use(steel("#a5abc4")).ball(drawn(x + side, -5.5, 0, 2), 0.013, (1, 1, 0.7), 2)


def bulbs(s, xs, py, back):
    for x in xs:
        s.use(enamel("#2a2c44", worn=0)).ball(drawn(x, py, 0, back), 0.027, (1, 0.4, 1), 2)
        s.use(enamel("#fff0bd", glow=0.5, worn=0)).ball(drawn(x, py, 0, back - 1.4), 0.018, (1, 0.8, 1), 2)


def scoreboard(_key):
    s = kit.Shape("scoreboard", 2)
    for x in (-66, 66):
        leg(s, x, -60)
    cabinet(s, (-124, 124), (-136, -43), ((-116, 116), (-110, -52)), ((-116, 116), (-132, -112)))
    for x, color in ((-56, P.TEAM_LEFT), (56, P.TEAM_RIGHT)):
        plate(s.use(enamel(P.between(P.GLASS, color, 0.24), rough=0.3, worn=0)), (x - 40, x + 40), (-106, -56), 0, -2.6, 1.6, 0.8)
    bulbs(s, range(-108, 109, 18), -47.2, -1.2)
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)


def leaderboard(_key):
    """The week's fastest laps: taller, its legs braced."""
    s = kit.Shape("leaderboard", 2)
    for a, b in ((-62, 62), (62, -62)):
        s.use(steel()).tube([drawn(a, -88, 0, 5), drawn(b, -28, 0, 5)], 0.016, 8)
    for x in (-62, 62):
        leg(s, x, -116)
    cabinet(s, (-94, 94), (-250, -104), ((-86, 86), (-213, -112)), ((-84, 84), (-240, -214)))
    bulbs(s, range(-84, 85, 14), -108.6, -1.2)
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)


GANTRY = dict(deep=130, tall=150, sign=((-96, 96), (-121, -69)), face=((-90, 90), (-115, -75)))


def gantry(_key):
    """Over the lap's start: a post at the lane's far edge and one at its near
    edge, a beam between them along the view, the sign across its middle."""
    s = kit.Shape("gantry", 2)
    deep, tall = GANTRY["deep"], GANTRY["tall"]
    for y in (0, deep):
        box(s.use(steel()), (-5.5, 5.5), (y - 8, y - 1), (0, tall), 1.0)
        box(s.use(enamel(P.CONCRETE, rough=0.9, mottle=0.05, bump=0.1)), (-13, 13), (y - 12, y + 1.5), (0, 5), 1.4)
    box(s.use(steel(P.CABINET)), (-8, 8), (-10, deep + 1), (tall - 4, tall + 9), 1.4)
    (x0, x1), (top, low) = GANTRY["sign"]
    plate(s.use(enamel(P.CABINET)), (x0, x1), (top, low), deep, 40, 8, 3)
    plate(s.use(enamel(P.GILT_LIT, second=P.GILT, rough=0.35, worn=0, glow=0.16)), (x0 + 3, x1 - 3), (top + 3, low - 3), deep, 39.2, 2, 1.2)
    plate(s.use(enamel(P.GLASS, rough=0.25, worn=0)), *GANTRY["face"], deep, 38.6, 2, 0.8)
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)
