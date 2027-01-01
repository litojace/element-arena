"""The court's cover: the mixing bowl in its middle, a layer cake and a ring
cake, two cupcakes. Each stands on a board or a plate that fills its solid
footprint, and its top ends short of the footprint's back edge, so it hides
nobody behind it (cut.py checks both)."""
import math
import random

import courtkit  # noqa: F401
from kit import TAU

from game_view import GROUND_Y

from . import icing
from . import palette as P
from .built import Built, drawn_in, raised, rounded




def board(s, x, y, w, h, deep, high, corner, material, lip=None):
    """A flat board along the front of a footprint. Returns its outline."""
    ring = rounded(x + 0.5, x + w - 0.5, y + h - deep, y + h - 0.5, corner)
    s.use(material).loft([raised(drawn_in(ring, 1.2), 0), raised(ring, 0.8), raised(ring, high - 0.9), raised(drawn_in(ring, 1.0), high), raised(drawn_in(ring, 2.2), high)])
    if lip:
        inner = drawn_in(ring, 4)
        s.use(lip).loft([raised(inner, high), raised(drawn_in(inner, 0.6), high + 0.3), raised(drawn_in(inner, 2), high + 0.3)])
    return ring


def bowl(name, foot, seed):
    """Mint china with a cream lip and rose dots, full of batter, a whisk
    resting in it, on a square oak board."""
    x, y, w, h = (foot[k] for k in "xywh")
    s, high, rim = Built(name, seed), 5, 45
    board(s, x, y, w, h, w * GROUND_Y, high, 12, P.birch())
    cx, cy, r = x + w / 2, y + h - w * GROUND_Y / 2, w / 2 - 1.5
    mint = P.glaze("#7fd0b8", "#74c6ae")
    curve = lambda u: r * (0.50 + 0.485 * math.sin(u * TAU / 4) ** 0.80)
    wall = lambda u: high + 4 + (rim - high - 4) * u
    s.use(mint).round(cx, cy, [(r * 0.53, high - 0.5), (r * 0.54, high + 2.4), (r * 0.48, high + 3.8)] + [(curve(u / 14), wall(u / 14)) for u in range(15)], 72, close=False)
    s.use(P.glaze("#f7ecdc")).round(cx, cy, [(curve(0.86), wall(0.86)), (curve(0.90) + 1, wall(0.90)), (r - 0.2, rim), (r - 1.2, rim + 1.6), (r - 3, rim + 1.8), (r - 4.2, rim + 0.4), (r - 6, rim - 6), (r - 12, rim - 16)], 72, close=False)
    s.use(P.glaze("#f08aa8"))
    for k in range(36):
        t = TAU * k / 36
        u = 0.72
        s.orb(cx + (curve(u) + 0.1) * math.cos(t), cy + (curve(u) + 0.1) * math.sin(t) * GROUND_Y, wall(u), 1.9, (1, 1, 1), 2)
    batter(s, cx, cy, r - 5.5, rim - 5)
    whisk(s, cx, cy, rim)
    return s.done()


def batter(s, cx, cy, r, up):
    """Thick batter, folded round by the whisk."""
    n, rings = 96, []
    for j in range(30):
        out = r * (1 - j / 29.5)
        ring = []
        for i in range(n):
            t = TAU * i / n
            fold = math.sin(3.0 * TAU * (out / r) ** 0.9 - t) * (out / r) * (1 - out / r) * 4
            ring.append((cx + out * math.cos(t), cy + out * math.sin(t) * GROUND_Y, up + 1.5 * fold + 2.2 * (1 - out / r)))
        rings.append(ring)
    s.use(P.cream("#f2cf86", "#eec476")).loft(rings)


def whisk(s, cx, cy, rim):
    """Its wires in the batter, its handle on the bowl's edge."""
    a, b = (cx - 31, cy + 7, rim - 5.0), (cx + 10, cy - 1, rim + 1.0)
    along = [q - p for p, q in zip(a, b)]
    size = math.hypot(along[0], along[1] / GROUND_Y)
    side = (-along[1] / GROUND_Y / size, along[0] / size * GROUND_Y)
    s.use(P.steel())
    for k in range(6):
        t = math.pi * k / 6
        wire = []
        for i in range(25):
            v = TAU * i / 24
            reach = 0.5 - 0.5 * math.cos(v)      # 0 at the handle, 1 at the far end
            wide = 11.5 * math.sin(v) * (0.55 + 0.45 * reach)
            spot = [q + (p - q) * reach for p, q in zip(a, b)]
            wire.append((spot[0] + side[0] * wide * math.cos(t), spot[1] + side[1] * wide * math.cos(t), spot[2] + wide * math.sin(t) * 0.76))
        s.rod(wire, 0.62, 6)
    end = [q + 0.50 * d for q, d in zip(b, along)]
    far = [q + 1.06 * d for q, d in zip(b, along)]
    s.rod([b, end], [2.2, 2.0], 12)
    s.use(P.glaze("#f08aa8", "#e67c9c")).rod([end, [p + 0.05 * (q - p) for p, q in zip(end, far)], far], [2.4, 3.2, 3.0], 14)
    s.orb(*far, 3.0, (1, 1, 1), 2)


