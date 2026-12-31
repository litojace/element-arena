"""Pillow Port's joinery: boards over the cloud on posts, mooring posts with a
slack rope between them, and the rope bridge from one stone to the next. All in
world units."""
import math

import trailkit  # noqa: F401
import kit
from heights import palette as P
from heights.props import wood
from kinds import PAVING, THING
from kit import Shape, hue
from mathutils import Vector
from ropes import wound
from things import rope

BOARDS = tuple(hue(c, second="#c9a2a0", wood="y", mottle=0.14, bump=0.35, worn=0.45, vary=0.03) for c in ("#a27c82", "#b18b8c", "#94707a", "#aa8488"))


def boards(x0, x1, y0, y1, top, wide, seed, thick=0.05):
    """Boards laid away from us side by side, none cut quite to length, each
    nailed at both ends."""
    s = Shape("boards", seed)
    n = max(1, round((x1 - x0) / wide))
    w, u = (x1 - x0) / n, s.rnd.uniform
    for i in range(n):
        x, near, far = x0 + w * (i + 0.5), y0 - u(0, 0.18) * wide, y1 + u(0, 0.25) * wide
        up = top - thick / 2 + u(-0.03, 0.03) * thick
        s.use(BOARDS[s.rnd.randrange(4)]).box((x, (near + far) / 2, up), (w * 0.955, far - near, thick), 0.10 * thick, (0, u(-0.008, 0.008), u(-0.003, 0.003)))
        s.use(hue("#4c3a44", rough=0.6, metal=0.4, worn=0, vary=0))
        for dx in (-0.22, 0.22):
            for y in (near + 0.45 * wide, far - 0.55 * wide):
                s.ball((x + dx * w, y, up + thick / 2), 0.030 * wide, (1, 1, 0.5), 1)
    s.use(hue("#3a2838", worn=0, vary=0)).add([(x0, y0, top - thick), (x1, y0, top - thick), (x1, y1, top - thick), (x0, y1, top - thick)], [(0, 1, 2, 3)])  # the dark between two
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def beam(s, a, b, wide, deep):
    """A squared beam, its top's middle from a to b."""
    a, b = Vector(a), Vector(b)
    s.move(((a + b) / 2)[:], (b - a).to_track_quat("X", "Z").to_euler())
    s.box((0, 0, -deep / 2), ((b - a).length, wide, deep), 0.06 * deep)
    s.move()


