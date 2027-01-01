"""The play rug: a mat of cream wool with a little town sewn on it. Roads, a
roundabout round the star hatch, lawns, a duck pond, small houses and trees,
all flat felt, held by running stitch; a blue binding with stars and hearts
round it, and a fringe toward us."""
import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND

from . import felt as f
from . import palette as P

W, H = 1600, 900
# The rug's edges (px); toward us it ends at the court's own edge.
X0, X1, Y0, Y1 = 44, W - 44, 58, H + 2
EDGE = 24          # how wide the binding is
TOP = 3.0          # how high the wool lies above the boards
SEWN = 1.1         # how thick a patch on it is
MIDDLE = W / 2, H / 2
ROAD = 36
RING = 152         # the roundabout, to the middle of its road
LOOP = 420, 112, 1180, 788, 92
LAWNS = (244, 262, 152, 104, 3), (1356, 638, 152, 104, 9), (1385, 205, 112, 72, 5), (215, 590, 112, 72, 12)
POND = 258, 762, 122, 58
HOUSES = (560, 158, P.CORAL), (1040, 690, P.SKY), (1242, 536, P.BUTTER), (328, 380, P.MINT), (1262, 318, P.PEACH), (588, 560, P.LILAC), (1012, 340, P.BUTTER)
# The wool is quilted: how far its seams lie apart (px across), and how deep.
QUILT, DEEP = 100, 1.3


def quilted(x, y):
    """How near a point lies to a seam: 1 on it, 0 from the middle of a pad on.
    The seams cross in the rug's own middle."""
    u, v = (x - MIDDLE[0]) / QUILT, (y - MIDDLE[1]) / (QUILT * f.SQUASH)
    off = lambda k: np.abs(k - np.round(k))
    return np.clip(1 - np.minimum(off((u + v) / 2), off((u - v) / 2)) / 0.17, 0, 1)


class Cloths:
    """One object for everything sewn of the same kind of thing."""

    def __init__(self, name):
        self.s = kit.Shape(name)

    def patch(self, ring, tone, level=0, thread=P.THREAD, second=None, sew=3.6, **how):
        self.s.use(P.felt(tone, second))
        low = TOP + SEWN * level - 0.2
        f.patch(self.s, ring, low, SEWN + 0.2, **how)
        if thread:
            self.s.use(P.felt(thread, bump=0.1))
            f.stitches(self.s, f.inset(ring, sew), low + SEWN + 0.2, True)

    def band(self, line, wide, tone, level=0, closed=False, thread=P.THREAD, second=None):
        self.s.use(P.felt(tone, second))
        low = TOP + SEWN * level - 0.2
        f.band(self.s, line, wide, low, SEWN + 0.2, closed=closed)
        if thread:
            self.s.use(P.felt(thread, bump=0.1))
            for edge in f.strip(line, wide - 7, closed):
                f.stitches(self.s, edge, low + SEWN + 0.2, closed)

    def dashes(self, line, level, closed=False):
        """The white line down a road: short tapes of felt."""
        self.s.use(P.felt(P.DASH))
        p, far = f.along(line, closed)
        n = round(far[-1] / 27)
        at = lambda d: np.array([np.interp(d, far, p[:, k]) for k in (0, 1)])
        for k in range(n):
            a = (k + 0.25) * far[-1] / n
            f.band(self.s, np.array([at(a + 13.5 * u) for u in (0, 0.33, 0.67, 1)]), 3.4, TOP + SEWN * level - 0.1, 0.8, soft=0.9)

    def done(self):
        return kit.stand(self.s.mesh(), (0, 0, 0), index=GROUND)


def straight(x0, x1, y):
    return np.stack([np.linspace(x0, x1, 9), np.full(9, y)], -1)


