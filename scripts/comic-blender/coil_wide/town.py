"""All of the town, for whoever has the current."""
import trailkit  # noqa: F401
import kit
import numpy as np
from coil_town import lamps, rows, sheen, ring_afar
from coil_town.rows import House
from coilworks import palette as P
from kinds import PAVING
from kit import Shape, hue
from lantern_yard.lamps import glow

from . import yard
from .views import PANEL

RING = (2130, 322, 600, 53.0)
# Rows of houses, from the rise's foot to the tram line: the row, how wide one is.
ROWS = ((498, 62), (530, 76), (572, 94), (626, 118), (696, 146), (782, 182))
FLOORS, WALLS = (1, 2, 2, 1, 3, 2), ("slate", "plum", "rust", "teal")
ROOFS = ("vault", "gable", "flat", "gable", "vault", "flat", "gable", "spool")
KEEP = 0.56                     # the works' ground: half as wide as this much of the stage, no house on it


def street(t):
    """The main street's middle and half its width, from us (0) to the stair."""
    u = 1 - t
    return u * u * 1850 + 2 * u * t * 1930 + t * t * RING[0], u * u * 940 + 2 * u * t * 610 + t * t * 486, 30 + 150 * u ** 1.6


STREET = [street(t) for t in np.linspace(0, 1, 90)]


def street_at(row):
    return min(STREET, key=lambda p: abs(p[1] - row))


def houses():
    for i, (row, s) in enumerate(ROWS):
        r = np.random.default_rng(900 + i * 17)
        mid, _, half = street_at(row)
        count = 0
        for way, side in ((-1, "west"), (1, "east")):
            x = mid + way * (half + s * 0.72)
            while -s < x < 3600 + s:
                size = s * float(r.uniform(0.86, 1.12))
                k = count + i * 3
                if i < 4 or abs(x - yard.STAGE[0]) > yard.STAGE[2] * KEEP + size * 0.6:
                    yield i, House(x, row + float(r.uniform(-0.04, 0.04)) * s, size, FLOORS[(k * 5 + i) % 6], ROOFS[(k * 7 + i * 2) % 8], WALLS[(k * 3 + i) % 4], side, 40 + k % 23, ("copper", "patina")[(k // 3) % 2])
                    count += 1
                x += way * size * (1.14 + (0.45 if r.random() < 0.25 else 0) + float(r.uniform(0, 0.12)))


def ground():
    s = Shape("wide-ground", 1).use(hue("#4a4a64", second="#5c5d78", rough=0.35, mottle=0.35, grain=2.2, bump=0.2, worn=0, vary=0))
    far = PANEL.away_at(470)
    s.sheet([[(-60, 2, 0), (60, 2, 0)], [(-60, far, 0), (60, far, 0)]], both=True)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def road():
    """The storm line: wet setts between two curbs, the copper strip down it."""
    at = [(PANEL.away_at(row), unit, half) for unit, row, half in STREET]
    place = lambda away, unit, up: (PANEL.spot(unit, away)[0], away, up)
    s = Shape("wide-road", 2)
    setts = hue("#5e6080", second="#75789a", rough=0.22, mottle=0.25, grain=7, bump=0.4, blocks=(0.22, 0.13, "#3c3d58", 0), worn=0.2, vary=0)
    s.use(setts).sheet([[place(a, u - h, 0.012), place(a, u + h, 0.012)] for a, u, h in at], both=True)
    rail = PANEL.away_at(yard.RAIL)
    for part in ([p for p in at if p[0] < rail - 0.36], [p for p in at if p[0] > rail + 0.36]):   # no curb across the track
        for way in (-1, 1):
            s.use(P.steel(0)).tube([place(a, u + way * h, 0.015) for a, u, h in part], 0.032, 6)
    for off, colour in ((-0.05, P.plain("#5a8cf0")), (0.05, P.plain("#efbf45")), (0.0, P.copper())):
        s.use(colour).tube([place(a, u + off * h, 0.012 if off else 0.02) for a, u, h in at], 0.026, 5)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def stand(power, hour, climbed=False):
    ground()
    road()
    ring_afar.stand(PANEL, *RING, climbed=climbed)
    for i, h in houses():
        rows.stand(h, PANEL, power, light=i > 3)
    for i, (row, s) in enumerate(ROWS):
        foot = row + s * 0.16
        mid, _, half = street_at(foot)
        for way, side in ((-1, "west"), (1, "east")):
            lamps.stand(PANEL, mid + way * (half + s * 0.12), foot, s * 0.92, side, power, -way)
            if side in power and i < 4:      # the row's windows on the ground before it, all in one
                away = PANEL.away_at(row + s * 0.3)
                for unit in (900, 300) if side == "west" else (2700, 3300):
                    glow((*PANEL.spot(unit, away), 0.5), 26, P.BULB, 1.2)
    yard.stand(power)
    sheen.under(hour, PANEL, 0.5)
