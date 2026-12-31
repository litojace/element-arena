"""What hangs on the wall: the clock's face, the cork board, the shelf with
the club's cup and books, a framed pennant, a dartboard and a socket."""
import math

import comickit  # noqa: F401
import kit
from kinds import PAVING, THING
from kit import TAU, Shape, hue
from pictures import places
from room import on_wall, pin

from . import palette as P

_clock = places("club")["clock"]
CLOCK, CLOCK_ROUND = (_clock["x"], _clock["y"]), _clock["r"]
BOARD = (912.0, 1118.0, 164.0, 322.0)
SHELF = (1192.0, 1452.0, 238.0)  # from, to, the row of its top
PENNANT = (-300.0, -150.0, 160.0, 278.0)
DARTS, DARTS_ROUND = (1772.0, 226.0), 44.0
SOCKET = (172.0, 420.0)


def rect(w, h, x=0.0, z=0.0):
    return [(x - w / 2, z - h / 2), (x + w / 2, z - h / 2), (x + w / 2, z + h / 2), (x - w / 2, z + h / 2)]


def disc(r, x=0.0, z=0.0, n=28, squash=1.0):
    return [(x + r * math.cos(i * TAU / n), z + r * squash * math.sin(i * TAU / n)) for i in range(n)]


def star(r, x=0.0, z=0.0, inner=0.46):
    return [(x + r * (inner if i % 2 else 1) * math.sin(i * TAU / 10), z + r * (inner if i % 2 else 1) * math.cos(i * TAU / 10)) for i in range(10)][::-1]


def heart(r, x=0.0, z=0.0, n=30):
    turn = [i * TAU / n for i in range(n)]
    return [(x + r * math.sin(a) ** 3, z + r * (13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a)) / 16) for a in turn][::-1]


def clock():
    """Its hands are the Lobby's own: they tell the real time."""
    r = CLOCK_ROUND
    s = on_wall("clock", *CLOCK)
    round_ = lambda profile, material, n=64: s.use(material).add(*_turned(profile, n), smooth=True)
    round_([(r, 0), (r, -7), (r - 1.5, -10), (r - 5, -11), (r - 7.5, -9), (r - 8, -5)], P.walnut())
    s.use(P.plain("#fbf4e2", mottle=0.02, worn=0)).slab(disc(r - 7.6, n=64), -5.0, -1)
    s.use(P.iron())
    for i in range(12):
        a, long = i * TAU / 12, 5.6 if i % 3 == 0 else 3.4
        wide = 1.9 if i % 3 == 0 else 1.1
        at = r - 10.5 - long / 2
        s.box((at * math.sin(a), -5.3, at * math.cos(a)), (wide, 0.8, long), 0.2, (0, a, 0))
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _turned(profile, n):
    """A profile of (radius, toward us) turned about the line to us."""
    v = [(q * math.cos(i * TAU / n), y, q * math.sin(i * TAU / n)) for q, y in profile for i in range(n)]
    f = [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(len(profile) - 1) for i in range(n)]
    return v, f


def frame(s, w, h, bar, deep, material):
    """Four mitred sides round w x h, seen from the front."""
    s.use(material)
    for side in (-1, 1):
        x0, x1 = side * (w / 2 - bar), side * w / 2
        s.slab([(x0, -h / 2 + bar), (x1, -h / 2), (x1, h / 2), (x0, h / 2 - bar)][::side], -deep, 0)
        z0, z1 = side * (h / 2 - bar), side * h / 2
        s.slab([(-w / 2 + bar, z0), (w / 2 - bar, z0), (w / 2, z1), (-w / 2, z1)][::side], -deep, 0)


