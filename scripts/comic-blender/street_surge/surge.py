"""One moment of the surge: two beds of current that part and meet again over
the wet ground, feelers that lie flat on it, and what leaps off it."""
import numpy as np

from street_surge.current import EAST, WEST, Glowing, jagged

LEFT, RIGHT = 40, 1160
GROUND = 140  # the row its middle lies on
FAR = RIGHT - LEFT


def bed(x):
    """The row the ground's wettest way lies on."""
    return GROUND + 13 * np.sin(x / 148 + 0.6) + 6 * np.sin(x / 61 + 1)


def parted(x):
    """How far apart the two streams are there."""
    return 17 * np.sin(x / 95) ** 2 * (np.sin(x / 210 + 0.4) > -0.2)


def stream(rng, drawing, head, way, wide, share, wander):
    """Short jumps from the right end to `head`, thin at the street's two ends."""
    x, y = RIGHT, way(RIGHT)
    while x > head + 6:
        nx = max(head, x - rng.uniform(55, 150))
        ny = way(nx) + rng.uniform(-1, 1) * wander
        ends = min(1, 0.35 + (nx - LEFT) / 170, 0.35 + (RIGHT - nx) / 170)
        drawing.line(jagged(rng, (x, y), (nx, ny), rng.uniform(3.5, 7.5)), wide * ends * rng.uniform(0.8, 1.25), WEST, share, 0.85)
        x, y = nx, ny


def feeler(rng, drawing, head):
    """A thin arm over the wet ground, as flat as the eye sees the street."""
    x, side, long = rng.uniform(head + 10, RIGHT - 30), rng.choice([-1, 1]), rng.uniform(34, 104)
    y = bed(x) + side * parted(x) * 0.5
    drawing.line(jagged(rng, (x, y), (x + rng.choice([-1, 1]) * long, y + side * long * rng.uniform(0.14, 0.34)), 4), 1.9, WEST, 0.85, 0.15)


def leap(rng, drawing, x):
    """A spark that jumps up and lands again, or breaks off on its way."""
    long, turned = rng.uniform(80, 180), rng.choice([-1, 1])
    high = long * rng.uniform(0.28, 0.58)
    n = int(6 + long / 13)
    t = np.linspace(0, 1, n)
    lean = t ** rng.uniform(0.55, 1.8)
    xs = x + turned * long * t
    way = np.c_[xs, bed(xs) - high * 4 * lean * (1 - lean)]
    way[1:-1] += np.c_[rng.uniform(-6, 6, n - 2), rng.choice([-1, 1], n - 2) * rng.uniform(3, 9, n - 2)]
    breaks = rng.random() < 0.45
    if breaks:
        way = way[: max(4, int(n * rng.uniform(0.4, 0.65)))]
    drawing.line(way, rng.uniform(1.8, 3), EAST if rng.random() < 0.2 else WEST, 0.95, 0.2 if breaks else 0.7)
    fork = way[rng.integers(1, len(way) - 1)]
    drawing.line(jagged(rng, fork, fork + (rng.uniform(-34, 34), -rng.uniform(12, 38)), 4, 4), 1.6, WEST, 0.8, 0.2)


def front(rng, drawing, head):
    """Its head, feeling its way ahead to the left."""
    y = bed(head)
    for turn in np.linspace(-1.1, 1.1, 7) + rng.uniform(-0.15, 0.15, 7):
        long = rng.uniform(38, 96) * (1 - 0.35 * abs(turn))
        up = np.sin(turn) * long
        drawing.line(jagged(rng, (head + 12, y), (head - np.cos(turn) * long, y + up * (0.34 if up > 0 else 0.8)), 5), 3.1, WEST, 1, 0.12)
    for wide, tall, share in ((64, 13, 0.75), (20, 9, 0.9)):
        drawing.shine(share * np.exp(-(((drawing.x - head - 10) / wide) ** 2) - ((drawing.y - y) / tall) ** 2), (0.5, 0.72, 1))


def on_the_ground(drawing, head):
    """What the wet ground gives back of it."""
    def rise(v):
        k = np.clip(v / 120, 0, 1)
        return k * k * (3 - 2 * k)
    there = 0.9 * rise(drawing.x - head + 30) * rise(RIGHT + 30 - drawing.x)
    off = drawing.y - bed(drawing.x)
    drawing.shine(there * (0.55 * np.exp(-(((off - 2) / 21) ** 2)) + 0.35 * np.exp(-((off / 7) ** 2))), WEST[0])


def moment(seed, head=LEFT):
    """The surge with its front at `head`: LEFT once it has run the street."""
    rng = np.random.default_rng(seed)
    drawing = Glowing()
    stream(rng, drawing, head, lambda x: bed(x) - parted(x) * 0.5, 3.9, 1, 3)
    stream(rng, drawing, head, lambda x: bed(x) + parted(x) * 0.62, 2.5, 0.9, 4)
    for _ in range(int(12 * (RIGHT - head) / FAR) + 1):
        feeler(rng, drawing, head)
    for k in range(4):
        x = LEFT + 110 + (k + rng.uniform(0.05, 0.95)) * (FAR - 250) / 4
        if x > head + 70 and rng.random() < 0.85:
            leap(rng, drawing, x)
    if head > LEFT:
        front(rng, drawing, head)
    on_the_ground(drawing, head)
    return drawing