# A layer cake from the bottom up: what each layer is and how high it ends.
LAYERS = (("sponge", 11.0), ("cream", 14.0), ("jam", 16.0), ("sponge", 25.0), ("cream", 28.5), ("sponge", 38.5))


def layer_cake(name, foot, seed):
    """Sponge, cream and jam under a blueberry glaze, on a gold board."""
    x, y, w, h = (foot[k] for k in "xywh")
    s, r = Built(name, seed), random.Random(seed)
    front, deep, low = y + h - 5, 42, 2.6
    board(s, x, y, w, h, deep + 9, low, 5, P.cake_board())
    ring = rounded(x + 6, x + w - 6, front - deep, front, 5, side=60)
    made = {"sponge": P.sponge(), "cream": P.cream(), "jam": P.fruit(P.JAM, "#b23c50")}
    up = low
    for what, top in LAYERS:
        out = {"sponge": 0.0, "cream": -0.9, "jam": -0.5}[what]
        edge = drawn_in(ring, out)
        s.use(made[what]).loft([raised(drawn_in(edge, 1), up), raised(edge, up + 0.7), raised(edge, top - 0.7), raised(drawn_in(edge, 1), top)])
        up = top
    s.use(P.glaze("#a58be6", "#9a7fdd"))
    icing.runs(s, ring, up, 1.3, seed)
    top = up + 1.5
    s.use(P.cream())
    inner = drawn_in(ring, 6)
    x0, x1 = min(p[0] for p in inner), max(p[0] for p in inner)
    y0, y1 = min(p[1] for p in inner), max(p[1] for p in inner)
    for k in range(9):
        a = x0 + (x1 - x0) * k / 8
        for b in (y0, y1):
            icing.rosette(s, a, b, top - 0.5, 5.0, 4.6)
    for k in (1, 2):
        for a in (x0, x1):
            icing.rosette(s, a, y0 + (y1 - y0) * k / 3, top - 0.5, 5.0, 4.6)
    middle = (y0 + y1) / 2
    for k in range(3):
        a = x + w * (0.27 + 0.23 * k)
        icing.leaf(s, a - 5, middle - 3, top + 1, 8, 3.7)
        icing.leaf(s, a + 5, middle - 2, top + 1, 7, 5.7)
        icing.strawberry(s, a - 3, middle - 1, top, 6.0, k)
        icing.blueberry(s, a + 6, middle + 2.0, top, 3.6)
        icing.blueberry(s, a + 1.5, middle + 5.0, top, 3.2 + 0.4 * r.random())
    return s.done()


def ring_cake(name, foot, seed):
    """A fluted ring cake under rose glaze, its middle full of berries."""
    x, y, w, h = (foot[k] for k in "xywh")
    s, r = Built(name, seed), random.Random(seed)
    low, big = 2.6, w / 2 - 3.5
    board(s, x, y, w, h, (w - 2) * GROUND_Y + 2, low, 8, P.cake_board())
    cx, cy = x + w / 2, y + h - 3.5 - big * GROUND_Y
    flutes, n, tall = 14, 14 * 10, 23
    half, mid = big * 0.34, big * 0.64

    def skin(u, puff=0.0):
        """A ring round the cake's body: u = 0 at its outer foot, 1 at the inner one."""
        t = math.pi * u
        out, up = math.cos(t), math.sin(t) ** 0.62
        row = []
        for i in range(n):
            a = TAU * i / n
            bulge = abs(math.cos(flutes / 2 * (a + 0.35 * up))) ** 0.7
            k = mid + half * (1.06 if out > 0 else 0.86) * out * (1 - 0.10 * (1 - bulge) * (out > 0)) + puff * out
            row.append((cx + k * math.cos(a), cy + k * math.sin(a) * GROUND_Y, low + tall * up * (1 - 0.07 * (1 - bulge)) + puff * up))
        return row

    s.use(P.sponge()).loft([skin(u / 18) for u in range(19)])
    # The glaze lies over the crown and runs down between the flutes.
    drips = [0.0] * n
    for k in range(17):
        at_, wide, long_ = (k + r.uniform(-0.25, 0.25)) * n / 17, r.uniform(2.6, 4.0), r.uniform(0.3, 1.0)
        for i in range(n):
            d = min(abs(i - at_), n - abs(i - at_)) / wide
            drips[i] = max(drips[i], long_ * math.sqrt(1 - d * d) if d < 1 else 0)
    edge = [0.24 - 0.17 * d for d in drips]
    table = {}

    def glaze_at(i, u, puff):
        key = round(u, 3), puff
        if key not in table:
            table[key] = skin(key[0], puff)
        return table[key][i]

    rows = [[glaze_at(i, edge[i] + (0.80 - edge[i]) * v, puff) for i in range(n)] for v, puff in ((0, 0), (0.0, 1.0), (0.05, 1.9), (0.14, 1.5), (0.3, 1.3), (0.45, 1.3), (0.6, 1.3), (0.75, 1.3), (0.9, 1.2), (1, 0))]
    s.use(P.glaze("#f28fae", "#ea7f9f")).loft(rows)
    for k in range(46):
        a, q = r.uniform(0, TAU), mid + r.uniform(-0.7, 0.75) * half
        up = low + tall * (1 - ((q - mid) / (half * 1.05)) ** 2) ** 0.31 + 1.0
        icing.sprinkle(s, cx + q * math.cos(a), cy + q * math.sin(a) * GROUND_Y, up, 0.95, r.uniform(0, TAU), P.SPRINKLES[k % 6])
    s.use(P.cream()).round(cx, cy, [(mid - half * 0.7, low + 8), (mid - half * 0.8, low + 15), (0.1, low + 17)], 24)
    for k in range(5):
        a = TAU * k / 5 + 0.5
        make = icing.strawberry if k % 2 == 0 else icing.blueberry
        make(s, cx + 7.6 * math.cos(a), cy + 7.6 * math.sin(a) * GROUND_Y, low + 15.5, 5.6 if k % 2 == 0 else 4.2)
    icing.strawberry(s, cx, cy, low + 18, 5.6)
    return s.done()


