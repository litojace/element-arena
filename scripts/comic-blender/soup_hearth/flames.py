"""The log fire as it burns: each moment of a round of it drawn by hand, as
the sea's waves are (song_wash). Tongues lick up from their own places among
the logs, stretch, split and go out at the tip, each at its own pace.

Lengths are the frame's units (3600 by 900), heights counted up; moments ms.
"""
import math
import os
import sys
from dataclasses import dataclass

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import trailkit  # noqa: E402,F401
import cv2  # noqa: E402
import numpy as np  # noqa: E402
from noise import rgb, smooth  # noqa: E402

F = np.float32
ROUND = 2000  # one round of the fire, ms: it ends as it began
EVERY = 80    # from one drawing to the next
MOMENTS = tuple(range(0, ROUND, EVERY))
BOX = (1160, 540, 330, 200)  # where it burns: left, top, width, height
FINER = 3     # drawn so many times larger, for clean edges


@dataclass(frozen=True)
class Tongue:
    x: float
    foot: float       # the row it stands on
    tall: float
    wide: float       # half of it, near its foot
    beat: int         # how often a round it leaps
    late: float       # its own moment in the round, 0 to 1
    lean: float = 0.0


def _forked(*tongues):
    """Each with a slimmer one out of the same foot, at its own pace: the two
    part and meet again, so a flame splits at its top."""
    side = lambda i: 1 if i % 2 else -1
    return tongues + tuple(
        Tongue(f.x + side(i) * 0.62 * f.wide, f.foot, f.tall * 0.74, f.wide * 0.66, 5 - f.beat, (f.late + 0.37) % 1, f.lean + side(i) * 0.10)
        for i, f in enumerate(tongues) if f.wide >= 14)


def _low(x0, x1, foot, n):
    """Little ones side by side, which the tall ones stand among."""
    return tuple(Tongue(x0 + (x1 - x0) * (i + 0.5) / n, foot, 20 + 9 * (i * 7 % 3), (x1 - x0) / n * 0.95, 3 + i % 2, (i * 0.37) % 1) for i in range(n))


# Behind the upper logs, up round the pot; and out from between the logs.
BEHIND = _forked(
    Tongue(1224, 678, 54, 13, 2, 0.10, -0.06),
    Tongue(1252, 676, 86, 18, 3, 0.55, -0.10),
    Tongue(1291, 674, 64, 19, 2, 0.30, -0.05),
    Tongue(1330, 670, 54, 20, 3, 0.85, 0.02),
    Tongue(1368, 670, 66, 19, 2, 0.62, 0.05),
    Tongue(1407, 674, 90, 18, 3, 0.20, 0.10),
    Tongue(1437, 676, 52, 12, 2, 0.78, 0.07),
) + _low(1222, 1446, 677, 9)
BEFORE = _forked(
    Tongue(1240, 730, 46, 12, 3, 0.40, 0.05),
    Tongue(1276, 731, 72, 17, 2, 0.90, 0.02),
    Tongue(1362, 731, 54, 14, 3, 0.05, 0.03),
    Tongue(1400, 731, 76, 17, 2, 0.48, -0.03),
    Tongue(1430, 730, 42, 11, 3, 0.70, -0.06),
) + _low(1214, 1302, 731, 5) + _low(1338, 1440, 731, 6)
# What stands in front of them: the round ends of the lower logs (middle, half size).
ENDS = ((1193, 721.5, 13, 14), (1320.5, 721, 18, 16), (1452, 721, 16, 14))
# The upper logs' own upper edge, for the fire behind them.
LOG_TOP = ((1160, 690), (1211, 690), (1214, 672), (1232, 667), (1330, 658), (1372, 655), (1378, 663), (1440, 667), (1450, 672), (1453, 690), (1490, 690))

# From the cool edge to the heart: how hot, and its colour.
HEAT = ((0.05, "#d9481a"), (0.17, "#f97c1f"), (0.36, "#ffb02e"), (0.60, "#ffe066"), (0.84, "#fff6cf"))
CLIMBS = 170.0  # how fast what eats at the flames rises, units a second


def _rising(size, seed, wide=512):
    """Noise that comes round again after a round of climbing (and sideways)."""
    tall = round(CLIMBS * ROUND / 1000)
    white = np.random.default_rng(seed).standard_normal((tall, wide))
    fy, fx = np.fft.fftfreq(tall)[:, None], np.fft.fftfreq(wide)[None]
    soft = np.fft.ifft2(np.fft.fft2(white) * np.exp(-((fy * size[1]) ** 2 + (fx * size[0]) ** 2) * 5.0)).real
    return (soft / soft.std()).astype(F)


BITES, CURLS = _rising((15, 26), 11), _rising((60, 70), 12)


def _at(tile, x, up, t):
    """`tile` at these places, risen for t ms."""
    tall, wide = tile.shape
    v = (up - CLIMBS * t / 1000) % tall
    return cv2.remap(np.pad(tile, ((0, 2), (0, 2)), mode="wrap"), (x % wide).astype(F), v.astype(F), cv2.INTER_LINEAR)


