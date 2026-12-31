"""The roof's cover: a wooden water tank on its plinth and four air
conditioners. Each fills its solid footprint from side to side, its foot along
the front edge, and its top ends short of the back edge, so it hides nobody
behind it (cut.py checks both)."""
import math

import courtkit  # noqa: F401
import kit
from kit import TAU

from . import palette as P
from .build import Built, at

# How high each kind stands (drawn px).
LOW, TALL = 33, 50
PLINTH, STAVES, CONE = 9, 45, 69


def fan(s, x, y, up, r):
    """A fan in its well: a collar, dark below, four blades and a guard of wire."""
    s.use(P.steel(1)).round(x, y, [(r, up - 1), (r, up + 3.2), (r - 2.2, up + 3.2), (r - 2.6, up + 0.6)], 40, close=False)
    s.use(P.plain("#23263a", worn=0)).round(x, y, [(r - 2.0, up + 0.3), (0.1, up + 0.3)], 40, close=False)
    a, b, c = at(x, y, up + 0.9)
    s.use(P.plain("#767d96", worn=0.3))
    big = (r - 4) / 100
    for i in range(4):
        t = 0.45 + i * TAU / 4
        turn = lambda q, k, h: (a + q * math.cos(t + k), b + q * math.sin(t + k), c + h)
        s.sheet([[turn(big * q, 0.05, 0.004), turn(big * q, 0.50 + 0.35 * q, 0.022)] for q in (0.22, 0.5, 0.8, 1.0)], smooth=False)
    s.use(P.steel(1)).round(x, y, [(r * 0.24, up + 0.8), (r * 0.24, up + 2.6), (0.1, up + 3.2)], 20)
    s.use(P.steel(1))
    for k in (0.45, 0.72):
        s.ring(x, y, up + 3.4, r * k, 0.42)
    for i in range(4):
        t = i * TAU / 8
        dx, dy = (r - 1) * math.cos(t), (r - 1) * math.sin(t) * 0.65
        s.rod([(x - dx, y - dy, up + 3.5), (x + dx, y + dy, up + 3.5)], 0.42, 5)


def louvres(s, x0, x1, y, low, high):
    """Slats across a face at `y`, dark between them."""
    s.use(P.plain("#2b2f45", worn=0)).block(x0, x1, y - 1, y + 0.5, low, high, 0.002)
    n = max(3, round((high - low) / 4.6))
    s.use(P.steel(0))
    for i in range(n):
        up = low + (high - low) * (i + 0.15) / n
        s.block(x0 + 0.6, x1 - 0.6, y - 1.5, y + 1.7, up, up + (high - low) / n * 0.46, 0.003)


def cooler(name, foot, seed):
    """An air conditioner: two fans abreast on a low one, one great fan on a
    tall one; slats, a door with its lamp, bolts and a drain."""
    x, y, w, h = (foot[k] for k in "xywh")
    high = LOW if w > h else TALL
    s = Built(name, seed)
    front, back = y + h - 1, y + high + 4
    x0, x1 = x + 0.5, x + w - 0.5
    s.use(P.iron()).block(x0, x1, back, front, 0, 5, 0.006)
    s.use(P.steel(1)).block(x0 + 1.5, x1 - 1.5, back + 1, front - 2, 4.5, high - 3, 0.012)
    s.use(P.steel(0)).block(x0, x1, back, front - 0.6, high - 4, high, 0.012)
    face = front - 2
    door = x1 - 25 if seed % 2 else x0 + 5
    slats = (x0 + 6, door - 4) if seed % 2 else (door + 24, x1 - 6)
    louvres(s, *slats, face, 8.5, high - 7)
    s.use(P.steel(1)).block(door, door + 20, face - 1, face + 1.3, 8, high - 7, 0.006)
    s.use(P.lit(P.CYAN, 2.2)).block(door + 13.5, door + 16.5, face, face + 1.9, high - 13, high - 10.5, 0.003)
    s.use(P.plain("#dcb04c")).block(door + 4, door + 10, face, face + 1.7, high - 15, high - 9.5, 0.002)
    s.use(P.iron()).block(door + 15.5, door + 17, face, face + 2.4, 13, 19, 0.002)
    middle, deep = (back + front) / 2, front - back
    if w > h:
        r = min(w / 4 - 4, deep / 2 / 0.65 - 5)
        for side in (-1, 1):
            fan(s, x + w / 2 + side * w * 0.235, middle, high, r)
    else:
        fan(s, x + w / 2, middle - 1, high, min(w / 2 - 6, deep / 2 / 0.65 - 6))
    s.use(P.iron())
    for bx in (x0 + 4, x1 - 4):
        for by in (back + 4, front - 5):
            a, b, c = at(bx, by, high)
            s.ball((a, b, c), 0.014, (1, 1, 0.6), 1)
    return s.done()