def case(s, cx, cy, low, high, r0, r1, tone, second):
    """A pleated paper case."""
    pleats = 30
    n = pleats * 4
    rows = []
    for u in (0, 0.5, 1.0):
        wide = r0 + (r1 - r0) * u
        rows.append([(cx + k * math.cos(t), cy + k * math.sin(t) * GROUND_Y, low + (high - low) * u) for t, k in ((TAU * i / n, wide * (1 + 0.055 * abs(1 - (i / 2) % 2) * 1.0)) for i in range(n))])
    s.use(P.hue(tone, second=second, rough=0.8, mottle=0.04, grain=30, bump=0.05, worn=0.35, vary=0)).loft(rows, smooth=False)


def cupcake(name, foot, seed, rim, paper, frosting, on_top):
    """In its pleated case on a little china plate; `rim`: the plate's edge."""
    x, y, w, h = (foot[k] for k in "xywh")
    s, r = Built(name, seed), random.Random(seed)
    low = 3.0
    board(s, x, y, w, h, w * GROUND_Y, low, 24, P.glaze(rim), P.glaze("#f6f0e8"))
    cx, cy = x + w / 2, y + h - w * GROUND_Y / 2 + 1
    case(s, cx, cy, low + 0.4, low + 21, 23.5, 33, *paper)
    s.use(P.sponge()).round(cx, cy, [(31, low + 19), (33.5, low + 21.5), (31, low + 24)], 40)
    s.use(P.cream(*frosting))
    icing.swirl(s, cx, cy, low + 20, 38.5, 28)
    for k in range(34):
        a, out, up = icing.on_swirl(0.04 + 0.80 * r.random(), 38.5, 28)
        icing.sprinkle(s, cx + out * math.cos(a), cy + out * math.sin(a) * GROUND_Y, low + 20 + up, 1.0, a + r.uniform(1.0, 2.1), P.SPRINKLES[k % 6])
    on_top(s, cx, cy, low + 45)
    return s.done()


def with_cherry(s, cx, cy, up):
    icing.cherry(s, cx, cy, up - 1.5, 5.4)


def with_berries(s, cx, cy, up):
    icing.leaf(s, cx + 2, cy, up + 1, 9, 5.9)
    icing.blueberry(s, cx - 4, cy + 1, up, 4.6)
    icing.blueberry(s, cx + 4, cy + 2, up - 0.5, 4.2)


ROSE_PAPER, MINT_PAPER = ("#ee86a8", "#e0708f"), ("#74ceb4", "#5fbca0")
VANILLA, ROSE_CREAM = ("#f7e9d2", "#f2dfc0"), ("#f6b3c9", "#f0a3bd")


def cover(layout):
    """The pieces in the game's order: the bowl, the cakes, the cupcakes."""
    bowl_, cake, ring, left, right = layout["cover"]
    return [
        bowl("cover-0", bowl_, 3),
        layer_cake("cover-1", cake, 4),
        ring_cake("cover-2", ring, 5),
        cupcake("cover-3", left, 6, "#9fdcc9", ROSE_PAPER, VANILLA, with_berries),
        cupcake("cover-4", right, 7, "#f7b9cb", MINT_PAPER, ROSE_CREAM, with_cherry),
    ]