def board():
    x0, x1, r0, r1 = BOARD
    s, at = on_wall("board", (x0 + x1) / 2, (r0 + r1) / 2), ((x0 + x1) / 2, (r0 + r1) / 2)
    w, h = x1 - x0, r1 - r0
    s.use(hue("#c99a63", second="#b38350", mottle=0.16, grain=70, bump=0.6, worn=0, vary=0)).slab(rect(w - 14, h - 14), -3.5, 0)
    frame(s, w, h, 9.5, 8.5, P.walnut())
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    for k, (x, z, turn, pin_, paint) in enumerate(((-59, 27, 0.10, "#d8404f", _hills), (1, 30, -0.06, "#f1c257", _smile), (60, 26, 0.05, "#7ec3e2", _heart))):
        p = Shape(f"photo{k}", k)
        pin(p, at[0] + x, at[1] - z, 3.6, turn)
        p.use(P.plain("#fbf6ea", worn=0, mottle=0.02)).slab(rect(46, 54), -1.0, 0)
        paint(p)
        _drawing_pin(p, 0, 24, pin_)
        kit.stand(p.mesh(), (0, 0, 0), index=THING)
    for k, (x, z, turn, pin_, build) in enumerate(((-60, -40, -0.08, "#d8404f", _note), (0, -36, 0.14, "#7fcf92", _ticket), (59, -40, 0.06, "#f1c257", _list))):
        p = Shape(f"paper{k}", k)
        pin(p, at[0] + x, at[1] - z, 3.6, turn)
        build(p)
        _drawing_pin(p, 0, 16, pin_)
        kit.stand(p.mesh(), (0, 0, 0), index=THING)


def _drawing_pin(s, x, z, colour):
    s.use(P.plain(colour, rough=0.35, mottle=0)).ball((x, -4.2, z), 3.3, (1, 0.9, 1), 3)


PHOTO = (38, 36, 5)  # a photo's picture: wide, tall, how far over its middle


def _flat(s, outline, colour, layer):
    """A shape on a card, each layer a hair nearer than the last."""
    s.use(P.plain(colour, worn=0, mottle=0.04, bump=0, rough=0.9)).slab(outline, -1.0 - 0.22 * layer, -0.9)


def _hills(s):
    w, h, z = PHOTO
    _flat(s, rect(w, h, 0, z), "#a9daf0", 1)
    _flat(s, disc(4.4, 10, z + 9), "#ffd65b", 2)
    _flat(s, [(-w / 2, z - h / 2), (w / 2, z - h / 2), (w / 2, z - 4), (11, z + 1), (3, z - 5), (-7, z + 5), (-w / 2, z - 5)], "#7dbb62", 2)
    _flat(s, [(-w / 2, z - h / 2), (w / 2, z - h / 2), (w / 2, z - 11), (4, z - 8), (-w / 2, z - 12)], "#a6d079", 3)


def _smile(s):
    w, h, z = PHOTO
    _flat(s, rect(w, h, 0, z), "#f6cf6a", 1)
    _flat(s, disc(11.5, 0, z), "#fdf3dc", 2)
    for side in (-1, 1):
        _flat(s, disc(1.7, side * 4.4, z + 2.4, 14), "#4b3a44", 3)
        _flat(s, disc(2.0, side * 7.2, z - 2.0, 14, 0.7), "#f3a9a0", 3)
    arc = [(4.6 * math.cos(a), z - 1.2 + 4.6 * math.sin(a)) for a in [math.pi * (1.12 + 0.76 * k / 10) for k in range(11)]]
    s.use(P.plain("#4b3a44", worn=0)).tube([(x, -1.8, q) for x, q in arc], 0.7, 6)


def _heart(s):
    w, h, z = PHOTO
    _flat(s, rect(w, h, 0, z), "#a5d68c", 1)
    _flat(s, heart(11.5, 0, z + 0.5), "#d8404f", 2)
    _flat(s, disc(1.9, -5.2, z + 5.4, 14, 0.8), "#f08d92", 3)


def _scribbles(s, lines, colour="#6b5358"):
    s.use(P.plain(colour, worn=0))
    for x0, x1, z in lines:
        n = max(4, round((x1 - x0) / 3))
        s.tube([(x0 + (x1 - x0) * k / n, -1.5, z + 1.0 * math.sin(k * 1.9 + z)) for k in range(n + 1)], 0.62, 5)


def _note(s):
    s.use(P.plain("#f7d56e", second="#f2ca58", worn=0)).slab([(-24, -19), (17, -19), (24, -12), (24, 19), (-24, 19)], -1, 0)
    s.use(P.plain("#dba93f", worn=0)).add([(17, -1.3, -19), (24, -1.3, -12), (16.6, -2.6, -11.6)], [(0, 1, 2)])
    _scribbles(s, [(-17, 16, 6), (-17, 13, -2), (-17, 4, -10)])


def _ticket(s):
    s.use(P.plain("#d8404f", worn=0)).slab(rect(40, 22, 0, 6), -1, 0)
    _flat(s, rect(1.0, 18, 8, 6), "#f7dcd0", 1)
    _flat(s, star(6, -7, 6), "#f7dcd0", 1)


