"""A striped hammock between two posts: its cloth from the near edge down and
up to the far one, its fringe, its cords. `side` picks what is drawn: all of
it, only what lies behind somebody in it, or only what lies before."""
import math

import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape, hue

from .views import POSTS_AT, on

SAG, ACROSS, ROUND = 148, 96, 24
WIDE = 0.34                             # half its width at the middle, away from us


def cloth(col):
    return hue(col, second=col, mottle=0.10, grain=34, bump=0.16, worn=0, vary=0)


def hang(x0, x1, y):
    inner, w = (x1 - x0) * 0.17, x1 - x0

    def at(t, q):
        """Along it, and round it: 0 the near edge, half the bottom, 1 the far edge."""
        bow = math.sin(math.pi * t)
        near, low, far = y + 26 + SAG * 0.62 * bow, y + 26 + (SAG + 40) * bow ** 0.86, y + 26 + (SAG * 0.62 - 20) * bow
        turn = math.pi * q
        edge = near + (far - near) * (1 - math.cos(turn)) / 2
        row = edge + (low - edge) * math.sin(turn) ** 0.8
        away = POSTS_AT - WIDE * bow ** 0.7 * math.cos(turn)
        return on(x0 + inner + (w - inner * 2) * t, row + 1.2 * math.sin(t * 60) * bow, away)
    return at


def stand(x0, x1, y, colours, side="all"):
    at = hang(x0, x1, y)
    s = Shape("hammock", round(x0))
    main, pale = (cloth(c) for c in colours)
    a, b = {"all": (0, ROUND), "near": (0, ROUND // 2), "far": (ROUND // 2, ROUND)}[side]
    for i in range(16):
        s.use(pale if i % 3 == 1 else main)
        n = ACROSS // 16
        s.sheet([[at((i * n + k) / ACROSS, j / ROUND) for k in range(n + 1)] for j in range(a, b + 1)])
    if side != "far":
        rim = [at(k / ACROSS, 0) for k in range(ACROSS + 1)]
        s.use(main).tube(rim, 0.012, 8)
        cords(s, at, x0, x1, y)
        fringe(s, at, pale)
    if side != "near":
        s.use(main).tube([at(k / ACROSS, 1) for k in range(ACROSS + 1)], 0.012, 8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def fringe(s, at, pale):
    s.use(pale)
    for i in range(4, 77):
        x, y, z = at(i / 80, 0.42)
        long = 0.055 + 0.012 * s.rnd.random()
        s.tube([(x, y, z), (x + 0.006, y - 0.004, z - long * 0.5), (x + s.rnd.uniform(-0.008, 0.012), y, z - long)], 0.0042, 5)


def cords(s, at, x0, x1, y):
    """They gather in a ring that is roped round the post."""
    s.use(hue("#d8c49a", second="#b89c6c", grain=40, bump=0.4, worn=0, vary=0))
    for post, end, way in ((x0, 0, 1), (x1, 1, -1)):
        px, py, pz = on(post, y - 10)
        ring = (px + way * 0.16, py - 0.02, pz - 0.02)
        for i in range(7):
            ex, ey, ez = at(end + way * 0.012, i / 6)
            s.tube([ring, ((ring[0] + ex) / 2, (ring[1] + ey) / 2, (ring[2] + ez) / 2 - 0.008), (ex, ey, ez)], 0.0055, 5)
        s.tube([ring, (px + way * 0.07, py - 0.02, pz)], 0.013, 6)
        for d in (-0.022, 0, 0.022):
            s.lathe([(0.086, -0.012), (0.098, 0.0), (0.086, 0.012)], 18, (px, py, pz + d), close=False)
        s.ball(ring, 0.024, n=2)


def sleeper(x, y, colour):
    """Somebody small, all under a blanket, a pillow at one end."""
    s = Shape("sleeper", round(x))
    k = POSTS_AT / 2900
    px, py, pz = on(x - 96, y + 14)
    s.use(cloth("#fdf6e8")).ball((px, py, pz), 1, (62 * k, 0.16, 34 * k), 4)
    s.use(cloth(colour))
    cols, rows = 40, 18
    grid = []
    for j in range(rows + 1):
        a = math.pi * j / rows
        line = []
        for i in range(cols + 1):
            t = i / cols
            high = 116 * math.sin(math.pi * min(1, t * 1.15 + 0.02)) ** 0.55 * (1 - 0.42 * t)
            fold = 1 + 0.035 * math.sin(t * 24 + 2.2 * math.cos(a) * 2)
            cx, cy, cz = on(x - 84 + 214 * t, y + 64 - high * math.sin(a) * fold)
            line.append((cx, cy - 0.24 * math.cos(a) * math.sin(math.pi * (0.08 + 0.84 * t)) ** 0.5, cz))
        grid.append(line)
    s.sheet(grid)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
