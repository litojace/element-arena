"""Stone lanterns, each on its own bed of moss in a granite kerb that fills
the footprint: a broad snow-viewing one in the middle of the court, a tall one
on a post, and a little pagoda."""
import math

import courtkit  # noqa: F401
import bpy
from built import Built, at
from game_view import UP

from . import palette as P
from .growing import cushion, pebbles

KERB = 7           # how high the bed lies (drawn px)
FLAME = 5.0        # how strong its light is (W)
STANDS = 57        # how far down the footprint the lantern's middle stands


def ring(x, y, up, r, n, turn, lift=0.0, between=1):
    """An n-sided ring, its corners raised `lift` px; `between`: points to a side."""
    out = []
    for k in range(n):
        a, b = ((k + d) * math.tau / n + turn for d in (0, 1))
        for i in range(between):
            t = i / between
            px = (1 - t) * math.cos(a) + t * math.cos(b)
            py = (1 - t) * math.sin(a) + t * math.sin(b)
            high = up + lift * abs(2 * t - 1) ** 3
            cx, cy, cz = at(x, y, high)
            out.append((cx + r / 100 * px, cy + r / 100 * py, cz))
    return out


def stack(s, x, y, rows, n, turn=0.0, lift=(), between=6, smooth=False):
    """A solid from rings (r, up), each lying on the one before."""
    lift = lift or (0,) * len(rows)
    rings = [ring(x, y, up, r, n, turn, high, between) for (r, up), high in zip(rows, lift)]
    q = n * between
    v = [p for one in rings for p in one]
    f = [(j * q + i, j * q + (i + 1) % q, (j + 1) * q + (i + 1) % q, (j + 1) * q + i) for j in range(len(rings) - 1) for i in range(q)]
    f += [tuple(range(q))[::-1], tuple(range(len(v) - q, len(v)))]
    return s.add(v, f, smooth)


def roof(s, x, y, low, high, r, n, turn, curl=3.5, top=0.16):
    """A stone roof: its corners curl up, its slopes sag, a ridge down each."""
    rows = [(r * 0.90, low - 2.2), (r, low - 0.6), (r * 0.99, low + 1.6), (r * 0.72, low + (high - low) * 0.22), (r * 0.45, low + (high - low) * 0.52), (r * top, high)]
    lift = (curl * 0.8, curl, curl, curl * 0.35, 0, 0)
    s.use(P.granite(2, 0.42))
    stack(s, x, y, rows, n, turn, lift)
    for k in range(n):
        a = k * math.tau / n + turn
        line = []
        for (q, up), high_ in zip(rows[2:], lift[2:]):
            cx, cy, cz = at(x, y, up + high_ + 0.5)
            line.append((cx + q / 100 * math.cos(a), cy + q / 100 * math.sin(a), cz))
        s.use(P.granite(0)).tube(line, [0.016, 0.014, 0.012, 0.009], 7)


def firebox(s, x, y, low, high, r, n, turn):
    """Stone corners round oiled paper with a flame behind it."""
    s.use(P.flame())
    stack(s, x, y, [(r * 0.90, low), (r * 0.90, high)], n, turn, between=1)
    s.use(P.granite(1))
    for k in range(n):
        a = k * math.tau / n + turn
        (x0, y0, z0), (_, _, z1) = at(x, y, low), at(x, y, high)
        px, py = x0 + r / 100 * math.cos(a), y0 + r / 100 * math.sin(a)
        s.tube([(px, py, z0), (px, py, z1)], 0.022, 6)
        b = a + math.tau / n
        qx, qy = x0 + r / 100 * math.cos(b), y0 + r / 100 * math.sin(b)
        for z in (z0 + 0.015, (z0 + z1) / 2, z1 - 0.015):
            s.tube([(px, py, z), (qx, qy, z)], 0.008 if z0 + 0.02 < z < z1 - 0.02 else 0.020, 5)
        mx, my = (px + qx) / 2, (py + qy) / 2
        s.tube([(mx, my, z0), (mx, my, z1)], 0.008, 5)


def finial(s, x, y, low, r):
    s.use(P.granite(2)).round(x, y, [(r * 1.15, low), (r * 0.7, low + r * 0.35), (r, low + r * 0.8), (r * 0.8, low + r * 1.35), (r * 0.12, low + r * 2.0)], 18)


