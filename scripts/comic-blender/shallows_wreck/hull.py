"""The Wreck: a small ship run aground, half buried, her bow up out of the
sand. Laid planks on ribs, a green strake under the rail, two holes the sea has
torn, a broken mast with its crow's nest, a yard hanging by one end and the rag
of her sail. The one on the trail map (trail-blender/shallows/props.py), as she
is seen from beside her.

Built round her own middle, keel on z = 0, bow to +x, the side we see at -y;
`wreck` then lays her over as she lies.
"""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
import things
from kit import TAU, hue, timber
from mathutils import Matrix, Vector
from shallows import palette as P

LONG, BEAM, HIGH = 3.9, 0.60, 1.18
BURIED = 0.31
LIES = (-0.10, -0.115, 0.27)   # heeled a little away, bow up, bow further off
STRAKES = 11
# The holes in the side we see: along (-1 to 1), up the planks (0 to 1), how
# far each way.
HOLES = ((-0.44, 0.745, 0.185, 0.125), (0.33, 0.68, 0.10, 0.085))
MAST_X, MAST_TOP = -0.14, 3.42
RIBS = [-0.86 + 0.132 * i for i in range(14)]


# ---- her lines
def half(u):
    return BEAM * max(0.0, 1 - max(0.0, u) ** 2.5) ** 0.75 * (1 - 0.30 * max(0.0, -u) ** 2.2)


def sheer(u):
    return HIGH * (1 + 0.50 * max(0.0, u) ** 2.1 + 0.20 * max(0.0, -u) ** 2)


def keel(u):
    return 0.42 * HIGH * max(0.0, u) ** 5


def skin(u, v, side=-1, out=0.0):
    """A point of her side: along, up from the keel to the rail, how far out."""
    a = v * math.pi / 2
    y = half(u) * math.sin(a) ** 0.62 + out
    z = keel(u) + (sheer(u) - keel(u)) * (1 - math.cos(a)) ** 0.80
    return (u * LONG / 2 + 0.36 * max(0.0, u) ** 4 * v, side * y, z)


# ---- what she is made of
def plank(n):
    return timber(("#d0a87c", "#c0986e", "#dab387", "#b48c65")[n % 4], "#6f5038", vary=0, worn=0.45)


def green(n):
    return hue(("#93c4b3", "#a3cfbc")[n % 2], second="#a59a78", mottle=0.16, grain=24, bump=0.4, worn=0.55, vary=0)


def oak(n=0):
    return timber(("#8a6446", "#7a573c", "#9a7350")[n % 3], "#4c3425", vary=0)


def cloth():
    return hue("#fff6e0", second="#ecdcb8", mottle=0.10, grain=60, bump=0.3, worn=0, vary=0)


# ---- her parts
def runs(v, side, rnd):
    """What is left of a strake: from and to, along her."""
    left = [(-1.0, 1.0)]
    if side > 0:
        return left
    for hu, hv, ru, rv in HOLES:
        d = (v - hv) / rv
        if abs(d) >= 1:
            continue
        reach = ru * math.sqrt(1 - d * d)
        a, b = left.pop()
        left += [(a, hu - reach + rnd.uniform(-0.03, 0.03)), (hu + reach + rnd.uniform(-0.03, 0.03), b)]
    return left


def planking(s):
    """Laid planks, each lapped over the one below, splintered at the holes."""
    for side in (-1, 1):
        for k in range(STRAKES):
            v0, v1 = k / STRAKES, (k + 1) / STRAKES
            s.use(green(k) if k >= STRAKES - 2 else plank(s.rnd.randrange(4)))
            for a, b in runs((v0 + v1) / 2, side, s.rnd):
                torn = lambda end: 0.0 if abs(end) == 1.0 else s.rnd.uniform(-0.016, 0.016)
                rows = []
                n = max(6, round((b - a) * 34))
                for j in range(4):
                    v = v0 + (v1 - v0) * j / 3 + (0.012 if j == 3 and k < STRAKES - 1 else 0)
                    lap = 0.026 - 0.016 * j / 3
                    ua, ub = a + torn(a), b + torn(b)
                    rows.append([(ua + (ub - ua) * i / n, v, lap) for i in range(n + 1)])
                face = [[skin(u, v, side, out) for u, v, out in row] for row in rows]
                back = [[skin(u, v, side, out - 0.034) for u, v, out in row] for row in rows]
                s.sheet(face, smooth=True)
                s.sheet(back[::-1], smooth=True)
                for i in (0, n):  # the thickness of a broken end
                    s.sheet([[row[i] for row in face], [row[i] for row in back]], smooth=False)
                s.sheet([face[0], back[0]], smooth=False)
            nails(s, side, (v0 + v1) / 2)


