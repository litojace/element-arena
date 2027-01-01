"""The second zone's platform: thin channels of still water run through its
marble, out from the seal to a ring round it."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

from spire.paving import MIDDLE, RINGS, SEAT, SQUASH, Floor, edge_of, noise, platform

from .palette import P

F = np.float32
SEA = -230                 # the water's level (drawn px)
BED = SEA - 30             # what lies under it
# The channels: the ring's radius, and which way the four from the seal run
# (of a turn). They have lain so since before the remake.
ROUND, FIRST, WIDE = SEAT + 2 * RINGS, 0.047, 4.2


def channels(x, y, colour):
    """Water in the stone, level with it: nothing to trip over, nothing that shines."""
    dx, dy = x - MIDDLE[0], (y - MIDDLE[1]) / SQUASH
    rho, turn = np.hypot(dx, dy), np.arctan2(dy, dx) / (2 * np.pi)
    off = np.abs(rho - ROUND)
    aside = (np.mod(turn - FIRST + 0.125, 0.25) - 0.125) * 2 * np.pi
    ray = np.abs(rho * np.sin(aside))
    off = np.minimum(off, np.where((rho > SEAT + 6) & (rho < ROUND), ray, 99))
    colour = mix(colour, rgb(P.lip), 0.30 * smooth(WIDE + 5, WIDE + 2, off))
    colour = mix(colour, rgb(P.joint), 0.75 * smooth(WIDE + 2.2, WIDE + 0.8, off))
    water = rgb(P.vein) * (0.92 + 0.16 * smooth(0.35, 0.65, noise(x, y, 60, 45, 2)))[..., None]
    return mix(colour, water, 0.9 * smooth(WIDE + 0.6, WIDE - 0.6, off))


FLOOR = Floor(
    P, light=((120, 220, 360, 560, 700, 960), (1.0, 0.97, 1.0, 0.99, 0.94, 0.86)),
    warmth=(1.015, 0.975, 0.995), inlay=channels,
)


def lie(x, y, layout, dressed):
    """The platform, and round it the bed of the sea (far.py lays the water)."""
    colour, up = platform(FLOOR, np.clip(x, 0, 1600), np.clip(y, 0, 900))
    # A little past its edge, so that the last row of the floor's picture is stone.
    on = edge_of(x, y) >= -4
    bed = np.broadcast_to(rgb("#1f6f86"), colour.shape)
    return np.where(on, up, BED).astype(F), np.where(on[..., None], colour * (0.975 + 0.05 * noise(x, y, 24, 14)[..., None]), bed).astype(F)