def _list(s):
    s.use(P.plain("#8fd6a0", second="#82cc95", worn=0)).slab(rect(48, 38), -1, 0)
    for z in (6, -4, -13):
        _flat(s, rect(6.4, 6.4, -16, z), "#fbf6ea", 1)
    _scribbles(s, [(-8, 17, 6), (-8, 12, -4), (-8, 15, -13)])
    s.use(P.plain("#3f6b4c", worn=0))
    for z in (6, -4):
        s.tube([(-18.4, -1.7, z), (-16.4, -1.7, z - 2), (-12.6, -1.7, z + 3.4)], 0.75, 5)


def shelf():
    x0, x1, row = SHELF
    s = on_wall("shelf", x0, row)
    long, deep = x1 - x0, 34.0
    s.use(P.oak(2)).box((long / 2, -deep / 2, -5), (long, deep, 10), 1.6)
    s.use(P.walnut())
    for x in (30, long - 30):
        s.slab([(x - 4, -34), (x + 4, -34), (x + 4, -10), (x - 4, -10)], -5, 0)
        s.tube([(x, -4, -31), (x, -14, -22), (x, -26, -11)], 3.0, 10)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    cup(x0 + 52, row)
    books(x0 + 108, row)
    succulent(x1 - 38, row)
    medal(x1 - 30 - 34, row + 10)


def cup(u, row):
    s = on_wall("cup", u, row, out=17)
    s.use(P.walnut()).lathe([(17, 0), (17, 9), (15.5, 10.5)], 32)
    s.use(P.brass())
    s.lathe([(11, 10.5), (10, 13), (4.2, 17), (3.6, 24), (6, 28), (15, 37), (18.5, 50), (19, 62), (20.6, 63.5), (19, 65), (17.6, 63), (17, 50), (12, 38), (0.3, 33)], 44, close=False)
    for side in (-1, 1):
        s.tube([(side * (17.5 + 10.5 * math.sin(a)), 0, 48 + 10.5 * math.cos(a)) for a in [0.05 + k / 16 * 3.25 for k in range(17)]], 1.9, 10)  # both ends in the cup
    s.use(P.plain("#fdf3dc", worn=0)).slab(star(8, 0, 51), -19.8, -16)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def books(u, row):
    s = on_wall("books", u, row, out=17)
    x = 0.0
    for wide, tall, colour in ((13, 54, "#c8475a"), (16, 46, "#efe2c4"), (11, 58, "#dda648"), (14, 50, "#5f8fae")):
        _book(s, x + wide / 2, wide, tall, colour, 0.0)
        x += wide + 0.8
    _book(s, x + 13.5, 12, 50, "#6fb08a", -0.30)  # one leans on the rest
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _book(s, x, wide, tall, colour, lean):
    c, n = math.cos(lean), math.sin(lean)
    foot = wide / 2 * abs(n)
    put = lambda dx, z: (x + dx * c + (z - tall / 2) * n, foot + tall / 2 * c + (z - tall / 2) * c - dx * n)
    mid = put(0, tall / 2)
    s.use(P.plain(colour, mottle=0.08, worn=0.3)).box((mid[0], 0, mid[1]), (wide, 26, tall), 1.8, (0, lean, 0))
    band = "#f3dca0" if colour != "#efe2c4" else "#b98a54"
    for z in (tall * 0.16, tall * 0.84):
        px, pz = put(0, z)
        s.use(P.plain(band, worn=0)).box((px, -13.0, pz), (wide - 2.2, 0.9, 2.0), 0.2, (0, lean, 0))


