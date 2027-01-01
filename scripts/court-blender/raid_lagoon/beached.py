"""What the tide left on the beach: a rowboat on its side, a bucket, a spade,
and the great wave that waits far out."""
import courtkit  # noqa: F401
import numpy as np
from kinds import SOFT
from noise import mix, rgb, smooth
from raid_coliseum.ground import noise
from rock import sheet

from built import Built, at
from game_view import DOWN, UP

from . import palette as P
from . import plan


def boat(s):
    """A hull of ribs, lying a little over, open side up."""
    x, y = plan.BOAT
    s.use(P.wood())
    rows = []
    for t in np.linspace(-1, 1, 15):
        half, lift = 44 * (1 - abs(t) ** 2.4) + 2, 10 * t * t
        rows.append([(x + 122 * t + 10 * u, y + half * np.sin(u * 1.35) * 0.65, lift + 44 * (1 - np.cos(u * 1.35)) + 9 * u) for u in np.linspace(-1, 1, 11)])
    s.sheet([[at(*p) for p in row] for row in rows], both=True)
    for t in (-0.42, 0.10, 0.55):
        s.block(x + 122 * t - 8, x + 122 * t + 8, y - 24, y + 24, 24, 29)


def toys(s):
    x, y = plan.BUCKET
    s.use(P.toy())
    s.round(x, y, ((28, 0), (38, 62), (42, 62), (42, 68), (35, 68), (26, 8), (0, 8)), 36)
    s.rod([(x + 78, y + 46, 2), (x + 142, y + 10, 5)], 5)
    s.block(x + 46, x + 84, y + 36, y + 62, 0, 5, 0.03)


def wave():
    """It curls toward us under its white crest, and never comes."""
    x, t = np.meshgrid(np.arange(-1060, 2664, 6, np.float32), np.linspace(0, 1, 40, dtype=np.float32))
    line = noise(x, np.zeros_like(x), 620, 60, 3)
    high = 52 + 84 * smooth(0.30, 0.70, line)
    curl = 26 * smooth(0.55, 1, t) * high / 100
    body = mix(rgb(P.SEA), rgb(P.WAVE_TOP), t)
    colour = mix(body, rgb(P.FOAM), smooth(0.80, 0.90, t + 0.25 * (noise(x, 90 * t, 46, 61) - 0.5)))
    sheet("wave", x / 100, -(plan.WAVE + curl) / DOWN, high * t / UP, colour, SOFT)


def build():
    s = Built("beached")
    boat(s)
    toys(s)
    s.done()
    wave()
