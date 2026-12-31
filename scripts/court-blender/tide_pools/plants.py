"""What grows in and round the marsh, each on its own origin, in units:
cattails, lily pads, lotuses, ferns, willows and the trees far off."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kit import Shape, hue
from noise import rgb

from . import blades
from . import palette as P


def soft(colour, second=None, **how):
    """A leaf's or a petal's skin: even, with no worn edges."""
    return hue(colour, **{"second": second, "worn": 0, "mottle": 0.08, "vary": 0.05, "bump": 0.1, **how})


def petal_skin(colour):
    """Petals are thin: light comes through, so they are never dark inside."""
    name = "petal" + colour
    if name not in kit.MATERIALS:
        m = kit.MATERIALS[name] = kit.D.materials.new(name)
        n = kit.Nodes(m)
        n.set("Base Color", kit.linear(colour))
        n.set("Roughness", 0.8)
        n.set("Specular IOR Level", 0.1)
        n.set("Emission Color", kit.linear(colour))
        n.set("Emission Strength", 0.26)
    return kit.MATERIALS[name]


def cattail(seed, tall=0.62):
    """Three or four stems with their brown heads, over long blades."""
    s = Shape("cattail", seed)
    r = s.rnd
    for _ in range(r.randint(3, 4)):
        x, y, h, lean = r.gauss(0, 0.06), r.gauss(0, 0.04), tall * r.uniform(0.78, 1.08), r.uniform(-0.07, 0.07)
        at = lambda u: (x + lean * u * u, y, h * u)
        s.use(soft(P.REED[1])).tube([at(0), at(0.5), at(1.0)], [0.010, 0.009, 0.005], 6)
        s.use(soft(P.CATTAIL, "#4f2e1c", grain=60, mottle=0.14)).tube([at(0.70), at(0.725), at(0.80), at(0.90), at(0.925)], [0.010, 0.027, 0.030, 0.026, 0.008], 10)
    return s.mesh()


def pad(seed, notch=0.24):
    """A lily pad a unit in radius: its slit, its veins, its rim turned up."""
    s = Shape("pad", seed)
    k = seed % 3
    s.use(soft((P.PAD, P.PAD_LIT, P.PAD)[k], P.PAD_DARK, tips=(P.PAD_LIT, 0.72, 1.0), grain=5, vary=0.10))
    slit = s.rnd.uniform(0, math.tau)
    spokes = [slit + notch / 2 + i * (math.tau - notch) / 44 for i in range(45)]
    rows = []
    for u in (0.03, 0.3, 0.6, 0.84, 0.95, 1.0):
        rows.append([(u * math.cos(a), u * math.sin(a), 0.05 + 0.13 * u ** 9 + 0.028 * u * abs(math.cos(a * 5.5))) for a in spokes])
    s.sheet(rows)
    # Its own thickness, seen along the near rim.
    s.use(soft(P.PAD_DARK)).sheet([rows[-1], [(x * 0.97, y * 0.97, 0.02) for x, y, _ in rows[-1]]])
    return s.mesh()


def petal(s, a, up, long, wide):
    """One pointed, cupped petal leaving the middle at `a`, `up` from level."""
    ca, sa, rows = math.cos(a), math.sin(a), []
    for u in (0, 0.25, 0.5, 0.75, 1.0):
        half = wide * math.sin(math.pi * min(0.97, 0.16 + 0.82 * u)) ** 0.8
        lift = up + 0.55 * u
        out, z = long * u * math.cos(lift * 0.8), long * u * math.sin(lift * 0.8)
        rows.append([(ca * out - sa * half * v, sa * out + ca * half * v, z + 0.35 * half * abs(v)) for v in (-1, -0.5, 0, 0.5, 1)])
    s.sheet(rows)


def lotus(seed):
    """An open lotus about a unit in radius: three rings of petals."""
    s = Shape("lotus", seed)
    tones = (P.LOTUS, P.LOTUS_MID, P.LOTUS_LIT)
    for ring, (many, up, long, wide) in enumerate(((10, 0.12, 1.0, 0.27), (8, 0.62, 0.92, 0.25), (6, 1.10, 0.78, 0.21))):
        s.use(petal_skin(tones[ring]))
        for i in range(many):
            petal(s, (i + 0.5 * ring) * math.tau / many + s.rnd.uniform(-0.06, 0.06), up, long * s.rnd.uniform(0.93, 1.05), wide)
    s.use(petal_skin(P.LOTUS_HEART)).ball((0, 0, 0.30), 0.20, (1, 1, 0.8), 2)
    return s.mesh()


def loose_petal(seed):
    s = Shape("petal", seed).use(petal_skin(P.LOTUS_LIT))
    petal(s, 0.4, 0.10, 1.0, 0.34)
    return s.mesh()


def fern(name, at, size, seed):
    """Fronds that arch out of one crown, feathered on both sides."""
    r = np.random.default_rng(seed)
    root, way = [], []
    for k in range(9):
        a, long = k * math.tau / 9 + r.uniform(-0.2, 0.2), size * r.uniform(0.8, 1.1)
        out = np.array([math.cos(a), math.sin(a) * 0.8, 0])
        side = np.array([-out[1], out[0], 0])
        for i in range(5, 40):
            u = i / 40
            p = out * long * u + np.array([0, 0, long * (1.15 * u - 1.0 * u * u)])
            leaf = 0.34 * long * math.sin(math.pi * min(1, 0.12 + u)) + 0.01
            for v in (-1, 1):
                root.append(p)
                way.append(side * v * leaf + out * leaf * 0.45 + np.array([0, 0, -0.18 * leaf]))
    return blades.leaves(name, np.array(at) + np.array(root), np.array(way), 0.017 * size / 0.3, P.FERN, seed)


def willow_wood(seed, tall):
    """A willow's leaning trunk with its roots, and the boughs its hair hangs from."""
    s = Shape("willow", seed)
    r = s.rnd
    s.use(hue(P.BARK, second=P.BARK_DARK, wood=True, bump=0.7, worn=0.25, moss=P.MOSS, mossy=0.45))
    lean = r.uniform(0.05, 0.14) * r.choice((-1, 1))
    spine = [(0, 0, -0.1), (lean * 0.2, 0, 0.1), (lean, 0, tall * 0.34), (lean * 0.9, 0, tall * 0.58)]
    s.tube(spine, [0.20, 0.145, 0.115, 0.095], 14)
    for i in range(6):
        a = i * math.tau / 6 + r.uniform(-0.3, 0.3)
        s.tube([(0.07 * math.cos(a), 0.07 * math.sin(a), 0.16), (0.19 * math.cos(a), 0.19 * math.sin(a), 0.03), (0.34 * math.cos(a), 0.34 * math.sin(a), -0.06)], [0.075, 0.050, 0.018], 7)
    for i in range(6):
        a = i * math.tau / 6 + r.uniform(-0.3, 0.3)
        reach = r.uniform(0.40, 0.62)
        s.tube([spine[3], (lean + reach * 0.5 * math.cos(a), reach * 0.4 * math.sin(a), tall * 0.80), (lean + reach * math.cos(a), reach * 0.8 * math.sin(a), tall * 0.90)], [0.075, 0.045, 0.012], 7)
    return s.mesh(), lean