def roads(c):
    loop, ring = f.rounded(*LOOP, n=14), f.oval(*MIDDLE, RING, n=96)
    left, right = MIDDLE[0] - RING, MIDDLE[0] + RING
    spurs = [straight(X0 + EDGE + 10, left, MIDDLE[1]), straight(right, X1 - EDGE - 10, MIDDLE[1])]
    for spur in spurs:
        c.band(spur, ROAD, P.ROAD, 0, second=P.ROAD_EDGE, thread=None)
    c.band(loop, ROAD, P.ROAD, 0.25, True, P.THREAD_ROAD, P.ROAD_EDGE)
    c.band(ring, ROAD, P.ROAD, 0.25, True, P.THREAD_ROAD, P.ROAD_EDGE)
    c.dashes(loop, 1.25, True)
    c.dashes(ring, 1.25, True)
    half = ROAD / 2 + 6
    for a, b in ((X0 + EDGE + 14, LOOP[0] - half - 30), (LOOP[0] + half, left - half), (right + half, LOOP[2] - half), (LOOP[2] + half + 30, X1 - EDGE - 14)):
        c.dashes(straight(a, b, MIDDLE[1]), 1.0)
    # A crossing on each spur, just outside the loop.
    c.s.use(P.felt(P.DASH))
    for x in (LOOP[0] - half - 20, LOOP[2] + half + 4):
        for k in range(4):
            wide = ROAD * f.SQUASH / 2 - 3
            f.patch(c.s, np.array([(x + 5.4 * k, MIDDLE[1] - wide), (x + 5.4 * k + 3, MIDDLE[1] - wide), (x + 5.4 * k + 3, MIDDLE[1] + wide), (x + 5.4 * k, MIDDLE[1] + wide)]), TOP + SEWN - 0.1, 0.8, soft=0.8)


def tree(c, x, y, r, level=1):
    """A round crown cut from two greens."""
    c.patch(f.blob(x, y, r, r * 0.84, 0.035, int(x + y), 40), P.LEAF, level, None, soft=1.2)
    c.patch(f.blob(x - r * 0.22, y - r * 0.24, r * 0.52, r * 0.42, 0.05, int(x), 30), P.LEAF_LIT, level + 0.8, None, soft=1.0)


def flower(c, x, y, tone):
    c.patch(f.oval(x, y, 2.6, 2.1, 10), tone, 1, None, soft=1.0)


def house(c, x, y, tone):
    """A little felt house seen from the front: walls, roof, door and window."""
    wall, roof = soft(tone), soft(tone, 0.28)
    box = lambda a, b, d, e: np.array([(x + a, y + b), (x + d, y + b), (x + d, y + e), (x + a, y + e)])
    c.patch(box(-14, -8, 14, 12), wall, 0, None)
    c.patch(np.array([(x - 18, y - 6), (x, y - 21), (x + 18, y - 6)]), roof, 0.9, None)
    c.patch(box(3, -1, 9, 12), P.CREAM, 0.9, None, soft=1.2)
    c.patch(box(-9, -2, -2, 5), P.CREAM, 0.9, None, soft=1.2)


def soft(tone, deeper=0.0):
    """A paint's color as dyed wool has it: washed toward the rug's own."""
    from noise import mix, rgb
    a = mix(rgb(P.PAINT[tone][0]), rgb(P.PAINT[tone][1]), deeper * 1.5)
    return "#" + "".join(f"{round(float(v) * 255):02x}" for v in mix(a, rgb(P.WOOL), 0.48))


def lawns(c):
    r = np.random.default_rng(29)
    for x, y, rx, ry, seed in LAWNS:
        c.patch(f.blob(x, y, rx, ry, 0.045, seed), P.LAWN, 0, second=P.LAWN_LIT)
        for k in range(6):
            a, d = k * 1.05 + float(r.uniform(-0.3, 0.3)), float(r.uniform(0.34, 0.66))
            tree(c, x + rx * d * np.cos(a), y + ry * d * np.sin(a), float(r.uniform(9, 14)))
        for k in range(9):
            a, d = float(r.uniform(0, 6.28)), float(r.uniform(0.2, 0.8))
            flower(c, x + rx * d * np.cos(a), y + ry * d * np.sin(a), (P.CREAM, soft(P.PEACH), soft(P.BUTTER))[k % 3])
    # The roundabout's green, and a tree to each side of its road.
    c.patch(f.oval(*MIDDLE, RING - ROAD / 2 - 3, n=72), P.LAWN, 0, second=P.LAWN_LIT)
    for k in range(10):
        a = (k + 0.5) * np.pi / 5
        tree(c, MIDDLE[0] + 212 * np.cos(a), MIDDLE[1] + 212 * f.SQUASH * np.sin(a), 8 + 2 * (k % 3), 0)