def nails(s, side, v):
    if side > 0:
        return
    s.use(hue("#4a382c", worn=0, vary=0))
    for u in RIBS:
        if any(((u - hu) / (ru + 0.03)) ** 2 + ((v - hv) / (rv + 0.03)) ** 2 < 1 for hu, hv, ru, rv in HOLES):
            continue
        s.ball(skin(u, v, side, 0.020), 0.0095, (1, 0.6, 1), 1)


def frame(s):
    """Keel, stem, ribs, the deck over them, her flat stern."""
    s.use(oak(1))
    for u in RIBS:
        for side in (-1, 1):
            s.tube([skin(u, v, side, -0.075) for v in (0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95)], 0.043, 6, smooth=False)
    s.use(oak())
    stem = [(skin(1.0, v, 1)[0] + 0.02, 0, skin(1.0, v, 1)[2]) for v in (0.0, 0.2, 0.4, 0.6, 0.8, 1.0)]
    s.tube([(skin(0.7, 0)[0], 0, keel(0.7)), (skin(0.88, 0)[0], 0, keel(0.88)), *stem, (stem[-1][0] + 0.03, 0, stem[-1][2] + 0.13)], 0.060, 8, smooth=False)
    s.tube([(-LONG / 2, 0, 0), (skin(0.7, 0)[0], 0, keel(0.7))], 0.05, 6)
    s.use(oak(2))  # the deck
    us = np.linspace(-0.98, 0.93, 40)
    s.sheet([[(skin(u, 1)[0], t * half(u) * 0.95, sheer(u) - 0.20) for u in us] for t in (-1, -0.5, 0, 0.5, 1)], smooth=False)
    s.use(oak())  # the stern, planked across
    for j in range(9):
        v0, v1 = j / 9, (j + 1) / 9
        y0, y1, z0, z1 = half(-1) * math.sin(v0 * math.pi / 2) ** 0.62, half(-1) * math.sin(v1 * math.pi / 2) ** 0.62, skin(-1, v0)[2], skin(-1, v1)[2]
        s.use(plank(j)).sheet([[(-LONG / 2 - 0.02, -y0, z0), (-LONG / 2 - 0.02, y0, z0)], [(-LONG / 2 - 0.02, -y1, z1), (-LONG / 2 - 0.02, y1, z1)]], smooth=False)


def rail(s):
    """A cap along her top, and a rubbing strake under the green."""
    us = np.linspace(-1, 1, 44)
    for side in (-1, 1):
        s.use(oak(2)).tube([(x, y, z + 0.022) for x, y, z in (skin(u, 1, side, 0.012) for u in us)], 0.042, 8)
        s.use(oak(0)).tube([skin(u, 1 - 2 / STRAKES, side, 0.030) for u in us], 0.024, 6)
    s.use(oak(2)).tube([(-LONG / 2 - 0.02, -half(-1), sheer(-1) + 0.022), (-LONG / 2 - 0.02, half(-1), sheer(-1) + 0.022)], 0.042, 8)


def bowsprit(s):
    foot, tip = Vector((LONG / 2 - 0.28, 0, sheer(1) - 0.10)), Vector((LONG / 2 + 1.02, 0, sheer(1) + 0.40))
    s.use(oak(0)).tube([foot, foot.lerp(tip, 0.5), tip], [0.068, 0.058, 0.044], 10)
    for i in range(3):  # broken off
        s.crystal(tip + Vector((-0.02, 0.018 * (i - 1), 0.012 * (i % 2))), 0.020, 0.09 + 0.04 * (i % 2), (0, 1.15 + 0.12 * i, 0), 5)
    s.use(things.rope())
    for i in range(4):  # lashed down on the stem
        at = foot.lerp(tip, 0.335 + 0.028 * i)
        s.tube([at + Vector((0.02 * math.sin(a), 0.072 * math.cos(a), 0.072 * math.sin(a))) for a in np.linspace(0, TAU, 15)], 0.016, 6)
    end = Vector(skin(1.0, 0.45, 1))
    s.tube([foot.lerp(tip, 0.93), foot.lerp(tip, 0.93).lerp(end, 0.5) + Vector((-0.02, 0, -0.03)), end + Vector((0.05, 0, 0))], 0.013, 6)
    return foot.lerp(tip, 0.80)