def viewing(s, x, y):
    """Yukimi: a wide roof on four bowed legs."""
    for k in range(4):
        a = math.pi / 4 + k * math.pi / 2
        px, py = math.cos(a), math.sin(a)
        line = []
        for r, up in ((27, KERB), (26, KERB + 3), (21, KERB + 6), (13, KERB + 7.5)):
            cx, cy, cz = at(x, y, up)
            line.append((cx + r / 100 * px, cy + r / 100 * py, cz))
        s.use(P.granite(0, 0.3)).tube(line, [0.048, 0.042, 0.040, 0.042], 9)
    s.use(P.granite(2, 0.3))
    stack(s, x, y, [(19, KERB + 6), (24, KERB + 7.5), (24, KERB + 10), (21, KERB + 10.6)], 6, 0)
    firebox(s, x, y, KERB + 10.5, KERB + 25, 19.5, 6, 0)
    roof(s, x, y, KERB + 26, KERB + 38, 30, 6, 0, 1.6)
    finial(s, x, y, KERB + 37.6, 4.2)


def tall(s, x, y):
    """Kasuga: a short round post between two stone flowers, a curled roof."""
    s.use(P.granite(0, 0.35)).round(x, y, [(22, KERB - 1), (22, KERB + 2), (16, KERB + 4), (9.5, KERB + 5)], 30)
    s.use(P.granite(2)).round(x, y, [(8.4, KERB + 4.5), (7.6, KERB + 8), (8.6, KERB + 11.5)], 24)
    s.use(P.granite(2, 0.25))
    stack(s, x, y, [(9, KERB + 10.5), (19, KERB + 13), (19, KERB + 15.5), (16, KERB + 16)], 6, 0)
    firebox(s, x, y, KERB + 16, KERB + 29.5, 14.5, 6, 0)
    roof(s, x, y, KERB + 30.5, KERB + 40, 22, 6, 0, 2.6)
    finial(s, x, y, KERB + 39.6, 3.4)


def pagoda(s, x, y):
    """Three roofs, each smaller than the one below, and a spire of rings."""
    flat = math.pi / 4
    s.use(P.granite(0, 0.35))
    stack(s, x, y, [(33, KERB - 1), (33, KERB + 2.5), (27, KERB + 3.2)], 4, flat)
    firebox(s, x, y, KERB + 3, KERB + 17, 24, 4, flat)
    low = KERB + 18
    for k, (r, body) in enumerate(((35, 15), (28, 12), (21, 0))):
        roof(s, x, y, low, low + 4.6, r, 4, flat, 1.6, 0.42 if body else 0.2)
        if body:
            s.use(P.granite(1))
            stack(s, x, y, [(body, low + 4), (body, low + 7.6)], 4, flat)
            low += 8.0
    s.use(P.granite(2)).round(x, y, [(2.8, low + 3.8), (1.5, low + 5), (3.0, low + 6), (1.5, low + 7), (2.4, low + 8), (0.3, low + 11)], 14)


KINDS = viewing, tall, pagoda


def bed(s, x, y, w, h, n):
    """Moss and white pebbles in a cut kerb. Its top fills the footprint."""
    back, front = y + KERB + 0.6, y + h - 1
    t = 7
    for k, (x0, x1, b, f) in enumerate(((x + 0.5, x + w - 0.5, front - t * 0.65, front), (x + 0.5, x + w - 0.5, back, back + t * 0.65), (x + 0.5, x + 0.5 + t, back + t * 0.65, front - t * 0.65), (x + w - 0.5 - t, x + w - 0.5, back + t * 0.65, front - t * 0.65))):
        s.use(P.granite(k % 2, 0.25)).block(x0, x1, b, f, 0, KERB, 0.016)
    s.use(P.plain("#6d8a42", "#55733a", mottle=0.2, grain=30, bump=0.5, worn=0)).block(x + t, x + w - t, back + t * 0.6, front - t * 0.6, 0, KERB - 1.4, 0)
    r = s.rnd
    for k in range(20):
        a = k * math.tau / 20 + r.uniform(-0.12, 0.12)
        px, py = x + w / 2 + (w / 2 - t - 5) * math.cos(a) * 0.98, (back + front) / 2 + ((front - back) / 2 - t * 0.65 - 3.5) * math.sin(a)
        cushion(s, px, py, KERB - 2, r.uniform(4.0, 7.0))
    pebbles(s, x + w / 2, y + STANDS, KERB - 1.2, 25, 30)


def light(x, y):
    """The flame's light on the moss before its window."""
    lamp = bpy.data.lights.new("flame", "POINT")
    lamp.energy, lamp.color, lamp.shadow_soft_size = FLAME, (1.0, 0.62, 0.24), 0.06
    o = bpy.data.objects.new("flame", lamp)
    o.location = at(x, y + 27, KERB + 13)
    bpy.context.scene.collection.objects.link(o)


def lantern(name, foot, n):
    x, y, w, h = foot
    s = Built(name, n + 3)
    bed(s, x, y, w, h, n)
    KINDS[n % 3](s, x + w / 2, y + STANDS)
    light(x + w / 2, y + STANDS)
    return [s.done()]