def pond(c):
    x, y, rx, ry = POND
    c.patch(f.blob(x, y, rx + 11, ry + 8, 0.02, 4), P.SHORE, 0, None)
    c.patch(f.blob(x, y, rx, ry, 0.02, 4), P.POND, 0.8, second=P.POND_LIT)
    c.patch(f.blob(x - 16, y - 8, rx * 0.6, ry * 0.5, 0.05, 8), P.POND_LIT, 1.5, None)
    c.s.use(P.felt(P.THREAD, bump=0.1))
    for dx, dy, r in ((-52, -6, 17), (28, 20, 22), (64, -14, 14)):
        arc = f.oval(x + dx, y + dy, r, r * 0.42, 48)[26:47]
        f.stitches(c.s, arc, TOP + SEWN * 2.5, long=6, gap=3)
    for dx, dy in ((-84, 20), (-66, 31), (80, 24), (8, -36)):
        pad = f.oval(x + dx, y + dy, 9.5, None, 24)[2:-1]
        c.patch(np.concatenate([pad, [(x + dx + 1, y + dy)]]), P.LEAF, 1.6, None, soft=1.4)
    duck = soft(P.BUTTER)
    c.patch(f.oval(x + 41, y - 2, 9, 5.6, 24), duck, 2.3, None)
    c.patch(f.oval(x + 48, y - 9, 4.6, 4.2, 20), duck, 2.9, None, soft=1.6)
    c.patch(np.array([(x + 51, y - 10.5), (x + 57, y - 8.5), (x + 51, y - 7)]), soft(P.PEACH), 3.2, None, soft=0.8)


def binding(c):
    """The blue band round the rug, a cream cord inside it, and its marks."""
    half = EDGE / 2
    rect = lambda d, y1=Y1 + 40: np.array([(X0 + d, y1), (X0 + d, Y0 + d), (X1 - d, Y0 + d), (X1 - d, y1)], float)
    tone = P.felt(P.BINDING, P.BINDING_LIT)
    sides = [np.array(q, float) for q in (
        ((X0, Y0), (X1, Y0), (X1 - EDGE, Y0 + EDGE), (X0 + EDGE, Y0 + EDGE)),
        ((X0, Y1), (X1, Y1), (X1 - EDGE, Y1 - EDGE), (X0 + EDGE, Y1 - EDGE)),
        ((X0, Y0), (X0 + EDGE, Y0 + EDGE), (X0 + EDGE, Y1 - EDGE), (X0, Y1)),
        ((X1, Y0), (X1 - EDGE, Y0 + EDGE), (X1 - EDGE, Y1 - EDGE), (X1, Y1)))]
    for ring in sides:
        c.s.use(tone)
        f.patch(c.s, ring, 0.2, TOP + 2.4, soft=4.0)
    c.s.use(P.felt(P.THREAD, bump=0.1))
    for d in (5.5, EDGE - 5):
        f.stitches(c.s, np.array([(X0 + d, Y0 + d), (X1 - d, Y0 + d), (X1 - d, Y1 - d), (X0 + d, Y1 - d)]), TOP + 2.6, True)
    c.s.use(P.felt(P.CREAM, bump=0.2))
    d = EDGE + 2.5
    f.band(c.s, f.rounded(X0 + d, Y0 + d, X1 - d, Y1 - d, 3, 3), 4.4, TOP - 0.2, 2.6, soft=2.0, closed=True)
    # Stars and hearts, evenly, the middle one on the rug's own middle.
    mark = lambda k, x, y: c.patch(f.put(("star", "heart")[k % 2], x, y, 6.2, 0.9), P.CREAM, 2.4 / SEWN, None, soft=0)
    for k in range(-15, 16):
        for y in (Y0 + half, Y1 - half):
            mark(k, MIDDLE[0] + 46 * k, y)
    for k in range(-8, 9):
        for x in (X0 + half, X1 - half):
            mark(k, x, (Y0 + Y1) / 2 + 46 * k)


def fringe():
    """Wool ends, knotted along the rug's near edge and lying on the boards."""
    from game_view import place
    r, s = np.random.default_rng(77), kit.Shape("fringe")
    s.use(P.felt(P.CREAM, P.WOOL, bump=0.2))
    for x in np.arange(X0 + 5, X1 - 2, 7.2):
        for k in range(2):
            sway, far = float(r.uniform(-4, 4)), float(r.uniform(15, 20))
            a = float(x) + 1.8 * (2 * k - 1)
            s.tube([tuple(map(float, place(*p))) for p in ((a, Y1 - 2, 4), (a, Y1 + 3, 3.2), (a + sway * 0.4, Y1 + far * 0.5, 1.4), (a + sway, Y1 + far, 1.0))], [0.014, 0.017, 0.015, 0.010], 6)
        s.ball(tuple(map(float, place(float(x), Y1 + 2, 3))), 0.03, (1, 0.9, 0.7), 2, 0.1)
    return kit.stand(s.mesh(), (0, 0, 0), index=GROUND)


def spread(court):
    """Everything on the wool, each kind its own object."""
    for name, make in (("roads", roads), ("lawns", lawns), ("pond", pond), ("binding", binding)):
        c = Cloths(name)
        make(c)
        c.done()
    c = Cloths("houses")
    for x, y, tone in HOUSES:
        house(c, x, y, tone)
    c.done()
    fringe()
