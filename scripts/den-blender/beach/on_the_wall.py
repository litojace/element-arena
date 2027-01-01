"""What hangs on the bamboo: a garland of shells and a net with glass floats
on the left, a framed doodle and the ukulele in the middle, a paddle and a
diving mask on the right; and what the breeze moves, each a picture alone: the
shell chime's strings and the life ring."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from cords import cord, cord_at
from curves import through
from kinds import THING
from kit import TAU, hue
from outlines import disc, frame, soft_rect, star, turned
from pictures import places
from room import MIDDLE, on_wall, pin
from shallows.props import shell

from . import palette as P

_PLACES = places("beach")
CHIMES, CHIME_ROW = _PLACES["chimes"], 132.0
FACING = math.pi / 2                     # turns the kit's fan shell to us
PINKS, CREAMS, GOLDS = P.shell("#e98aa6", "#f4b3c4"), P.shell("#e6cda4", "#f3e2c2"), P.shell("#eab84e", "#f4d07e")


def peg(s, u, row, out=9.0):
    pin(s, u, row).use(P.driftwood())
    s.tube([(0, 0, 0), (0, -out, 0.5)], [2.6, 3.0], 12)
    s.ball((0, -out - 1.5, 0.8), 5.2, (1, 0.75, 1), 3)


def hung_shell(s, u, row, r, colours, out=6.0):
    """A fan shell by its hinge, its face to us."""
    pin(s, u, row, out, math.pi)
    shell(s, (0, 0, 0), r, 1, FACING, colours, 7)


def garland():
    line = _PLACES["garland"]
    cord(line, "#d9bd86", out=5)
    s = on_wall("garland-shells", 0, 0, 2)
    for i in range(6):
        u = line["x0"] + (line["x1"] - line["x0"]) * (i + 0.5) / 6
        hung_shell(s, u, cord_at(line, u) - 1, 19, (PINKS, CREAMS, GOLDS)[i % 3], 7)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


# ---- the net
NET = (-66.0, 104.0, 124.0, 296.0)
PINS = (-66.0, 19.0, 104.0)


def _net_at(p, q):
    """Across the net 0 to 1 and down it: it sags from its three pins."""
    x0, x1, r0, r1 = NET
    swag = 15 * abs(math.sin(2 * math.pi * p)) * (1 - 0.55 * q)
    gather = (0.5 - p) * 26 * q ** 1.4
    foot = 14 * math.sin(math.pi * p) * q ** 2 - 20 * p * q ** 2
    return x0 + (x1 - x0) * p + gather + 2 * math.sin(9 * q + 5 * p), r0 + (r1 - r0) * q + swag + foot


def net():
    s = on_wall("net", 0, 0, 3)
    s.use(P.rope())
    nx, ny = 11, 12
    at = lambda p, q, out: (lambda u, row: (u, -out, -row))(*_net_at(p, q))
    for way in (-1, 1):  # knotted on the slant
        for k in range(-ny, nx + ny):
            line = []
            for j in range(ny * 3 + 1):
                p = (k + way * j / 3) / nx
                if 0 <= p <= 1:
                    line.append(at(p, j / (ny * 3), 5 + way * 0.7 + 3 * math.sin(p * 9) * (j / ny / 3)))
            if len(line) > 1:
                s.tube(line, 0.95, 6)
    s.tube([at(p, 0, 6) for p in np.linspace(0, 1, 60)], 2.0, 8)
    s.tube([at(p, 1, 6) for p in np.linspace(0, 1, 40)], 1.6, 8)
    for p in (0, 1):
        s.tube([at(p, q, 6) for q in np.linspace(0, 1, 30)], 1.6, 8)
    for k in range(17):  # loose ends
        u, y, z = at((k + 0.5) / 17, 1, 6)
        s.tube([(u, y, z), (u + s.rnd.uniform(-2, 2), y, z - s.rnd.uniform(7, 15))], [1.0, 0.7], 6)
    s.use(P.brass())
    for u in PINS:
        s.tube([(u, 0, -NET[2]), (u, -9, -NET[2])], 1.6, 8)
        s.ball((u, -10, -NET[2]), 4.6, (1, 0.7, 1), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    _floats()
    _starfish()


def _floats():
    """Glass balls caught in it, each in a cradle of rope."""
    s = on_wall("floats", 0, 0, 4)
    for u, row, r, colour in ((-22, 190, 17, "#79c2de"), (52, 176, 18.5, "#f1c457"), (14, 250, 19, "#63bd96")):
        s.move()
        pin(s, u, row, 5 + r)
        s.use(P.glass(colour)).ball((0, 0, 0), r, n=4)
        s.use(P.rope())
        for k in range(3):
            a = k * math.pi / 3 + 0.3
            s.tube([(r * 1.03 * math.cos(t) * math.cos(a), -r * 1.03 * math.sin(t), r * 1.03 * math.cos(t) * math.sin(a)) for t in np.linspace(0, math.pi, 21)], 1.2, 7)
        s.tube([(r * 0.62 * math.cos(t), -r * 0.80, r * 0.62 * math.sin(t)) for t in np.linspace(0, TAU, 33)], 1.1, 7)
        s.tube([(0, 0, r), (0, 4, r + 6)], 1.5, 7)
        s.use(P.plain("#ffffff", worn=0, glow=0.3)).ball((-r * 0.42, -r * 0.80, r * 0.48), r * 0.13, (1.3, 0.4, 1), 2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def starfish(s, r, colour, deep):
    """Five thick arms, flat side back, little pale knobs down each."""
    rows, n = [], 80
    reach = lambda a: r * (0.40 + 0.60 * (0.5 + 0.5 * math.cos(5 * a)) ** 1.6)
    for t in np.linspace(1, 0.02, 9):
        rows.append([(t * reach(a) * math.sin(a), -r * 0.30 * (1 - t ** 2.2) ** 0.7 * (0.55 + 0.45 * reach(a) / r), t * reach(a) * math.cos(a)) for a in np.linspace(0, TAU, n + 1)])
    s.use(P.plain(colour, second=deep, worn=0.2)).sheet(rows, both=True)
    s.use(P.plain("#fbd9b0", worn=0))
    for k in range(5):
        a = k * TAU / 5
        for t in (0.0, 0.22, 0.42, 0.60, 0.76):
            if t or not k:
                s.ball((t * r * math.sin(a), -r * 0.30 * (1 - t ** 1.6) - r * 0.02, t * r * math.cos(a)), r * (0.055 - 0.025 * t), (1, 0.6, 1), 2)


def _starfish():
    s = on_wall("wall-starfish", 72, 246, 5, out=9)
    pin(s, 72, 246, 9, 0.35)
    starfish(s, 23, "#ee7d4f", "#db6740")
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


# ---- the middle
DOODLE = (float(MIDDLE), 178.0)  # the room's centerpiece: on its axis, clear over a lone fighter


def doodle():
    """A child's sun over a wave, in a driftwood frame, a hibiscus in its
    corner."""
    s = on_wall("doodle", *DOODLE, 6, out=1)
    pin(s, *DOODLE, 1)
    w, h = 104.0, 88.0
    frame(s, w, h, 11, 7, P.frame_wood())
    s.use(P.plain(P.PAPER, worn=0)).box((0, -1.5, 0), (w - 20, 2, h - 20), 0.2)
    top = -2.6
    s.use(P.plain("#f6c445", worn=0)).slab(disc(12, 17, 12), top - 0.6, top)
    for k in range(9):
        a = k * TAU / 9 + 0.2
        s.tube([(17 + 15.5 * math.cos(a), top, 12 + 15.5 * math.sin(a)), (17 + 20 * math.cos(a), top, 12 + 20 * math.sin(a))], 1.1, 6)
    ink = P.plain("#4b3324", worn=0)
    s.use(ink)
    s.tube([(17 + 5.5 * math.cos(a), top - 0.9, 12.5 + 5.5 * math.sin(a)) for a in np.linspace(math.pi * 1.15, math.pi * 1.85, 9)], 0.8, 6)
    for x in (13.2, 20.8):
        s.ball((x, top - 0.8, 15), 1.25, (1, 0.5, 1), 2)
    sea = through([(-42, -14), (-30, -4), (-17, 5), (-5, 5), (2, -4), (-6, -6), (-9, -12), (4, -17), (18, -10), (30, -13), (42, -9)], 6)
    s.use(P.plain("#3c9dc0", worn=0)).slab([(-42, -34), (42, -34)] + [tuple(p) for p in sea[::-1]], top - 0.5, top)
    s.use(P.plain("#ffffff", worn=0)).tube([(x, top - 0.8, z) for x, z in sea], 1.3, 6)
    s.tube([(x, top - 0.8, z) for x, z in through([(-34, -24), (-24, -20), (-14, -25), (-3, -22), (8, -26), (20, -22), (33, -25)], 5)], 0.9, 6)
    s.use(ink)
    for x, z in ((-28, 20), (-14, 26)):
        s.tube([(x - 6, top, z + 1), (x - 3, top, z + 4), (x, top, z), (x + 3, top, z + 4), (x + 6, top, z + 1)], 0.8, 6)
    s.use(P.rope()).tube([(-38, -1, h / 2 - 2), (0, -3, h / 2 + 19), (38, -1, h / 2 - 2)], 1.1, 6)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    f = on_wall("hibiscus", DOODLE[0] + 46, DOODLE[1] - 38, 7, out=10)
    for k in range(5):
        a = k * TAU / 5 + 0.3
        rows = []
        for t in np.linspace(0, 1, 9):
            half = 9.5 * math.sin(math.pi * min(1, 0.10 + 0.80 * t)) ** 0.8
            mid = (19 * t * math.cos(a), -7 * math.sin(math.pi * t * 0.7) - 1.5, 19 * t * math.sin(a))
            rows.append([(mid[0] - half * v * math.sin(a), mid[1] + 1.8 * v * v + 0.9 * math.sin(v * 9 + k), mid[2] + half * v * math.cos(a)) for v in np.linspace(-1, 1, 9)])
        f.use(P.plain("#f07f9f", second="#e5638a", worn=0)).sheet(rows, both=True)
    f.use(P.plain("#c9375f", worn=0)).ball((0, -2.5, 0), 3.6, (1, 0.8, 1), 2)
    f.use(P.plain("#fbd35c", worn=0)).tube([(0, -4, 0), (3, -11, 2.5), (6.5, -14, 6)], [1.3, 1.1, 1.0], 8)
    for d in ((0, 0, 1.6), (1.6, -0.8, 0), (-0.8, -1.2, 0.6)):
        f.ball((6.5 + d[0], -14 + d[1], 6 + d[2]), 1.25, n=2)
    kit.stand(f.mesh(), (0, 0, 0), index=THING)
    s = on_wall("doodle-peg", 0, 0)
    peg(s, DOODLE[0], DOODLE[1] - 62, 5)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def chime_bar():
    """The driftwood the chime's strings hang from; still, on its own cord."""
    s = on_wall("chime-bar", 0, 0, 8)
    x0, x1 = CHIMES[0] - 14, CHIMES[-1] + 14
    mid = (x0 + x1) / 2
    s.use(P.driftwood()).tube([(x0, -10, -CHIME_ROW + 1), (x0 + 16, -10, -CHIME_ROW + 2.5), (mid, -10, -CHIME_ROW - 0.5), (x1 - 14, -10, -CHIME_ROW + 1), (x1, -10, -CHIME_ROW + 4)], [3.4, 5.0, 4.6, 5.0, 3.0], 12)
    s.use(P.rope()).tube([(x0 + 12, -10, -CHIME_ROW + 6), (mid, -8, -CHIME_ROW + 23), (x1 - 12, -10, -CHIME_ROW + 6)], 1.1, 6)
    for u in CHIMES:
        s.tube([(u + 0.6 * math.sin(a * 2), -10 + 5.6 * math.cos(a), -CHIME_ROW + 1 + 5.6 * math.sin(a)) for a in np.linspace(0, TAU, 17)], 0.9, 6)
    peg(s, mid, CHIME_ROW - 24, 8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def chime(i):
    """One string: beads, sea glass, and a shell at its end."""
    long = (52, 80, 96, 76, 56)[i]
    s = on_wall(f"chime{i}", CHIMES[i], CHIME_ROW, 9 + i, out=10)
    s.use(P.rope()).tube([(0, 0, -4), (0, 0, -long)], 0.75, 6)
    beads = ("#ef8dac", "#66c79a", "#f3c94f", "#fbf4e4", "#8fd0ec")
    for k, z in enumerate((0.26, 0.40, 0.72)):
        s.use(P.plain(beads[(i + k) % 5], worn=0, rough=0.3)).ball((0, 0, -long * z), (3.4, 2.5, 3.0)[k], n=3)
    s.use(P.glass(("#66c79a", "#8fd0ec", "#a6dfc0", "#6fb9dc", "#f3cc63")[i])).ball((0, 0, -long * 0.56), 5.4, (0.85, 0.5, 1.25), 2, 0.2)
    hung_shell(s, CHIMES[i], CHIME_ROW + long - 2, (17, 19, 21, 19, 17)[i], (CREAMS, PINKS, GOLDS, PINKS, CREAMS)[i], 10)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


UKE, UKE_PEG = (1118.0, 196.0), 152.0


def ukulele():
    """Hung by a strap round its neck, under the head, from a peg over it."""
    s = on_wall("uke-peg", 0, 0)
    peg(s, UKE[0], UKE_PEG, 13)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = on_wall("ukulele", *UKE, 14, out=3)
    pin(s, *UKE, 3, 0.035)
    # its body: a small upper bout, a waist, a broad lower one
    side = through([(0, -73), (11, -74), (19, -81), (20, -92), (16, -105), (18, -118), (25, -131), (25, -144), (16, -155), (0, -158)], 6)
    outline = [tuple(p) for p in side] + [(-x, z) for x, z in side[-2:0:-1]]
    s.use(hue("#8a5a34", second="#744826", worn=0.1, vary=0, rough=0.4)).slab(outline[::-1], -15, 0)
    s.use(hue("#d69a56", second="#c28644", wood="y", rough=0.3, worn=0, vary=0, mottle=0.06, bump=0.05))
    s.slab([(x * 0.985, z * 0.985 - 1.7) for x, z in outline][::-1], -16.4, -14.6)
    s.use(P.plain("#fbf0d6", worn=0)).tube([(x * 0.985, -16.0, z * 0.985 - 1.7) for x, z in outline + outline[:1]], 0.9, 6)
    s.use(P.plain("#3b2318", worn=0)).slab(disc(9.5, 0, -110), -16.9, -16)
    v, f = turned([(12, -16.2), (11.4, -17.2), (9.6, -17.0)], 40)
    s.use(P.plain("#fbf0d6", worn=0)).add([(x, y, z - 110) for x, y, z in v], f, True)
    s.use(P.frame_wood()).box((0, -17, -139), (24, 3, 5), 1)
    s.use(hue("#6b4326", worn=0.1, vary=0, rough=0.5)).box((0, -17.5, -52), (9.4, 5, 94), 1)
    s.use(hue("#8a5a34", worn=0.1, vary=0, rough=0.4)).slab(soft_rect(17, 24, 0, 1, 4), -17, -11)
    s.use(P.plain("#e9d9b6", worn=0))
    for k in range(9):
        s.box((0, -20.2, -16 - 8.6 * k), (9.4, 0.7, 0.9), 0.1)
    for x in (-3.3, -1.1, 1.1, 3.3):
        s.tube([(x, -20.8, -9), (x * 1.25, -20.4, -139)], 0.35, 5)
    s.use(P.plain("#fdf6e6", worn=0))
    for x in (-1, 1):
        for z in (-3, 6):
            s.tube([(x * 7, -14, z), (x * 13, -14, z)], 1.0, 6).ball((x * 14, -14, z), 2.4, (1, 0.7, 1.1), 2)
    s.use(P.plain(P.GOLD, worn=0)).slab([(x - 15, z - 143) for x, z in star(9)], -17.3, -16)
    up = UKE[1] - UKE_PEG
    s.use(P.cloth(P.HOT))
    for side in (-1, 1):
        s.tube(through([(0, -9, up + 3.4), (side * 4, -10, up + 1.5), (side * 11, -14, 15), (side * 11.5, -16, 2), (side * 8, -19, -13), (0, -21.6, -15.5)], 8), 1.5, 8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


# ---- the life ring
RING, RING_R = (1246.0, 224.0), (50.0, 17.0)
RING_PEG, RING_OUT = 142.0, 17.0


def ring_peg():
    """Right behind the rope that hangs on it: as far out as the ring is, so
    that both show in one place."""
    s = on_wall("ring-peg", RING[0], RING_PEG, out=RING_OUT).use(P.driftwood())
    s.tube([(0, RING_OUT, 0), (0, -7, 0.5)], [2.6, 3.0], 12)
    s.ball((0, -8.5, 0.8), 5.2, (1, 0.75, 1), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def ring():
    """It rocks on its peg, a picture alone."""
    s = on_wall("life-ring", *RING, 15, out=RING_OUT)
    big, thin = RING_R
    way = lambda a: (math.cos(a), math.sin(a))
    for k in range(8):
        a0 = k * TAU / 8 + TAU / 16
        line = [(big * way(a)[0], 0, big * way(a)[1]) for a in np.linspace(a0, a0 + TAU / 8, 12)]
        s.use(P.plain(P.HOT if k % 2 else "#fbf3e2", worn=0.15, rough=0.5)).tube(line, thin, 20)
    s.use(P.rope())
    for k in range(4):
        a = k * TAU / 4 + TAU / 8
        x, z = way(a)
        for d in (-0.05, 0.05):
            cx, cz = way(a + d)
            s.tube([(cx * (big + (thin + 1) * math.cos(b)), -(thin + 1) * math.sin(b), cz * (big + (thin + 1) * math.cos(b))) for b in np.linspace(0, TAU, 25)], 1.7, 7)
        b0, b1 = a, a + TAU / 4
        s.tube([((big + thin + 2.5 + 5 * math.sin(math.pi * t)) * way(b0 + (b1 - b0) * t)[0], 0, (big + thin + 2.5 + 5 * math.sin(math.pi * t)) * way(b0 + (b1 - b0) * t)[1]) for t in np.linspace(0, 1, 16)], 1.8, 7)
    lift = RING[1] - RING_PEG
    s.tube(through([(-26, 0, big + 6), (-9, -1, lift + 1), (0, -2, lift + 5.5), (9, -1, lift + 1), (26, 0, big + 6)]), 2.0, 10)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


# ---- the right
def paddle():
    s = on_wall("paddle", 1946, 128, 16, out=6)
    s.use(P.driftwood()).tube([(0, 0, -6), (0, 0, -206)], 5.0, 14)
    s.box((0, 0, -5), (26, 9, 9), 3)
    rows = []
    for t in np.linspace(0, 1, 20):
        half = 25 * math.sin(math.pi * min(1, 0.13 + 0.80 * t)) ** 0.6
        rows.append([(half * v, -5.5 * (1 - v * v) - 1.5, -186 - 96 * t) for v in np.linspace(-1, 1, 11)])
    s.use(P.plain(P.GOLD, second="#dca02f", worn=0.35)).sheet(rows, both=True)
    s.use(P.plain("#fbf3e2", worn=0.2)).sheet([[(x * 1.004, y - 0.5, z) for x, y, z in r] for r in rows[13:16]], both=True)
    s.use(P.rope()).tube([(-7, -3, -3), (0, -4, 11), (7, -3, -3)], 1.4, 7)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = on_wall("paddle-peg", 0, 0)
    peg(s, 1946, 119, 12)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def mask():
    s = on_wall("mask", 1862, 222, 17, out=4)
    rim = soft_rect(66, 38, 0, 0, 15)
    s.use(P.plain("#d63a47", worn=0.1, rough=0.45)).slab(rim, -13, -2)
    s.tube([(x, -12.5, z) for x, z in rim + rim[:2]], 3.0, 10)
    s.use(P.plain("#8fcfe6", rough=0.1, glow=0.10, worn=0)).slab(soft_rect(54, 27, 0, 0, 11), -13.8, -12)
    s.use(P.plain("#ffffff", worn=0, glow=0.3)).tube([(-20, -14.2, 1), (-14, -14.2, 8)], 1.5, 8)
    s.use(P.plain("#3a3f49", worn=0)).tube(through([(-33, -4, 4), (-22, -3, 38), (0, -5, 52), (22, -3, 38), (33, -4, 4)]), 2.4, 10)
    s.tube([(28, -5, 24), (51, -9, 20)], 2.0, 8).tube([(50.4, -9, 16.5), (50.3, -9, 23.5)], 5.6, 16)  # what holds the snorkel to it
    s.use(P.plain(P.GOLD, worn=0.1, rough=0.45)).tube([tuple(p) for p in through([(37, -9, -34), (46, -9, -42), (52, -9, -30), (51, -9, 0), (50, -9, 34)], 8)], 4.2, 12)
    s.use(P.plain("#d63a47", worn=0)).tube([(50, -9, 24), (49.9, -9, 36)], 4.6, 12)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = on_wall("mask-peg", 0, 0)
    peg(s, 1862, 172, 8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build():
    for part in (garland, net, doodle, chime_bar, ukulele, ring_peg, paddle, mask):
        part()
