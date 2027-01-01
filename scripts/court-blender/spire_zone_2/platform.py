"""The second zone's platform: four channels of still water in its marble, slabs
that are still wet, moss in the joints toward the edge and a few small shells."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

from spire.paving import SEAT, SQUASH, Floor, edge_of, noise, platform, roll, round_seal, stone_at, to_border

from .palette import P

F = np.float32
SEA = -230                 # the water's level (drawn px)
BED = SEA - 30             # what lies under it
# The channels: which way the four run (of a turn), from and to how far from the
# middle. They have lain so since before the remake. Never a ring round the
# seal: in a fight that reads as a place about to be hit.
FIRST, FROM, TO, WIDE = 0.047, SEAT + 16, SEAT + 186, 6.5
WET, MOSS = "#4f7f86", "#7c9a63"
# Shells the sea left: x, y, px across, which way they fan (of a turn).
SHELLS = ((112, 92, 15, 0.20), (142, 108, 9, 0.45), (1486, 96, 14, 0.30), (118, 806, 13, 0.10), (1478, 812, 15, 0.22), (1452, 796, 8, 0.02))


def channels(x, y, colour):
    """Water in the stone, level with it: nothing to trip over, nothing that shines."""
    rho, turn = round_seal(x, y)
    aside = (np.mod(turn - FIRST + 0.125, 0.25) - 0.125) * 2 * np.pi
    along = rho * np.cos(aside)
    off = np.hypot(rho * np.sin(aside), along - np.clip(along, FROM, TO))
    colour = mix(colour, rgb(P.lip), 0.30 * smooth(WIDE + 5, WIDE + 2, off))
    colour = mix(colour, rgb(P.joint), 0.75 * smooth(WIDE + 2.2, WIDE + 0.8, off))
    water = rgb(P.vein) * (0.92 + 0.16 * smooth(0.35, 0.65, noise(x, y, 60, 45, 2)))[..., None]
    return mix(colour, water, 0.9 * smooth(WIDE + 0.6, WIDE - 0.6, off))


def damp(x, y, colour):
    """Here and there a slab is still wet: a little darker, drying from its rim."""
    rho, turn = round_seal(x, y)
    k, j, u, v, many = stone_at(rho, turn)
    rim = np.minimum(np.minimum(u - k, k + 1 - u) * 96, np.minimum(v - np.floor(v), np.floor(v) + 1 - v) * rho * 2 * np.pi / many)
    wet = (roll(k, j, 9) > 0.80) & (k >= 1) & (to_border(x, y) > 0)
    return mix(colour, rgb(WET), 0.34 * wet * smooth(1, 16, rim + 26 * (noise(x, y, 46, 46, 3) - 0.5)))


def mossy(x, y, colour):
    """Moss along the big slabs outside the border, thickest at the corners."""
    corner = np.hypot(800 - np.abs(x - 800), (450 - np.abs(y - 450)) / SQUASH)
    much = smooth(470, 90, corner) * smooth(6, -8, to_border(x, y)) * smooth(20, 30, edge_of(x, y))
    return mix(colour, rgb(MOSS), 0.30 * much * smooth(0.54, 0.68, noise(x, y, 34, 47, 4)))


def shells(x, y, colour):
    """Small scallops lying flat."""
    for a, b, wide, way in SHELLS:
        dx, dy = (x - a) / wide, (y - b) / SQUASH / wide
        t = way * 2 * np.pi
        fan, up = dx * np.cos(t) - dy * np.sin(t), dx * np.sin(t) + dy * np.cos(t)
        far, turn = np.hypot(fan, up + 0.45), np.arctan2(fan, up + 0.45)
        rib = 0.5 + 0.5 * np.cos(turn * 11)
        body = smooth(0.06, -0.02, far - 0.95 - 0.05 * rib) * smooth(1.25, 1.12, np.abs(turn))
        shade = smooth(0.24, -0.02, np.hypot(fan - 0.10, up + 0.38) - 0.95) * smooth(1.45, 1.1, np.abs(turn))
        colour = mix(colour, rgb(P.joint), 0.45 * shade)
        colour = mix(colour, rgb("#e6ddcc") * (0.74 + 0.26 * rib)[..., None], body)
    return colour


def sea_worn(x, y, colour):
    return shells(x, y, channels(x, y, mossy(x, y, damp(x, y, colour))))


FLOOR = Floor(
    P, light=((120, 220, 360, 560, 700, 960), (1.0, 0.97, 1.0, 0.99, 0.94, 0.86)),
    warmth=(1.015, 0.975, 0.995), inlay=sea_worn, joint=0.94,
)


def lie(x, y, layout, dressed):
    """The platform, and round it the bed of the sea (far.py lays the water)."""
    colour, up = platform(FLOOR, np.clip(x, 0, 1600), np.clip(y, 0, 900))
    # A little past its edge, so that the last row of the floor's picture is stone.
    on = edge_of(x, y) >= -4
    bed = np.broadcast_to(rgb("#1f6f86"), colour.shape)
    return np.where(on, up, BED).astype(F), np.where(on[..., None], colour * (0.975 + 0.05 * noise(x, y, 24, 14)[..., None]), bed).astype(F)
