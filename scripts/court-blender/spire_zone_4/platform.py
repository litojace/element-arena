"""The fourth zone's platform: periwinkle marble with hair-thin gold lines from
star to star, as on a sky chart."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

from spire.paving import SQUASH, Floor, noise, over_land

from .palette import P

DEEP = "#4a5cae", "#8f9ad6"
# Constellations let into the paving (x, y of each star, how big; which are
# joined). Few, and none where a fight starts.
CHARTS = (
    (((226, 176, 9), (268, 204, 6), (318, 190, 7), (352, 222, 5)), ((0, 1), (1, 2), (2, 3))),
    (((1262, 168, 7), (1306, 194, 9), (1352, 180, 5), (1338, 232, 6)), ((0, 1), (1, 2), (1, 3))),
    (((236, 690, 6), (282, 664, 8), (330, 692, 5), (300, 726, 6)), ((0, 1), (1, 2), (2, 3), (3, 0))),
    (((1270, 700, 6), (1318, 676, 6), (1366, 694, 9), (1402, 660, 5)), ((0, 1), (1, 2), (2, 3))),
    (((618, 98, 6), (664, 112, 8), (706, 92, 5)), ((0, 1), (1, 2))),
    (((902, 804, 5), (946, 786, 8), (988, 800, 6)), ((0, 1), (1, 2))),
)
CLOUDY = "#c3cae8"          # pale veins, as marble has


def marble(x, y, colour):
    """Soft pale veins, a few px wide, that wander through the stone."""
    bent = noise(x, y, 210, 51, 4) + 0.35 * (noise(x, y, 52, 52, 3) - 0.5)
    vein = smooth(0.022, 0.0, np.abs(bent - 0.5)) * smooth(0.45, 0.65, noise(x, y, 260, 53, 2))
    return mix(colour, rgb(CLOUDY), 0.30 * vein)


def charts(x, y, colour):
    """Gold stars of four points and the lines between them."""
    for stars, lines in CHARTS:
        for a, b in lines:
            (ax, ay, ra), (bx, by, rb) = stars[a], stars[b]
            dx, dy = bx - ax, (by - ay) / SQUASH
            long = np.hypot(dx, dy)
            t = np.clip(((x - ax) * dx + (y - ay) / SQUASH * dy) / long ** 2, (ra + 3) / long, 1 - (rb + 3) / long)
            off = np.hypot(x - ax - t * dx, (y - ay) / SQUASH - t * dy)
            colour = mix(colour, rgb(P.vein), 0.60 * smooth(1.25, 0.35, off))
        for sx, sy, r in stars:
            u, v = np.abs(x - sx) / r, np.abs(y - sy) / SQUASH / r
            # Four points, drawn in between: |u|^k + |v|^k = 1 with k under 1.
            far = (np.maximum(u, 1e-4) ** 0.58 + np.maximum(v, 1e-4) ** 0.58) ** (1 / 0.58)
            colour = mix(colour, rgb(P.joint), 0.28 * smooth(1.55, 1.1, far))
            colour = mix(colour, rgb(P.vein), 0.88 * smooth(1.12, 0.92, far))
    return colour


FLOOR = Floor(P, light=((120, 360, 560, 700, 960), (1.02, 1.02, 1.0, 0.96, 0.92)), inlay=lambda x, y, colour: charts(x, y, marble(x, y, colour)))
lie = over_land(FLOOR, DEEP)