def succulent(u, row):
    s = on_wall("succulent", u, row, 4, out=17)
    s.use(P.plain("#efe4cc", second="#e2d3b2")).lathe([(10, 0), (13, 19), (14.4, 19.5), (14.4, 23), (12.6, 23), (12, 20)], 28, close=False)
    s.use(hue("#5a3d2e", worn=0, vary=0)).lathe([(12.2, 20), (0.4, 21)], 20, close=False)
    greens = [hue(c, mottle=0.08, worn=0.1, vary=0, rough=0.7) for c in ("#5d9f63", "#7cbb76", "#9bd08a")]
    for ring, (n, r, z, big) in enumerate(((9, 11, 22, 9.5), (7, 7, 26, 8.5), (5, 3, 30, 7.0))):
        s.use(greens[ring])
        for i in range(n):
            a = (i + 0.5 * ring) * TAU / n
            s.move()
            pin(s, u, row, 17)
            s.ball((r * math.cos(a), r * math.sin(a), z), big * 0.62, (0.72 + 0.35 * abs(math.cos(a)), 0.72 + 0.35 * abs(math.sin(a)), 1.05), 2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def medal(u, row):
    """On a red ribbon over a hook under the shelf."""
    s = on_wall("medal", u, row, out=14)
    s.use(P.brass()).tube([(0, 0, 2), (0, 0, -3), (0, -3, -4)], 1.2, 8)
    s.use(P.cloth("#cf2f45", "#b32338"))
    for side in (-1, 1):
        s.slab([(side * 6 - 3.4, -3), (side * 6 + 3.4, -3), (side * 1.5 + 3.2, -34), (side * 1.5 - 3.2, -34)][::-1], -2.4 - 0.5 * side, -1.4 - 0.5 * side)
    s.slab(rect(19, 4.4, 0, -3.4), -3.6, -1)
    v, f = _turned([(0.1, -4.0), (7.4, -4.0), (8.0, -5.2), (10.0, -5.2), (10.8, -3.6), (10.8, -1.6)], 36)
    s.use(P.brass()).add([(x, y, z - 42) for x, y, z in v], f, True)
    s.slab(star(5.4, 0, -42), -5.0, -3.8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def pennant():
    x0, x1, r0, r1 = PENNANT
    w, h = x1 - x0, r1 - r0
    s = on_wall("pennant", (x0 + x1) / 2, (r0 + r1) / 2)
    s.use(P.plain("#f5ecd8", worn=0)).slab(rect(w - 12, h - 12), -3, 0)
    frame(s, w, h, 9, 8, P.oak(0))
    s.use(P.cloth("#4f93a6", "#437f92")).slab([(-50, -26), (54, 0), (-50, 26)], -5, -3)
    s.use(P.cloth("#f1c257")).slab([(-56, -30), (-47, -28), (-47, 28), (-56, 30)], -6, -3)
    s.slab(star(13, -22, 0), -5.8, -4)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def dartboard():
    r = DARTS_ROUND
    s = on_wall("dartboard", *DARTS)
    v, f = _turned([(r, 0), (r, -8), (r - 1.5, -9.5), (r - 5, -9.5), (r - 6, -8)], 60)
    s.use(P.walnut()).add(v, f, True)
    n = 20
    for k, (r0, r1, tones) in enumerate(((1, 6, ("#d8404f",) * 2), (6, 19, ("#efe2c4", "#5a4a4c")), (19, 22, ("#d8404f", "#5f9f72")), (22, 33, ("#efe2c4", "#5a4a4c")), (33, r - 5.6, ("#d8404f", "#5f9f72")))):
        for i in range(n):
            a = [(i + q / 4 - 0.5) * TAU / n for q in range(5)]
            ring = [(r1 * math.cos(b), r1 * math.sin(b)) for b in a] + [(r0 * math.cos(b), r0 * math.sin(b)) for b in a[::-1]]
            s.use(P.plain(tones[i % 2], worn=0, mottle=0.08)).slab(ring, -7.5, -3)
    for x, z, lean, colour in ((9, 13, 0.25, "#5f8fae"), (-13, -7, -0.2, "#e9bd58")):
        s.use(P.iron()).tube([(x, -7, z), (x + 3 * lean, -14, z + 1)], 0.7, 6)
        s.use(P.brass()).tube([(x + 3 * lean, -14, z + 1), (x + 7 * lean, -23, z + 2)], 1.4, 8)
        s.use(P.plain(colour, worn=0))
        for turn in (0, math.pi / 2):
            s.box((x + 9 * lean, -28, z + 3), (9 if turn else 0.7, 9, 0.7 if turn else 9), 0.2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def socket():
    s = on_wall("socket", *SOCKET, out=5)
    s.use(P.white()).box((0, -1, 0), (22, 3, 28), 1.0)
    s.use(P.iron())
    for x in (-3.6, 3.6):
        s.slab(disc(1.3, x, 7, 12), -2.8, -2)
    s.use(P.plain("#efe4cc", worn=0)).box((0, -6, -6), (12, 9, 11), 2.0)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def build():
    for thing in (clock, board, shelf, pennant, dartboard, socket):
        thing()
