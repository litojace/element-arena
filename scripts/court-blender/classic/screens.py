"""Folding screens: four panels of gold leaf in black lacquer, one painted with
bamboo under the moon, the other with a plum in blossom and two cranes."""
import math

import courtkit  # noqa: F401
import kit
from built import Built, at
from game_view import UP

from . import palette as P

PANELS = 4
FOLD = 12          # how deep the folds go (px of ground)
HIGH = 45          # drawn px
RIM, KICK = 2.4, 4.0
BASE = 3.2         # how high the board it stands on is (drawn px)


class Panel:
    """One leaf of a screen: places on its face by px across and up."""

    def __init__(self, s, x0, y0, x1, y1):
        self.s = s
        self.a, self.b = at(x0, y0), at(x1, y1)
        dx, dy = self.b[0] - self.a[0], self.b[1] - self.a[1]
        self.long = math.hypot(dx, dy)
        self.way = dx / self.long, dy / self.long
        self.turn = math.atan2(dy, dx)
        self.x0, self.wide = x0, x1 - x0

    def spot(self, x, up, out=0.0):
        """A point of the face, x by the picture's own px; `out` px toward us."""
        t = (x - self.x0) / self.wide * self.long
        return (self.a[0] + self.way[0] * t + self.way[1] * out / 100, self.a[1] + self.way[1] * t - self.way[0] * out / 100, up / UP)

    def board(self, x0, x1, low, high, out, thick, chamfer=0.004):
        a, b = self.spot(x0, low, out), self.spot(x1, high, out)
        mid = [(p + q) / 2 for p, q in zip(a, b)]
        self.s.box(mid, (math.hypot(b[0] - a[0], b[1] - a[1]), thick / 100, abs(b[2] - a[2])), chamfer, (0, 0, self.turn))

    def patch(self, ring, out):
        """A flat shape painted on it: (x, up) all round."""
        self.s.add([self.spot(x, up, out) for x, up in ring], [tuple(range(len(ring)))])


def leaves_of(x, y, w, h):
    """The four panels' feet, zigzag from side to side of the footprint."""
    front = y + h - 1.2
    step = (w - 1) / PANELS
    xs = [x + 0.5 + step * i for i in range(PANELS + 1)]
    ys = [front - FOLD * (i % 2) for i in range(PANELS + 1)]
    return [(xs[i], ys[i], xs[i + 1], ys[i + 1]) for i in range(PANELS)]


def frame(s, p, n):
    """Lacquer round a field of gold leaf, a brocade edge between, brass on
    the corners."""
    x0, x1 = p.x0, p.x0 + p.wide
    s.use(P.lacquer())
    p.board(x0, x1, 0.6, HIGH, -1.2, 1.6)
    for a, b, low, high in ((x0, x0 + RIM, 0, HIGH), (x1 - RIM, x1, 0, HIGH), (x0, x1, HIGH - RIM, HIGH), (x0, x1, 0, KICK)):
        p.board(a, b, low, high, 0.2, 2.6, 0.006)
    s.use(P.cloth("#33486f", "#28395c"))
    p.board(x0 + RIM, x1 - RIM, KICK, HIGH - RIM, 0.0, 0.5, 0)
    left, right, low, high = x0 + RIM + 2, x1 - RIM - 2, KICK + 2, HIGH - RIM - 2
    cols, rows = 4, 4
    for i in range(cols):
        for j in range(rows):
            s.use(P.gold((i * 7 + j * 3 + n * 5) % 4))
            p.board(left + (right - left) * i / cols, left + (right - left) * (i + 1) / cols, low + (high - low) * j / rows, low + (high - low) * (j + 1) / rows, 0.3, 0.4, 0)
    s.use(P.brass())
    for a in (x0, x1 - 4.2):
        for up in (0, HIGH - 4.2):
            p.board(a, a + 4.2, up, up + 4.2, 0.9, 2.2, 0.004)


def base(s, x, y, w, h):
    """The straight low board the folds stand on. It fills the footprint, before
    the folds and behind them: all that stops a shot looks solid."""
    back, front = y + BASE + 0.8, y + h - 1.2
    s.use(P.lacquer()).block(x + 0.5, x + w - 0.5, back, front + 0.6, 0, BASE, 0.008)
    s.use(P.brass())
    for a in (x + 0.5, x + w - 5.5):
        s.block(a, a + 5, front - 1, front + 0.9, 0.3, BASE - 0.3, 0.004)


class Canvas:
    """The four panels as one picture: each shape goes to the panel it is on."""

    def __init__(self, s, panels):
        self.s, self.panels, self.layer = s, panels, 0.55

    def paint(self, tone, ring):
        """A shape over the gold, cut at each panel's own gold."""
        self.s.use(tone)
        self.layer += 0.004
        for p in self.panels:
            a, b = p.x0 + RIM + 2, p.x0 + p.wide - RIM - 2
            cut = clipped(clipped(ring, a, 1), b, -1)
            if len(cut) > 2:
                p.patch(cut, self.layer)

    def stroke(self, tone, points, wide):
        """A brush line, `wide` px at its start and its end."""
        for (x0, z0), (x1, z1) in zip(points, points[1:]):
            d = max(1e-6, math.hypot(x1 - x0, z1 - z0))
            nx, nz = -(z1 - z0) / d * wide / 2, (x1 - x0) / d * wide / 2
            self.paint(tone, [(x0 - nx, z0 - nz), (x1 - nx, z1 - nz), (x1 + nx, z1 + nz), (x0 + nx, z0 + nz)])

    def leaf(self, tone, x, z, way, long, wide=0.2):
        c, n = math.cos(way), math.sin(way)
        self.paint(tone, [(x + long * (c * t - n * h * wide), z + long * (n * t + c * h * wide)) for t, h in ((0, 0), (0.3, -0.5), (0.65, -0.42), (1, 0), (0.65, 0.42), (0.3, 0.5))])

    def round(self, tone, x, z, r, squash=1.0, n=14):
        self.paint(tone, [(x + r * math.cos(k * math.tau / n), z + r * squash * math.sin(k * math.tau / n)) for k in range(n)])


