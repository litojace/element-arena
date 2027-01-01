"""The ground: clean damp sand the tide has left, the beach round it with its
pools, and the sea far out behind."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth
from raid_coliseum.ground import noise

from . import drawn, plan
from . import palette as P

F = np.float32
EDGE = plan.CURB["back"]


def waves(x, y, mid, long=24):
    """The small ridges low water leaves: 0 to 1, long and a little wavy."""
    t = (y / 0.65 + 46 * (mid - 0.5) + 10 * np.sin(x / 130)) / long
    return 0.5 + 0.5 * np.sin(t * 2 * np.pi)


def floor(x, y):
    broad, mid = noise(x, y, 460, 50), noise(x, y, 150, 51)
    colour = mix(rgb(P.FLOOR), rgb(P.FLOOR_DAMP), smooth(0.34, 0.66, broad))
    ridge = waves(x, y, mid) * smooth(0.40, 0.64, mid)
    # Still wet toward the sea: a faint sheen of sky, in long level streaks.
    streak = smooth(0.42, 0.66, noise(x * 0.22, y, 60, 55))
    wet = 0.30 * smooth(360, 20, y + 60 * (broad - 0.5)) * (0.45 + 0.55 * streak)
    colour = mix(colour * (1 + 0.040 * (ridge - 0.5))[..., None], rgb(P.SHEEN), wet)
    return drawn.draw(x, y, colour, 0.8 * ridge, smooth(0.50, 0.70, noise(x, y, 110, 56)))


def off_line(x, y, points):
    """How far each spot lies from a bent line (px of ground)."""
    near = np.full(np.shape(x), 1e9, F)
    for (ax, ay), (bx, by) in zip(points, points[1:]):
        dx, dy = bx - ax, (by - ay) / 0.65
        px, py = x - ax, (y - ay) / 0.65
        t = np.clip((px * dx + py * dy) / (dx * dx + dy * dy), 0, 1)
        near = np.minimum(near, np.hypot(px - t * dx, py - t * dy))
    return near


def moat(x, y):
    """The moat's water, one line from the sea round the castle and back to it: 1
    on its bank, wider here and narrower there."""
    m = plan.MOAT
    past = np.maximum(m["left"] - x, x - m["right"]), (y - m["front"]) / 0.65
    far = np.hypot(np.maximum(past[0], 0), np.maximum(past[1], 0))
    bends = 46 * (noise(x, y, 260, 61) - 0.5) + 30 * (noise(x, y, 75, 66) - 0.5)
    half = m["half"] + 9 * (noise(x, y, 150, 62) - 0.5)
    past_bank = np.abs(far - m["out"] + bends) - half
    # Its bank slopes gently: a steep one turns the foam to teeth.
    return 1 + past_bank / np.where(past_bank > 0, 90, 34)


def into_pools(x, y):
    """How far out of the nearest water each spot lies: 1 on its rim."""
    pools = [np.hypot((x - cx) / a, (y - cy) / b) + 0.42 * (noise(x, y, 120, 53) - 0.5) + 0.10 * np.sin(2 * np.arctan2(y - cy, x - cx) + cx)
             for cx, cy, a, b in plan.POOLS]
    channel = 1 + (off_line(x, y, plan.CHANNEL) - 12 - 8 * (noise(x, y, 60, 63) - 0.5)) / 60
    return np.minimum.reduce([*pools, channel, moat(x, y)])


def dunes(x, y):
    """How high the low dunes stand, 0 to 1."""
    return np.maximum.reduce([smooth(1.0, 0.1, np.hypot((x - cx) / wide, (y - cy) / (wide * 0.42))) for cx, cy, wide, _ in plan.DUNES])


def water(x, y, out):
    """A pool from its shallows to its deep, with the sky lying in it."""
    colour = mix(rgb(P.POOL_SHALLOW), rgb(P.POOL), smooth(0.95, 0.74, out))
    colour = mix(colour, rgb(P.POOL_DEEP), 0.85 * smooth(0.72, 0.28, out))
    sky = smooth(0.52, 0.66, noise(x * 0.30, y, 26, 57)) * smooth(0.90, 0.70, out)
    # One bright line where the water meets its bank.
    return mix(mix(colour, rgb(P.POOL_SKY), 0.55 * sky), rgb(P.FOAM), 0.34 * smooth(0.89, 0.985, out))


def beach(x, y):
    mid, small = noise(x, y, 330, 52), noise(x, y, 90, 58)
    out = into_pools(x, y)
    far = y + 16 * (noise(x, y, 260, 54) - 0.5)
    # It is wet where it lies low: round the pools, and where the sea has been.
    low = np.maximum(smooth(2.1, 1.05, out + 0.5 * (small - 0.5)), smooth(-60, plan.SHORE, far))
    damp = np.clip(low + 0.55 * smooth(0.40, 0.78, mid), 0, 1)
    ridge = waves(x, y, mid, 30) * smooth(0.38, 0.62, small)
    colour = mix(rgb(P.BEACH), rgb(P.BEACH_DAMP), damp) * (1 + 0.05 * (ridge - 0.5) + 0.05 * (small - 0.5))[..., None]
    dune = dunes(x, y)
    colour = mix(colour, rgb(P.BEACH), 0.8 * dune)
    up = 7 * (mid - 0.5) + 1.2 * ridge + 16 * dune
    # A pool's rim: a low swell, then a dark wet lip, then the water below it.
    up = up + 4 * smooth(1.40, 1.16, out) * smooth(1.02, 1.12, out)
    colour = mix(colour, rgb(P.POOL_RIM), 0.70 * smooth(1.20, 1.04, out))
    colour = mix(colour, water(x, y, out), smooth(1.035, 0.975, out))
    up = up + (-4 - up) * smooth(1.22, 1.0, out)
    sea = mix(rgb(P.SEA), rgb(P.SEA_FAR), smooth(plan.SHORE - 12, plan.HORIZON, y)) * (1 + 0.10 * (noise(x * 0.25, y, 14, 59) - 0.5))[..., None]
    colour = mix(colour, sea, smooth(plan.SHORE + 2, plan.SHORE - 4, far))
    lace = smooth(0.50, 0.60, noise(x, y * 2, 30, 60))
    foam = np.maximum(smooth(6, 2.5, np.abs(far - plan.SHORE)), 0.75 * lace * smooth(9, 5, np.abs(far - plan.SHORE - 9)))
    # The last wave's thin edge, left higher on the sand.
    last = np.abs(far - plan.SHORE - 24 - 9 * np.sin(x / 90))
    foam = np.maximum(foam, 0.55 * smooth(2.6, 1.0, last) * smooth(0.40, 0.56, noise(x, y * 2, 50, 64)))
    return mix(colour, rgb(P.FOAM), foam), up * smooth(plan.SHORE - 10, plan.SHORE + 30, far)


def lie(x, y, layout, dressed):
    colour, up = floor(x, y)
    wild, rough = beach(x, y)
    far = smooth(0, 10, np.maximum.reduce([-x, x - 1600, -y, y - EDGE]))
    return (up + (rough - up) * far).astype(F), mix(colour, wild, far).astype(F)