def tank(name, foot, seed):
    """An old water tank: staves bound with hoops under a tin cone, on a plinth
    that fills the footprint; pipes, a ladder, and a neon fish on its belly."""
    x, y, w, h = (foot[k] for k in "xywh")
    s = Built(name, seed)
    front, middle = y + h - 1, x + w / 2
    s.use(P.plain("#8a8c9b", second="#74778a", grain=18, bump=0.3, worn=0.4)).block(x + 0.5, x + w - 0.5, y + PLINTH + 1, front, 0, PLINTH, 0.012)
    s.use(P.steel(0)).block(x + 3, x + w - 3, y + PLINTH + 4, front - 3, PLINTH - 0.5, PLINTH + 1.2, 0.004)
    r = 43.0
    cy = front - 5 - r * 0.65
    # The barrel, stave by stave.
    wood = [kit.hue(c, second=d, grain=22, bump=0.35, worn=0.35, vary=0, mottle=0.18) for c, d in (("#a8785c", "#8a5c4a"), ("#b88868", "#96684f"), ("#966a55", "#7a5145"))]
    n = 30
    for i in range(n):
        t0, t1 = (i + 0.04) * TAU / n, (i + 0.96) * TAU / n
        s.use(wood[(i * 7 + i // 3) % 3])
        rows = []
        for up, out in ((PLINTH + 1, 0.985), (PLINTH + 14, 1.0), (STAVES - 10, 1.0), (STAVES, 0.975)):
            a, b, c = at(middle, cy, up)
            rows.append([(a + r * out / 100 * k * math.cos(t), b + r * out / 100 * k * math.sin(t), c) for t, k in ((t0, 0.985), ((t0 + t1) / 2, 1.004), (t1, 0.985))])
        s.sheet(rows, smooth=False)
    s.use(P.plain("#33283a", worn=0)).round(middle, cy, [(r * 0.965, PLINTH + 1), (r * 0.965, STAVES)], 36, close=False)
    s.use(P.steel(2))
    for up in (PLINTH + 5, PLINTH + 17, STAVES - 5):
        s.ring(middle, cy, up, r + 0.5, 0.95, 40)
    # The tin cone, seam by seam, and its lid.
    eave = r + 3.5
    for i in range(14):
        t0, t1 = i * TAU / 14, (i + 1) * TAU / 14
        s.use(P.steel(0) if i % 2 else P.steel(2))
        a, b, _ = at(middle, cy)
        ring = lambda q, up, k: [(a + q / 100 * math.cos(t0 + (t1 - t0) * u), b + q / 100 * math.sin(t0 + (t1 - t0) * u), at(0, 0, up)[2] + k) for u in (0, 0.5, 1)]
        s.sheet([ring(eave, STAVES - 3, 0), ring(eave, STAVES - 1.5, 0), ring(eave * 0.5, (STAVES + CONE) / 2 - 0.5, 0), ring(3.5, CONE - 2.5, 0)], smooth=False)
        s.use(P.steel(1)).rod([(middle + eave * math.cos(t0), cy - eave * 0.65 * math.sin(t0), STAVES - 1), (middle + 3 * math.cos(t0), cy - 2 * math.sin(t0), CONE - 2)], 0.6, 5)
    s.use(P.steel(1)).round(middle, cy, [(6, CONE - 5), (6, CONE - 2), (2, CONE)], 20)
    pipes(s, x, w, front, cy, middle, r)
    fish(s, middle - 4, cy, r, (PLINTH + STAVES) / 2 + 1)
    return s.done()


def pipes(s, x, w, front, cy, middle, r):
    """What leads in and out of the tank, on its plinth."""
    s.use(P.copper())
    s.rod([(x + w - 8, front - 7, PLINTH), (x + w - 8, front - 7, PLINTH + 13), (x + w - 14, front - 13, PLINTH + 17), (middle + r * 0.72, cy + r * 0.40, PLINTH + 17)], 2.0, 9)
    s.use(P.iron()).ring(x + w - 8, front - 7, PLINTH + 9, 4.2, 0.8, 16)
    s.rod([(x + w - 12, front - 7, PLINTH + 9), (x + w - 4, front - 7, PLINTH + 9)], 0.6, 5)
    s.use(P.steel(1))
    for side in (0, 7):
        s.rod([(x + 9 + side, front - 10, PLINTH), (x + 13 + side, front - 24, STAVES + 1)], 0.8, 6)
    for i in range(6):
        k = (i + 0.6) / 6.4
        s.rod([(x + 9 + 4 * k, front - 10 - 14 * k, PLINTH + (STAVES + 1 - PLINTH) * k), (x + 16 + 4 * k, front - 10 - 14 * k, PLINTH + (STAVES + 1 - PLINTH) * k)], 0.6, 5)


def wrapped(cx, cy, r, points):
    """Points drawn flat (px from the middle, px up) laid round a barrel."""
    for u, up in points:
        t = u / r
        yield cx + r * math.sin(t), cy + r * 0.65 * math.cos(t), up


def fish(s, cx, cy, r, up):
    """One bent tube: a fish, with an eye."""
    line = [(18, 6), (13.5, 2.4), (9, -1.4), (3, -5.4), (-4, -7.2), (-10, -5.4), (-14, -2.4), (-15.4, 0), (-14, 2.4), (-10, 5.4), (-4, 7.2), (3, 5.4), (9, 1.4), (13.5, -2.4), (18, -6)]
    s.use(P.tube(P.CYAN)).rod(list(wrapped(cx, cy, r + 1.8, [(u, up + v) for u, v in line])), 1.15, 7)
    s.use(P.tube(P.ROSE)).rod(list(wrapped(cx, cy, r + 1.8, [(-9 + 1.6 * math.cos(t), up + 1.5 + 1.6 * math.sin(t)) for t in (i * TAU / 8 for i in range(9))])), 0.8, 6)


def cover(layout):
    out = []
    for i, foot in enumerate(layout["cover"]):
        make = tank if foot["w"] == foot["h"] else cooler
        out.append(make(f"cover-{i}", foot, 3 + i))
    return out