def clipped(ring, limit, side):
    """What of a ring of points lies past `limit` across (side 1) or before it (-1)."""
    out = []
    for (x0, z0), (x1, z1) in zip(ring, ring[1:] + ring[:1]):
        a, b = (x0 - limit) * side, (x1 - limit) * side
        if a >= 0:
            out.append((x0, z0))
        if a * b < 0:
            t = a / (a - b)
            out.append((x0 + (x1 - x0) * t, z0 + (z1 - z0) * t))
    return out


def bamboo_and_moon(c, x, w):
    c.round(P.plain("#fbf2d8", worn=0), x + w * 0.655, 29, 7.5, n=28)
    dark, mid, pale = (P.plain(t, worn=0) for t in ("#2f5a3c", "#4b7a48", "#7f9f5a"))
    for share, lean, top, wide, tone in ((0.07, 5, 41, 3.2, mid), (0.165, -4, 41, 4.0, dark), (0.36, 6, 40, 2.8, pale), (0.42, -2, 41, 3.6, mid), (0.565, -4, 41, 3.8, dark), (0.83, 4, 41, 2.8, pale), (0.91, -5, 41, 3.8, dark)):
        foot, z = x + w * share, 6.0
        while z < top - 1:
            up = min(top, z + 8.4)
            go = lambda v: foot + lean * (v / 45) ** 1.4
            c.stroke(tone, [(go(z), z), (go(up - 0.9), up - 0.9)], wide)
            z = up
        for k, (up, side) in enumerate(((15, 1), (23, -1), (31, 1), (38, -1))):
            gx = foot + lean * (up / 45) ** 1.4 + side * 2
            for turn in (-0.15, -0.65, -1.15):
                c.leaf((dark, mid)[(k + len(str(turn))) % 2], gx, up, turn if side > 0 else math.pi - turn, 10.5 - 1.5 * abs(turn + 0.65))


def plum_and_cranes(c, x, w):
    bark = P.plain("#5a3a2c", worn=0)
    c.stroke(bark, [(x + w, 7), (x + w * 0.90, 15), (x + w * 0.80, 18), (x + w * 0.66, 27)], 3.6)
    c.stroke(bark, [(x + w * 0.66, 27), (x + w * 0.56, 30), (x + w * 0.47, 37)], 2.0)
    c.stroke(bark, [(x + w * 0.80, 18), (x + w * 0.76, 30), (x + w * 0.71, 39)], 1.8)
    c.stroke(bark, [(x + w * 0.90, 15), (x + w * 0.89, 27), (x + w * 0.93, 37)], 1.8)
    bloom, heart = (P.plain(t, worn=0) for t in ("#f3dfe0", "#d8697d"))
    for share, z, r in ((0.45, 36, 2.6), (0.55, 31, 3.0), (0.60, 30, 2.5), (0.65, 27, 3.2), (0.69, 37, 2.6), (0.79, 20, 2.9), (0.835, 18, 2.6), (0.895, 29, 3.0), (0.93, 36, 2.6), (0.95, 12, 2.8)):
        for k in range(5):
            a = k * math.tau / 5 + z
            c.round(bloom, x + w * share + r * 0.62 * math.cos(a), z + r * 0.62 * math.sin(a), r * 0.52, n=8)
        c.round(heart, x + w * share, z, r * 0.28, n=8)
    white, ink = P.plain("#fbf7ee", worn=0), P.plain("#33313c", worn=0)
    for share, foot, k, side in ((0.13, 6, 1.0, 1), (0.335, 6, 0.86, -1)):
        bx, bz = x + w * share, foot + 13 * k
        for dx in (-1.6, 1.8):
            c.stroke(ink, [(bx + dx, foot), (bx + dx * 0.6, bz - 3)], 0.9)
        c.paint(white, [(bx + side * k * p, bz + k * q) for p, q in ((-9, 0.5), (-3, -4), (4, -3.2), (7.5, 1), (4, 4.6), (-2, 4.4))])
        c.paint(ink, [(bx + side * k * p, bz + k * q) for p, q in ((-12, -3.6), (-4, -2.2), (-5, 2.6), (-9.5, 1))])
        c.stroke(white, [(bx + side * k * 5.5, bz + 2.6 * k), (bx + side * k * 8.4, bz + 9 * k), (bx + side * k * 6.6, bz + 14.5 * k)], 2.1 * k)
        c.round(white, bx + side * k * 6.9, bz + 15.6 * k, 2.0 * k, n=10)
        c.round(heart, bx + side * k * 6.5, bz + 17 * k, 1.1 * k, n=8)
        c.stroke(ink, [(bx + side * k * 8.2, bz + 15.4 * k), (bx + side * k * 13, bz + 14 * k)], 0.9)


PICTURES = bamboo_and_moon, plum_and_cranes


def screen(name, foot, n):
    x, y, w, h = foot
    s = Built(name, n + 1)
    base(s, x, y, w, h)
    panels = [Panel(s, *ends) for ends in leaves_of(x, y, w, h)]
    for k, p in enumerate(panels):
        frame(s, p, k + n)
    PICTURES[n % 2](Canvas(s, panels), x, w)
    return [s.done()]