def mast(s):
    """Broken off over the crow's nest. Returns a point of it at any height."""
    x = MAST_X * LONG / 2
    at = lambda z: Vector((x - 0.045 * z, 0, z))
    thick = lambda z: 0.098 - 0.012 * z
    s.use(oak(2)).tube([at(z) for z in (0.1, 1.0, 2.0, 3.0, MAST_TOP)], [thick(z) for z in (0.1, 1.0, 2.0, 3.0, MAST_TOP)], 14)
    for i, (h, lean) in enumerate(((0.26, 0.05), (0.17, -0.12), (0.20, 0.16), (0.12, -0.2))):
        a = i * TAU / 4 + 0.6
        s.crystal(at(MAST_TOP - 0.03) + Vector((0.028 * math.cos(a), 0.028 * math.sin(a), 0)), 0.026, h, (lean, lean * 0.6, a), 5)
    s.use(things.iron())
    for z in (1.55, 2.32):
        s.lathe([(thick(z) + 0.002, -0.022), (thick(z) + 0.013, -0.018), (thick(z) + 0.013, 0.018), (thick(z) + 0.002, 0.022)], 18, at(z), close=False)
    return at


BROKEN_STAVE = 8  # off to the left: in front they hide the mast


def nest(s, at):
    """A tub of staves round the mast, hooped with iron, on two cross-trees."""
    low, r0, r1, tall = 2.86, 0.215, 0.285, 0.36
    mid = at(low)
    s.use(oak(1))
    s.box(mid + Vector((0, 0, -0.045)), (0.52, 0.07, 0.06), 0.01)
    s.box(mid + Vector((0, 0, -0.045)), (0.07, 0.52, 0.06), 0.01)
    s.use(plank(1)).lathe([(0.02, 0.0), (r0, 0.0), (r0, 0.03), (0.02, 0.03)], 20, mid, close=False)
    n = 15
    for i in range(n):
        a = (i + 0.5) * TAU / n
        lean = math.atan2(r1 - r0, tall)
        r = (r0 + r1) / 2
        h = tall * s.rnd.uniform(0.95, 1.05)
        if i == BROKEN_STAVE:
            h *= 0.60
        s.use(plank(i)).move()
        m = Matrix.Translation(mid + Vector((r * math.cos(a), r * math.sin(a), min(tall, h) / 2))) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Rotation(lean, 4, "Y")
        s.m = LAID @ m
        s.box((0, 0, 0), (0.026, TAU * r / n * 0.95, h), 0.006)
        if i == BROKEN_STAVE:
            for w, up in ((-0.028, 0.075), (0.012, 0.045), (0.034, 0.060)):
                s.crystal((0, w, h / 2 - 0.01), 0.014, up, n=4)
    s.m = LAID.copy()
    s.use(things.iron())
    for u in (0.16, 0.82):
        r = r0 + (r1 - r0) * u + 0.016
        s.lathe([(r, -0.018), (r + 0.010, -0.014), (r + 0.010, 0.014), (r, 0.018)], 26, mid + Vector((0, 0, tall * u)), close=False)


def yard(s, at):
    """The yard hangs by its sling, one end low. Returns its line."""
    mid = at(2.42) + Vector((0, -0.15, 0))
    along = Vector((math.cos(0.20), 0.0, math.sin(0.20)))
    line = lambda d: mid + along * d
    s.use(oak(0)).tube([line(-0.98), line(-0.5), line(0), line(0.5), line(0.84)], [0.030, 0.042, 0.048, 0.042, 0.032], 10)
    s.crystal(line(0.82), 0.026, 0.12, (0, 1.35, 0), 5)
    s.use(things.rope())
    for k in (-0.05, -0.015, 0.02, 0.055):
        s.tube([line(k) + Vector((0, 0.075 + 0.135 * math.cos(a), 0.085 * math.sin(a))) for a in np.linspace(0, TAU, 17)], 0.013, 6)
    for d in np.linspace(-0.90, 0.10, 9):  # what still ties the sail to it
        s.tube([line(d) + Vector((0, 0.054 * math.cos(a), 0.054 * math.sin(a))) for a in np.linspace(0, TAU, 13)], 0.008, 5)
    return line


