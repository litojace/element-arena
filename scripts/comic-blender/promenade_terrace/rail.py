"""The terrace's marble rail between its piers, urns of flowers on the outer
ones, and the floor it stands on."""
import trailkit  # noqa: F401
import kit
from glass_town import flowers
from glass_town.stone import _seam, polished, veined
from kinds import LITTLE, THING
from kit import Shape
from promenade.props import gilt

from .views import AWAY, K, PANEL

BAY, FIRST, TOP = 520, 240, 588
HIGH = PANEL.eye - (TOP - PANEL.horizon) * K     # the rail's top
OPEN = (0.30, 0.69)                              # no urns behind the cast: of the picture's width


def balusters(s, x0, x1, y):
    n = 9
    for i in range(n):
        x = x0 + (i + 0.5) * (x1 - x0) / n
        low, h = 0.045, HIGH - 0.115
        s.use(polished(i % 3)).lathe([(0.050, low), (0.050, low + 0.02), (0.022, low + 0.035), (0.050, low + 0.30 * h), (0.044, low + 0.42 * h), (0.018, low + 0.72 * h), (0.020, low + 0.86 * h), (0.040, h - 0.02), (0.044, h + 0.01)], 20, (x, y, 0), close=False)


def urn(s, x, y, z):
    s.use(polished(2)).lathe([(0.075, 0.0), (0.078, 0.018), (0.030, 0.035), (0.034, 0.055), (0.105, 0.105), (0.140, 0.165), (0.146, 0.180), (0.120, 0.180)], 36, (x, y, z), close=False)
    flowers.heap(s, ((x - 0.14, x + 0.14), (y - 0.10, y + 0.08), (z + 0.17, z + 0.31)), 24, 0.040, leaves=1.2)


def stand():
    y, x = AWAY + 0.09, lambda u: (u - 1800) * K
    s = Shape("terrace-rail", 3)
    s.use(polished(1)).box((0, y, 0.022), (12, 0.22, 0.045), 0.008)
    s.use(polished(2)).box((0, y, HIGH - 0.032), (12, 0.20, 0.064), 0.012)
    for p in range(-1, 8):
        u = FIRST + p * BAY
        balusters(s, x(u + 62), x(u + BAY - 62), y)
        s.use(polished(p % 3)).box((x(u), y - 0.01, (HIGH + 0.03) / 2), (112 * K, 0.28, HIGH + 0.03), 0.010)
        s.use(polished(2)).box((x(u), y - 0.01, HIGH + 0.045), (132 * K, 0.32, 0.034), 0.008)
        s.use(gilt()).box((x(u), y - 0.01, HIGH + 0.022), (122 * K, 0.30, 0.014), 0.003)
        if not OPEN[0] < u / 3600 < OPEN[1]:
            urn(s, x(u), y - 0.01, HIGH + 0.062)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def floor():
    """Cream and rose by turns, gold between."""
    _seam(-9, 9, -1, AWAY + 0.3)
    s, wide, long = Shape("terrace-floor", 5), 0.72, 1.70
    tones = (veined("#ecdfc6", "#fbf2e0", much=0.42), veined("#e4cbb8", "#f4e2d4", "#a88674", 0.45))
    rows = int((AWAY + 2) / long) + 1
    for j in range(rows):
        y1 = AWAY + 0.2 - j * long
        for i in range(-13, 13):
            s.use(tones[(i + j) % 2]).add([((i + a) * wide + q, y1 - long * b + r, 0) for a, b, q, r in ((0, 1, 0.012, 0.03), (1, 1, -0.012, 0.03), (1, 0, -0.012, -0.03), (0, 0, 0.012, -0.03))], [(0, 1, 2, 3)])
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
