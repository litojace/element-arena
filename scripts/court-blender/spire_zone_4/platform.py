"""The fourth zone's platform: periwinkle marble with hair-thin gold lines from
star to star, as on a sky chart."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

from spire.paving import SQUASH, Floor, over_land

from .palette import GOLD_LIT, P

DEEP = "#4a5cae", "#8f9ad6"
# Constellations let into the paving (x, y of each star, how big; which are
# joined). Few, and none where a fight starts.
CHARTS = (
    (((226, 176, 9), (268, 204, 6), (318, 190, 7), (352, 222, 5)), ((0, 1), (1, 2), (2, 3))),
    (((1262, 168, 7), (1306, 194, 9), (1352, 180, 5), (1338, 232, 6)), ((0, 1), (1, 2), (1, 3))),
    (((236, 690, 6), (282, 664, 8), (330, 692, 5), (300, 726, 6)), ((0, 1), (1, 2), (2, 3))),
    (((1270, 700, 6), (1318, 676, 6), (1366, 694, 9), (1402, 660, 5)), ((0, 1), (1, 2), (2, 3))),
    (((618, 98, 6), (664, 112, 8), (706, 92, 5)), ((0, 1), (1, 2))),
    (((902, 804, 5), (946, 786, 8), (988, 800, 6)), ((0, 1), (1, 2))),
)


# Stars by themselves, and a moon in each corner (x, y; its open side).
LOOSE = (
    (150, 300, 5), (196, 420, 6), (420, 120, 6), (452, 262, 5), (520, 756, 6), (396, 604, 5), (1092, 130, 6), (1180, 268, 5),
    (1420, 330, 6), (1404, 470, 5), (1120, 742, 6), (1218, 600, 5), (780, 180, 5), (826, 726, 5), (176, 596, 5), (1462, 590, 6),
)
MOONS = (118, 104, 1), (1482, 104, -1), (118, 796, 1), (1482, 796, -1)
MOON = 21, 9.5, 0.84       # its radius, how far aside the round that is cut out of it lies, and how big that is


def moons(x, y, colour):
    """Crescents of brass let into the corner slabs."""
    r, aside, cut = MOON
    for a, b, side in MOONS:
        whole = r - np.hypot(x - a, (y - b) / SQUASH)
        bite = r * cut - np.hypot(x - a - side * aside, (y - b) / SQUASH + 4)
        inside = np.minimum(whole, -bite)
        colour = mix(colour, rgb(P.joint), 0.55 * smooth(-2.4, -0.6, inside))
        gold = mix(rgb(P.vein), rgb(GOLD_LIT), 0.5 * smooth(6, -14, y - b))
        colour = mix(colour, gold, smooth(-0.6, 0.6, inside))
    return colour


def charts(x, y, colour):
    """Gold stars of four points and the lines between them."""
    colour = moons(x, y, colour)
    for stars, lines in CHARTS:
        for a, b in lines:
            (ax, ay, ra), (bx, by, rb) = stars[a], stars[b]
            dx, dy = bx - ax, (by - ay) / SQUASH
            long = np.hypot(dx, dy)
            t = np.clip(((x - ax) * dx + (y - ay) / SQUASH * dy) / long ** 2, (ra + 3) / long, 1 - (rb + 3) / long)
            off = np.hypot(x - ax - t * dx, (y - ay) / SQUASH - t * dy)
            colour = mix(colour, rgb(P.joint), 0.34 * smooth(2.6, 1.3, off))
            colour = mix(colour, rgb(P.vein), 0.92 * smooth(1.55, 0.65, off))
    for stars in (*(stars for stars, _ in CHARTS), LOOSE):
        for sx, sy, r in stars:
            r = r * 1.25
            u, v = np.abs(x - sx) / r, np.abs(y - sy) / SQUASH / r
            # Four points, drawn in between: |u|^k + |v|^k = 1 with k under 1.
            far = (np.maximum(u, 1e-4) ** 0.58 + np.maximum(v, 1e-4) ** 0.58) ** (1 / 0.58)
            colour = mix(colour, rgb(P.joint), 0.5 * smooth(1.55, 1.1, far))
            colour = mix(colour, rgb(P.vein), 0.97 * smooth(1.12, 0.92, far))
    return colour


FLOOR = Floor(P, light=((120, 360, 560, 700, 960), (0.95, 0.965, 0.955, 0.91, 0.865)), inlay=charts)
lie = over_land(FLOOR, DEEP)
