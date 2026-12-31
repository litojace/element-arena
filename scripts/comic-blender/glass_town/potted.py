"""The avenue's palms in their marble pots: a ringed trunk, a full crown of
feathered fronds arching out and down."""
import math

import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape, hue
from marblework import pot
from promenade.land import marble

GREENS = ("#63a855", "#7dbd5c", "#9bd06c", "#4f9450")


def frond(s, top, turn, long, up, wide, leaf):
    """One frond: a rib that rises and falls, leaflets close along both sides."""
    ca, sa, n = math.cos(turn), math.sin(turn), 26
    at = lambda u: (top[0] + ca * long * u * (1 - 0.18 * u), top[1] + sa * long * u * (1 - 0.18 * u), top[2] + long * (up * u - (up + 0.50) * u * u))
    rib = [at(k / n) for k in range(n + 1)]
    s.use(leaf).tube(rib, [0.013 - 0.00042 * k for k in range(n + 1)], 5)
    for k in range(2, n):
        x, y, z = rib[k]
        far = rib[k + 1]
        w = wide * math.sin(math.pi * min(1, 0.14 + 0.84 * k / n)) ** 0.8 * s.rnd.uniform(0.86, 1.08)
        for side in (-1, 1):
            tip = (x - sa * side * w + ca * w * 0.55, y + ca * side * w + sa * w * 0.55, z - w * s.rnd.uniform(0.42, 0.62))
            mid = (x - sa * side * w * 0.5 + ca * (w * 0.2 + 0.022), y + ca * side * w * 0.5 + sa * (w * 0.2 + 0.022), z - w * 0.10)
            s.add([(x, y, z), far, mid, tip], [(0, 1, 2), (0, 2, 3), (1, 3, 2)])


def stand(at, tall, turn, seed, fronds=19):
    s = Shape("avenue-palm", seed)
    r = s.rnd
    pot(s, 0, 0, 0.17, 0.25, marble)
    trunk = tall * 0.72
    s.use(hue("#a98660", second="#86654a", strata=("#775639", 22), grain=26, bump=0.5, worn=0.2, vary=0.03))
    lean = 0.05 * tall
    line = [(lean * u ** 1.8, 0, 0.22 + (trunk - 0.22) * u) for u in [i / 10 for i in range(11)]]
    s.tube(line, [0.075 - 0.028 * i / 10 for i in range(11)], 14)
    ring = hue("#8d6b4a", second="#a98660", worn=0.2, vary=0)
    for i in range(2, 30):  # where each old frond stood
        u = i / 30
        x, z, r0 = lean * u ** 1.8, 0.22 + (trunk - 0.22) * u, 0.075 - 0.028 * u
        s.use(ring).lathe([(r0 - 0.004, 0.0), (r0 + 0.005, 0.010), (r0 - 0.002, 0.024)], 14, (x, 0, z), close=False)
    top = (line[-1][0], 0, trunk + 0.02)
    greens = [hue(c, worn=0, mottle=0.10, bump=0.05, vary=0.03) for c in GREENS]
    for i in range(fronds):
        up = 0.30 + 1.0 * (i / (fronds - 1)) ** 1.1  # the lowest droop, the last stand up
        frond(s, top, i * 2.39996 + r.uniform(-0.12, 0.12), tall * r.uniform(0.44, 0.52), up, tall * 0.105, greens[3 if i < 5 else i % 3])
    for i in range(5):
        a = i * math.tau / 5
        s.use(hue("#7a5434", worn=0.2)).ball((top[0] + 0.05 * math.cos(a), 0.05 * math.sin(a), top[2] - 0.05), 0.036, n=2)
    return kit.stand(s.mesh(), at, 1.0, turn, THING)
