"""What stands out of the clouds round the fourth zone's tower: the observatory's
other houses, round towers under night-blue domes and slim spires between them."""
import courtkit  # noqa: F401
import math

import kit
from built import Built, at
from fogsea import lay

from spire.arcade import plain
from spire.banks import BILLOWS, FOOT, LEVEL, heaped
from spire.flat import standing, star_line
from spire.stones import cap, lit_wall

from .looks import enamel, gold
from .palette import P

# Towers with a dome: x, y of the middle, how wide, how high the wall ends (drawn
# px); whether the dome is open and looks out. Behind the platform, where the
# fight's title lies, there is only cloud.
DOMES = (
    (-340, -40, 176, -150, True), (-880, 130, 220, -130, False), (-160, 410, 104, -196, False),
    (1822, -76, 190, -166, True), (2100, 240, 150, -170, False), (2480, 520, 220, -150, True),
)
# Spires: x, y, how wide, how high the point stands.
SPIRES = (
    (-132, -210, 54, -96), (-470, 290, 76, -70), (-236, 440, 40, -130), (-560, 330, 48, -140),
    (1752, 452, 58, -96), (1690, -110, 46, -112), (1950, -104, 42, -124), (2290, -130, 80, -60), (2210, 300, 44, -128),
)
BANKS = (
    *(puff for x, y, w, *_ in DOMES for puff in heaped(x, y + w * 0.3, w, BILLOWS)), *(puff for x, y, w, _ in SPIRES for puff in heaped(x, y + w * 0.3, w * 1.3, BILLOWS)),
    (-60, 980, 260, 70, 1.15), (420, 1010, 330, 60, 0.9), (1150, 1015, 380, 60, 1.0), (1700, 985, 260, 70, 1.15),
)
LONG = 1.6
PUFFS = ((3.0, 90, 0.95), (1.8, 200, 0.66), (1.0, 420, 0.34))


def lit():
    return kit.hue("#ffdca0", second="#fff2cf", rough=0.6, glow=0.8, mottle=0.06, worn=0, vary=0)


def windows(s, x, y, r, up, many, high=17, wide=5.0):
    """Tall windows round a tower, a light behind each, on the side toward us."""
    for k in range(many):
        t = math.pi * (k + 0.5) / many
        a, b = x + (r + 0.4) * math.cos(t), y + (r + 0.4) * 0.65 * math.sin(t)
        half = wide * max(0.35, math.sin(t))
        bow = [(a + half * math.cos(c), up + high - half + half * math.sin(c)) for c in (math.pi * n / 8 for n in range(9))]
        standing(s.use(lit()), [(a + half, up), *bow, (a - half, up)], b + 0.8, b - 2)


def round_tower(s, x, y, r, top, look_wall, bands):
    s.use(look_wall).round(x, y, [(r, FOOT), (r, top)], n=44, close=False)
    for up in bands:
        s.use(plain(P.cap, P.wall_lit)).round(x, y, [(r, up - 5), (r + 3.5, up - 3), (r + 3.5, up + 2), (r, up + 4)], n=44, close=False)


def dome(k, x, y, w, top, opened):
    s, r = Built(f"dome-{k}"), w / 2
    round_tower(s, x, y, r, top, plain(P.wall, P.wall_dark), (top - 62,))
    windows(s, x, y, r, top - 44, 5, w * 0.14, w * 0.036)
    s.use(cap(P)).round(x, y, [(r, top - 8), (r + 6, top - 4), (r + 6, top + 2), (r - 2, top + 4)], n=44, close=False)
    far, high = r - 3, w * 0.42
    s.use(enamel()).round(x, y, [(far * math.cos(t), top + 3 + high * math.sin(t)) for t in (math.pi / 2 * n / 12 for n in range(13))], n=44, close=False)
    # Ribs of gold down the dome, a ball and a star on its top.
    for n in range(8):
        t = math.tau * (n + 0.5) / 8
        s.use(gold()).rod([(x + (far + 0.6) * math.cos(e) * math.cos(t), y + (far + 0.6) * 0.65 * math.cos(e) * math.sin(t), top + 3 + (high + 0.6) * math.sin(e)) for e in (math.pi / 2 * m / 10 for m in range(11))], 1.3, 6)
    if opened:
        # The slit it looks out of, and the glass in it.
        for e in range(6):
            a = math.radians(24 + 9 * e)
            s.use(kit.hue(P.hollow, worn=0, vary=0, mottle=0.04)).rod([(x - w * 0.055, y + (far + 1.2) * 0.65 * math.cos(a), top + 3 + (high + 1.2) * math.sin(a)), (x + w * 0.055, y + (far + 1.2) * 0.65 * math.cos(a), top + 3 + (high + 1.2) * math.sin(a))], w * 0.030, 8)
        b, up = y + far * 0.65 * math.cos(math.radians(46)), top + 3 + high * math.sin(math.radians(46))
        s.use(gold()).tube([at(x, b - 6, up - 6), at(x, b + 16, up + 17)], [w * 0.00042, w * 0.00052], 14)
        s.use(lit_wall(P)).tube([at(x, b + 15.5, up + 16.5), at(x, b + 17, up + 18)], [w * 0.00060, w * 0.00060], 14)
    s.use(gold()).round(x, y, [(0, top + high), (5, top + high + 2), (2, top + high + 8), (4, top + high + 12), (1.2, top + high + 17), (0.6, top + high + 24)], n=14, close=False)
    standing(s.use(gold()), star_line(x, top + high + 30, w * 0.045), y + 1.5, y - 1.5)
    s.done()


def spire(k, x, y, w, point):
    s, r = Built(f"spire-{k}"), w / 2
    top = point - w * 1.5
    round_tower(s, x, y, r * 0.8, top, plain(P.wall_lit, P.wall), (top - w * 0.9,))
    windows(s, x, y, r * 0.8, top - w * 0.55, 3, w * 0.30, w * 0.062)
    s.use(cap(P)).round(x, y, [(r * 0.8, top - 5), (r, top - 2), (r, top + 2), (r * 0.7, top + 3)], n=32, close=False)
    s.use(enamel()).round(x, y, [(r * 0.96, top + 2), (r * 0.62, top + w * 0.36), (r * 0.30, top + w * 0.86), (0.8, point)], n=32, close=False)
    s.use(gold()).round(x, y, [(0.5, point - 4), (2.6, point - 1), (2.6, point + 2), (0.6, point + 5), (0.4, point + 13)], n=12, close=False)
    s.done()


def stand():
    for k, those in enumerate(DOMES):
        dome(k, *those)
    for k, those in enumerate(SPIRES):
        spire(k, *those)
    lay((-1000, 2600, -470, 1240), LEVEL, BANKS, long=LONG, across=800, much=0.8, puffs=PUFFS, calm=0.30, most=1.0, low=-0.36, cells=(8, 11))