def willow_hair(name, at, seed, tall, lean, wide=0.86, strands=230):
    """Its long thin twigs, falling from the crown nearly to the ground, each
    leafed all the way down: bright where they turn over the crown."""
    r = np.random.default_rng(seed)
    a, d = r.uniform(0, math.tau, strands), np.sqrt(r.random(strands))
    lump = 1 + 0.16 * np.sin(a * 3 + seed) + 0.10 * np.sin(a * 7 + seed * 2)
    top = np.stack([lean + wide * 0.72 * d * np.cos(a), wide * 0.58 * d * np.sin(a), tall * (0.80 + 0.24 * np.sqrt(1 - d * d * 0.94))], -1)
    out = np.stack([np.cos(a), np.sin(a) * 0.8, np.zeros(strands)], -1) * (wide * 0.40 * lump * (0.35 + 0.65 * d))[:, None]
    fall = tall * r.uniform(0.38, 0.86, strands) * (0.45 + 0.55 * d)
    steps = 15
    roots, ways, shade = [], [], []
    for i in range(steps):
        u, v = i / steps, (i + 1.7) / steps
        point = lambda t: top + out * (1 - (1 - min(t, 1)) ** 2.2) + np.array([0, 0, 1]) * (0.10 * tall * math.sin(min(1, t * 2.6) * math.pi) * (1 - t) - fall * max(t - 0.05, 0) ** 1.5)[:, None]
        p, q = point(u), point(v)
        for side in (-1, 1):
            roots.append(p)
            ways.append((q - p) + np.stack([r.uniform(0.01, 0.05, strands) * side, r.uniform(-0.02, 0.02, strands), np.zeros(strands)], -1))
            # Lit on the crown and on its left, shaded where it hangs to the right and inside.
            shade.append(np.clip(1.02 - 0.42 * u - 0.24 * np.cos(a) * d + r.uniform(-0.10, 0.10, strands), 0.1, 1.0))
    t = np.concatenate(shade)
    dark, body, lit = (rgb(c) for c in P.WILLOW)
    colour = np.where((t < 0.55)[:, None], dark + (body - dark) * (t / 0.55)[:, None], body + (lit - body) * ((t - 0.55) / 0.45)[:, None])
    return blades.strips(name, np.array(at) + np.concatenate(roots), np.concatenate(ways), np.full(len(t), 0.034), colour, 0.0, (0.94, 1.0, 1.05, 1.08))


def far_tree(seed, tall=1.1):
    """A round-headed tree far over the lake: humps of leaves on a stem."""
    from nature import leafy, leaves
    s = Shape("far-tree", seed)
    r = s.rnd
    s.use(soft(P.BARK_DARK)).tube([(0, 0, -0.1), (0.03, 0, tall * 0.6)], [0.07, 0.04], 7)
    for _ in range(9):
        a, d, z = r.uniform(0, math.tau), r.uniform(0, 0.34), r.uniform(0.42, 0.95)
        leafy(s, (d * math.cos(a), d * math.sin(a) * 0.7, tall * z), r.uniform(0.17, 0.25), leaves(P.TREES), (1.1, 1, 0.9), 60, (0.05, 0.08))
    return s.mesh()
