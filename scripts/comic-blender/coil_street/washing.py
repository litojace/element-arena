"""The line over the street, a sock for each house on it, and the garden rail
at the left."""
import trailkit  # noqa: F401
import kit
from coilworks import palette as P
from coilworks.props import sock
from hearth_town.festival import hung
from kinds import THING
from kit import Shape, hue

from .views import PANEL

ROW = 668
FROM, TO, SAG = (1440, 384), (2390, 372), 22          # its two ends: across, the row; how far it sags
SOCKS = ((0.07, 0), (0.16, 0), (0.25, 0), (0.34, 0), (0.43, 0), (0.59, 1), (0.68, 1), (0.77, 1), (0.86, 1), (0.94, 1))
COLOURS = (("#4f7de6", "#7ba0f0"), ("#f0b52c", "#f8d064"))
RAIL = (486, 916, 690)


def line():
    away = PANEL.away_at(ROW)
    k = away / PANEL.focal
    ends = [(*PANEL.spot(u, away), PANEL.eye + (PANEL.horizon - row) * k) for u, row in (FROM, TO)]
    s = Shape("washing-line", 81)
    for x, y, z in ends:
        s.use(P.iron()).tube([(x, y + 0.02, -0.02), (x, y + 0.02, z + 0.09)], [0.032, 0.026], 12)
        s.lathe([(0.075, -0.01), (0.065, 0.05), (0.036, 0.09)], 16, (x, y + 0.02, 0))
        s.use(P.wood()).box((x, y, z + 0.012), (0.27, 0.05, 0.045), 0.008)
        s.use(P.copper()).ball((x, y + 0.02, z + 0.11), 0.030, n=2)
    s.use(hue("#e2d8c2", worn=0, vary=0)).tube([hung(*ends, SAG * k, i / 40) for i in range(41)], 0.0065, 6)
    for t, colour in SOCKS:
        x, y, z = hung(*ends, SAG * k, t)
        sock(s, x, y, z - 0.012, COLOURS[colour][0], 1.55, COLOURS[colour][1])
        s.use(P.wood()).box((x - 0.02, y - 0.02, z + 0.004), (0.020, 0.030, 0.062), 0.004)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def rail():
    a, b, row = RAIL
    away = PANEL.away_at(row)
    k = away / PANEL.focal
    x0, x1, y = PANEL.spot(a, away)[0], PANEL.spot(b, away)[0], away
    s = Shape("garden-rail", 82)
    for x in (x0, x1):
        s.use(P.steel(2)).box((x, y, 80 * k), (0.105, 0.105, 160 * k), 0.012)
        s.use(P.steel(1)).box((x, y, 164 * k), (0.150, 0.150, 0.045), 0.010)
    n = 11
    for i in range(1, n):
        x = x0 + (x1 - x0) * i / n
        s.use(P.iron()).tube([(x, y, 0.02), (x, y, 118 * k)], 0.013, 8)
        s.use(P.copper()).ball((x, y, 118 * k + 0.018), 0.025, n=2)
    s.use(P.iron())
    for up in (30, 96):
        s.box(((x0 + x1) / 2, y, up * k), (x1 - x0, 0.022, 0.030), 0.005)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
