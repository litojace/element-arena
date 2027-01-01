"""The first zone's platform: gold runs through its sandstone, and far under it
lies the land that the clouds hide."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

from spire.paving import SQUASH, Floor, edge_of, noise, platform

from .palette import P

F = np.float32
BELOW = -560                # the land under the clouds
DEEP, DEEP_LOW = "#2f5ea8", "#5c8fce"     # that land, blue with distance

# Fine gold in the stone: each vein a few px across its turns (x, y, how far
# each step goes). Few, and none where a fight starts.
VEINS = (
    ((262, 196), (300, 214), (316, 196), (352, 210)), ((1236, 150), (1270, 172), (1262, 190), (1302, 204)),
    ((1392, 520), (1360, 538), (1376, 560), (1340, 584)), ((232, 640), (270, 626), (284, 646), (322, 640)),
    ((640, 742), (668, 722), (700, 730), (716, 712)), ((1010, 700), (1042, 712), (1052, 694), (1086, 700)), ((606, 96), (640, 104), (650, 88), (684, 92)),
)


def veins(x, y, colour):
    """Gold that runs through a slab here and there, thinning out at its ends."""
    # Stone never cracks along a ruler.
    x = x + 16 * (noise(x, y, 46, 41, 2) - 0.5) + 5 * (noise(x, y, 13, 42, 2) - 0.5)
    y = y + 12 * (noise(x, y, 46, 43, 2) - 0.5) + 4 * (noise(x, y, 13, 44, 2) - 0.5)
    for path in VEINS:
        for k, ((ax, ay), (bx, by)) in enumerate(zip(path, path[1:])):
            dx, dy = bx - ax, (by - ay) / SQUASH
            t = np.clip(((x - ax) * dx + (y - ay) / SQUASH * dy) / (dx * dx + dy * dy), 0, 1)
            off = np.hypot(x - ax - t * dx, (y - ay) / SQUASH - t * dy)
            # How far along the whole vein: 0 and 3 are its ends.
            wide = 1.6 * np.sqrt(np.clip(np.minimum(k + t, 3 - k - t) / 1.5, 0, 1)) - 0.25
            colour = mix(colour, rgb(P.joint), 0.35 * smooth(wide + 1.8, wide, off))
            colour = mix(colour, rgb(P.vein), 0.85 * smooth(wide + 0.5, wide - 0.5, off))
    return colour


FLOOR = Floor(
    P, light=((120, 360, 560, 700, 960), (1.03, 1.09, 1.03, 0.90, 0.78)),
    # A little less red than the stone itself: the danger marks' red stands out more.
    warmth=(0.985, 1.005, 0.95), inlay=veins,
)


def lie(x, y, layout, dressed):
    """The platform, and far under it the land the clouds hide."""
    colour, up = platform(FLOOR, np.clip(x, 0, 1600), np.clip(y, 0, 900))
    # A little past its edge, so that the last row of the floor's picture is stone.
    on = edge_of(x, y) >= -4
    low = mix(rgb(DEEP), rgb(DEEP_LOW), smooth(0.35, 0.65, noise(x, y, 700, 31, 3)))
    return np.where(on, up, BELOW).astype(F), np.where(on[..., None], colour * (0.975 + 0.05 * noise(x, y, 24, 14)[..., None]), low).astype(F)