def sail(s, line):
    """What the wind left of her sail. Cloth hangs plumb whatever she does, so
    it is hung in the world, off where the yard is."""
    s.move()
    n, m = 40, 16
    r = s.rnd
    hang = []
    for i in range(n + 1):
        u = i / n
        ragged = 0.74 + 0.10 * math.sin(u * 9 + 1) - 0.34 * u + (0.13 if int(u * 13) % 2 else 0) * (0.4 + 0.6 * math.sin(u * 5) ** 2)
        hang.append(max(0.16, ragged + r.uniform(-0.02, 0.02) - 0.36 * math.exp(-((u - 0.53) / 0.055) ** 2)))
    rows = []
    for j in range(m + 1):
        v = j / m
        row = []
        for i in range(n + 1):
            top = LAID @ line(-0.93 + 1.06 * i / n)
            fold = 0.050 * math.sin(i * 0.62) * v ** 0.7 + 0.022 * math.sin(i * 1.5 + 3 * v)
            belly = 0.10 * math.sin(math.pi * min(1, v * 0.8))
            row.append((top.x + 0.012 * math.sin(i * 0.62 + 1.4) * v, top.y - 0.03 - belly - fold - 0.42 * (i / n) * v ** 0.5, top.z - 0.045 - hang[i] * v))
        rows.append(row)
    s.use(cloth()).sheet(rows[::-1], smooth=True)
    # its seams, and a patch somebody sewed on
    s.use(hue("#c7b48c", worn=0, vary=0))
    for i in (8, 16, 24, 32):
        s.tube([(x, y - 0.006, z) for x, y, z in (row[i] for row in rows[:-1])], 0.0035, 4)
    s.use(hue("#c9836a", second="#b06e58", grain=60, mottle=0.1, worn=0, vary=0))
    s.sheet([[(x, y - 0.007, z) for x, y, z in rows[j][10:15]] for j in range(8, 4, -1)], smooth=True)
    s.m = LAID.copy()


def rigging(s, at, sprit):
    """Three shrouds with their rungs, some gone, and a slack stay to the bow."""
    s.use(things.rope())
    head = at(2.78) + Vector((0, -0.06, 0))
    feet = [Vector(skin(u, 1, -1, 0.05)) for u in (0.04, 0.17, 0.30)]
    shroud = lambda k, t: head.lerp(feet[k], t) + Vector((0, -0.03, -0.05)) * math.sin(math.pi * t)
    for k in range(3):
        s.tube([shroud(k, t) for t in np.linspace(0, 1, 9)], 0.0125, 6)
        s.ball(feet[k] + Vector((0, 0, 0.05)), 0.030, (1, 0.6, 1.1), 2)
    for i, t in enumerate(np.linspace(0.40, 0.92, 9)):
        if i in (2, 6):
            continue
        a, b = shroud(0, t), shroud(2 if i != 4 else 1, t)
        s.tube([a, a.lerp(b, 0.5) + Vector((0, -0.004, -0.018)), b], 0.008, 5)
    droop = lambda a, b, by: [a.lerp(b, t) + Vector((0, 0, -by * 4 * t * (1 - t))) for t in np.linspace(0, 1, 15)]
    s.tube(droop(head, sprit, 0.24), 0.0125, 6)


def sea_life(s):
    """Weed over the rail and along her foot, barnacles where the tide stood."""
    r = s.rnd  # (it hangs plumb enough: she heels little)
    greens = [hue(c, rough=0.6, worn=0, vary=0) for c in ("#6f9a50", "#5a8747", "#86a95c")]
    for _ in range(26):
        u = -0.33 + r.gauss(0, 0.045)
        long = r.uniform(0.10, 0.30)
        x, y, z = skin(u, 1, -1, 0.055)
        s.use(r.choice(greens)).tube([(x, y + 0.05, z + 0.055), (x, y - 0.006, z + 0.03), (x + r.uniform(-0.02, 0.02), y - 0.004, z - long * 0.6), (x + r.uniform(-0.03, 0.03), y + 0.012, z - long)], [0.012, 0.016, 0.014, 0.004], 5)
    shell = hue("#efe6d6", second="#cdbfae", worn=0.3, vary=0)
    for _ in range(110):
        patch = r.choice(((-0.80, 0.60), (-0.10, 0.59), (0.10, 0.61), (0.56, 0.62), (0.72, 0.57)))
        u, v = patch[0] + r.gauss(0, 0.055), patch[1] + r.gauss(0, 0.024)
        if any(((u - hu) / (ru + 0.03)) ** 2 + ((v - hv) / (rv + 0.03)) ** 2 < 1 for hu, hv, ru, rv in HOLES):
            continue
        q = r.uniform(0.006, 0.014)
        s.use(shell).ball(skin(u, v, -1, 0.022), q, (1, 0.8, 1), 2)


LAID = None  # how she lies, set by `wreck`


def wreck(seed=1):
    global LAID
    s = kit.Shape("the-wreck", seed)
    s.move((0, 0, -BURIED), LIES)
    LAID = s.m.copy()
    frame(s)
    planking(s)
    rail(s)
    sprit = bowsprit(s)
    at = mast(s)
    nest(s, at)
    line = yard(s, at)
    rigging(s, at, sprit)
    sea_life(s)
    sail(s, line)
    return s.mesh()
