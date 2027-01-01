"""The ground: packed wet sand the tide has left, the beach round it with its
pools, and the sea far out behind."""
import courtkit  # noqa: F401
import numpy as np
from noise import fbm, mix, rgb, smooth  # noqa: F401
from raid_coliseum.ground import noise

from . import palette as P
from . import plan

F = np.float32
EDGE = 905  # where the floor ends toward us, and how far down the beach lies
DOWN = -30


def waves(x, y, mid):
    """The small ridges low water leaves: 0 to 1, long and a little wavy."""
    t = (y / 0.65 + 46 * (mid - 0.5) + 10 * np.sin(x / 130)) / 24
    return 0.5 + 0.5 * np.sin(t * 2 * np.pi)


def floor(x, y):
    broad, mid = noise(x, y, 460, 50), noise(x, y, 150, 51)
    colour = mix(rgb(P.FLOOR), rgb(P.FLOOR_DAMP), smooth(0.40, 0.60, broad))
    ridge = waves(x, y, mid) * smooth(0.46, 0.62, mid)
    return colour * (1 + 0.035 * (ridge - 0.5))[..., None], 0.9 * ridge


def beach(x, y):
    mid = noise(x, y, 190, 52)
    colour = mix(rgb(P.BEACH), rgb(P.BEACH_DAMP), smooth(0.42, 0.58, mid))
    up = 5 * (mid - 0.5)
    for cx, cy, a, b in plan.POOLS:
        out = np.hypot((x - cx) / a, (y - cy) / b) + 0.5 * (noise(x, y, 120, 53) - 0.5)
        colour = mix(colour, rgb(P.POOL), smooth(1.0, 0.94, out))
        up = up + (-7 - up) * smooth(1.12, 0.9, out)
    far = y + 16 * (noise(x, y, 260, 54) - 0.5)
    colour = mix(colour, rgb(P.SEA), smooth(plan.SHORE + 2, plan.SHORE - 4, far))
    foam = smooth(9, 3, np.abs(far - plan.SHORE))
    return mix(colour, rgb(P.FOAM), foam), up * smooth(plan.SHORE - 10, plan.SHORE + 30, far)


def lie(x, y, layout, dressed):
    colour, up = floor(x, y)
    out = np.maximum.reduce([-x, x - 1600, -y, y - EDGE])
    wild, rough = beach(x, y)
    far = smooth(0, 10, out)
    colour, up = mix(colour, wild, far), up + (rough - up) * far
    return (up + DOWN * smooth(EDGE, EDGE + 5, y)).astype(F), colour.astype(F)