def heat_of(tongues, x, y, t):
    """How hot it is at each place: 0 outside, about 1 in the heart."""
    turn = 2 * math.pi * t / ROUND
    heat = np.zeros(x.shape, F)
    for i, f in enumerate(tongues):
        up = f.foot - y
        own = 2 * math.pi * f.late
        leap = 0.5 + 0.5 * math.sin(f.beat * turn + own)
        tall = f.tall * (0.62 + 0.38 * leap ** 1.5 + 0.08 * math.sin((f.beat + 2) * turn + 2.3 * own))
        u = np.clip(up / tall, -0.2, 1.6)
        # It sways more the higher up, in waves that run up it.
        sway = 7.5 * np.clip(u, 0, 1.4) ** 1.4 * np.sin(2 * math.pi * up / 74 - (4 + i % 2) * turn + own)
        sway += 5.0 * np.clip(u, 0, 1.4) ** 1.2 * _at(CURLS, x * 0.6 + 97 * i, up, t)
        mid = f.x + f.lean * up + sway
        wide = 1.2 * f.wide * np.sqrt(np.clip(smooth(-0.14, 0.16, u), 0, 1)) * np.clip(1 - u, 0, 1) ** 1.05 * (1.0 + 0.25 * leap * smooth(0.5, 0.1, u))
        core = 1 - np.abs(x - mid) / np.maximum(wide, 0.6)
        # What eats at it: nothing at its foot, all of it toward the tip.
        bite = _at(BITES, x + 53 * i, up, t)
        one = core * (1.02 - 0.72 * np.clip(u, 0, 1)) - np.clip(u - 0.18, 0, 1) * (0.10 + 0.30 * bite)
        # (Feet run together; the tips stay apart.)
        one = np.where(u < 1, np.clip(one, 0, 1.1), 0)
        heat = np.maximum(heat, one) + 0.35 * np.minimum(heat, one) * smooth(0.5, 0.0, u)
    return np.maximum(heat, _torn_off(tongues, x, y, t))


def _torn_off(tongues, x, y, t):
    """The tips that came away: each leap of a tall one lets a drop of flame
    go, which climbs on, narrows and is out within a third of a second."""
    heat = np.zeros(x.shape, F)
    for i, f in enumerate(tongues):
        if f.tall < 60:
            continue
        leap = ROUND / f.beat
        # (It is highest a quarter of a leap in, less its own moment.)
        since = (t - leap * (0.25 - f.late)) % leap
        on = since / 330
        if on >= 1:
            continue
        up = f.tall * (0.92 + 0.62 * on)
        mid_x = f.x + f.lean * up + 5 * math.sin(2.4 * on + 7 * f.late)
        mid_y = f.foot - up
        long, slim = 13 * (1 - on) ** 0.6 + 2, 4.4 * (1 - on) ** 0.8
        v = (mid_y - y) / long  # -1 at its round foot, 1 at its point
        wide = slim * np.sqrt(np.clip(1 - v ** 2, 0, 1)) * (1 - 0.45 * v)
        bend = mid_x + 3.5 * np.sin(v * 1.6 + 5 * on)
        one = 1 - np.abs(x - bend) / np.maximum(wide, 0.3)
        heat = np.maximum(heat, np.where(np.abs(v) < 1, np.clip(one, 0, 1) * (0.62 - 0.35 * on), 0))
    return heat


def _coloured(heat):
    """A flame's flat tones, from its edge to its heart, and how much it hides."""
    edge = 0.035
    colour = np.broadcast_to(rgb(HEAT[0][1]), (*heat.shape, 3)).astype(F)
    for hot, tone in HEAT[1:]:
        colour = colour + (rgb(tone) - colour) * smooth(hot - edge, hot + edge, heat)[..., None]
    return colour, smooth(HEAT[0][0] - 0.02, HEAT[0][0] + 0.05, heat)


def _over(below, colour, hides):
    a = hides + below[..., 3] * (1 - hides)
    c = (colour * hides[..., None] + below[..., :3] * (below[..., 3] * (1 - hides))[..., None]) / np.maximum(a, 1e-4)[..., None]
    return np.dstack([c, a]).astype(F)


def picture(t, scale):
    """The fire at t, `scale` px for each unit: colour and how much it hides."""
    left, top, w, h = BOX
    k = scale * FINER
    y, x = np.mgrid[0:round(h * k), 0:round(w * k)].astype(F)
    x, y = (x + 0.5) / k + left, (y + 0.5) / k + top
    art = np.zeros((*x.shape, 4), F)
    row = np.interp(x[0], *zip(*LOG_TOP))[None]
    for tongues, hidden in ((BEHIND, smooth(row + 1.0, row - 1.5, y)), (BEFORE, 1.0)):
        heat = heat_of(tongues, x, y, t)
        colour, hides = _coloured(heat)
        art = _over(art, colour, hides * hidden)
    for ex, ey, rx, ry in ENDS:
        art[..., 3] *= smooth(0.97, 1.06, np.hypot((x - ex) / rx, (y - ey) / ry))
    art[..., 3] *= smooth(733, 731, y)
    weighed = np.dstack([art[..., :3] * art[..., 3:], art[..., 3]])
    size = round(w * scale), round(h * scale)
    small = cv2.resize(weighed, size, interpolation=cv2.INTER_AREA)
    return np.dstack([small[..., :3] / np.maximum(small[..., 3:], 1e-4), small[..., 3]])