def piles(x0, x1, y0, y1, top, spots, thick, bed, seed):
    """The frame under the boards: a beam along each side and across the ends,
    posts at `spots` down to `bed`, each with its brace."""
    s = Shape("piles", seed)
    for y in (y0 + thick * 0.7, y1 - thick * 0.7):
        s.use(wood(1))
        beam(s, (x0, y, top), (x1 + 0.2 * thick, y, top), thick * 0.9, thick * 1.25)
        for x in spots:
            lean = s.rnd.uniform(-0.1, 0.1) * thick
            s.use(wood(0)).tube([(x + lean, y, bed), (x, y, top - 0.05)], [0.62 * thick, 0.52 * thick], 14)
            s.use(rope(P.BUTTER))
            wound(s, x, y, [top - 1.9 * thick - 0.24 * thick * i for i in range(3)], 0.54 * thick, 0.11 * thick)
            s.use(wood(1))
            beam(s, (x - 0.1 * thick, y, top - 4.6 * thick), (x - 3.4 * thick, y, top - 1.1 * thick), 0.45 * thick, 0.45 * thick)
    for x in (x0 + thick, x1 - 0.3 * thick):
        s.use(wood(1))
        beam(s, (x, y0, top - 0.02), (x, y1, top - 0.02), thick * 0.9, thick * 1.2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def mooring(spots, tall, sag, seed):
    """Posts at `spots` (x, y, z), a rope wound round each and hung to the next."""
    s = Shape("mooring", seed)
    r = 0.14 * tall
    for x, y, z in spots:
        s.use(wood(0)).tube([(x, y, z - 0.02), (x, y, z + 0.90 * tall)], [1.08 * r, 0.95 * r], 18)
        s.use(wood(1)).lathe([(0.98 * r, 0.88 * tall), (1.10 * r, 0.91 * tall), (1.06 * r, 0.97 * tall), (0.5 * r, tall)], 18, (x, y, z))
        s.use(rope(P.BUTTER))
        wound(s, x, y, [z + (0.70 + 0.050 * i) * tall for i in range(3)], r, 0.030 * tall)
    for a, b in zip(spots, spots[1:]):
        s.tube([tuple(p + (q - p) * t + (0.75 * tall - sag * 4 * t * (1 - t) if i == 2 else 0) for i, (p, q) in enumerate(zip(a, b))) for t in (k / 16 for k in range(17))], 0.028 * tall, 8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def rope_bridge(a, b, wide, sag, seed, rail=None, posts=((0, -1), (0, 1), (1, -1), (1, 1))):
    """Planks hung from a to b (x, y, z), `sag` low in the middle, with two
    ropes to hold on to. `posts`: which ends (0 at a, 1 at b) and sides (-1 at
    the right of the way) have one of the bridge's own."""
    s = Shape("rope-bridge", seed)
    rail = rail or 0.42 * wide
    run, turn = math.dist(a, b), math.atan2(b[1] - a[1], b[0] - a[0])
    c, k = math.cos(turn), math.sin(turn)

    def at(t, side=0.0, up=0.0):
        x, y, z = (p + (q - p) * t for p, q in zip(a, b))
        return x - k * side, y + c * side, z - sag * 4 * t * (1 - t) + up

    n = round(run / (0.24 * wide))
    for i in range(n):
        t = (i + 0.5) / n
        tilt = math.atan(4 * sag * (1 - 2 * t) / run)
        s.use(BOARDS[s.rnd.randrange(4)]).box(at(t), (run / n * 0.80, wide * s.rnd.uniform(0.94, 1.04), 0.055 * wide), 0.010 * wide, (s.rnd.uniform(-0.03, 0.03), tilt, turn + s.rnd.uniform(-0.03, 0.03)))
    for hand in (-1, 1):
        side = 0.44 * wide * hand
        hold = lambda t: rail * (1 - 0.35 * 4 * t * (1 - t))
        ts = [i / 40 for i in range(41)]
        s.use(rope(P.BUTTER)).tube([at(t, side, -0.045 * wide) for t in ts], 0.030 * wide, 8)
        s.tube([at(t, side, hold(t)) for t in ts], 0.026 * wide, 8)
        for i in range(3, n - 1, 3):
            t = i / n
            s.tube([at(t, side, -0.03 * wide), at(t, side, hold(t))], 0.013 * wide, 6)
        for t in (t for t, which in posts if which == hand):
            x, y, z = at(t, side)
            s.use(wood(0)).tube([(x, y, z - 0.12 * wide), (x, y, z + rail * 1.32)], [0.085 * wide, 0.072 * wide], 14)
            s.use(rope(P.BUTTER))
            wound(s, x, y, [z + rail - 0.05 * wide, z + rail, z + rail + 0.05 * wide], 0.074 * wide, 0.026 * wide)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def jetty(a, b, wide, bed, seed):
    """A way of planks laid across, from a to b (x, y, z): a beam along each
    side, three pairs of braced legs down to `bed`, two mooring posts."""
    s = Shape("jetty", seed)
    run, turn = math.dist(a, b), math.atan2(b[1] - a[1], b[0] - a[0])
    c, k = math.cos(turn), math.sin(turn)

    def at(t, side=0.0, up=0.0):
        x, y, z = (p + (q - p) * t for p, q in zip(a, b))
        return x - k * side * wide, y + c * side * wide, z + up * wide

    n = round(run / (0.22 * wide))
    for i in range(n):
        s.use(BOARDS[s.rnd.randrange(4)]).box(at((i + 0.5) / n), (run / n * 0.93, wide * s.rnd.uniform(1.0, 1.10), 0.07 * wide), 0.010 * wide, (0, 0, turn + s.rnd.uniform(-0.02, 0.02)))
    for side in (-0.44, 0.44):
        s.use(wood(1))
        beam(s, at(0, side, -0.03), at(1, side, -0.03), 0.10 * wide, 0.16 * wide)
        for t in (0.30, 0.62, 0.95):
            x, y, z = at(t, side)
            s.use(wood(0)).tube([(x, y, bed), (x, y, z - 0.05 * wide)], [0.085 * wide, 0.070 * wide], 12)
            s.use(wood(1))
            beam(s, at(t, side, -0.75), at(t - 0.16, side, -0.14), 0.07 * wide, 0.07 * wide)
    for t in (0.55, 0.90):
        x, y, z = at(t, 0.40)
        s.use(wood(0)).tube([(x, y, z), (x, y, z + 0.42 * wide), (x, y, z + 0.45 * wide)], [0.080 * wide, 0.072 * wide, 0.05 * wide], 14)
        s.use(rope(P.BUTTER))
        wound(s, x, y, [z + (0.20 + 0.05 * i) * wide for i in range(3)], 0.074 * wide, 0.026 * wide)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
