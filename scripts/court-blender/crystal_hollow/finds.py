"""What lies on the shelf: grit and small crystal sprouts along its margin, a
few things worth finding where nobody fights; the miners' lamps and their
boat behind it. Nothing on the floor stops anyone."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import LAMP, THING

from game_view import place

from . import palette as P
from .crystals import Cluster
from .ground import LAMPS, LEDGE, UPPER_LAKE, on, pools

# Shells turned to stone in the floor: x, y, how wide (px), which way round.
FOSSILS = (330, 836, 34, 0.4), (1262, 96, 28, 2.2)
PICKAXE = (74, 560, 0.5)
LAMP_SIZE = 1.1
BOAT = (244, -140, 0.16)
SPROUTS = (44, 160), (64, 716), (228, 868), (716, 868), (1376, 862), (1552, 742), (1548, 236), (664, 52), (212, 50), (1204, 48), (930, 866), (1558, 420)
MUSHROOMS = (40, 440), (470, 872), (1050, 46), (1560, 640), (820, 44)


def _put(x, y, up=0.0):
    a, b, c = on(x, y)
    return np.array([a, b, c + up])


def fossil(s, wide):
    """An ammonite, level with the floor but for its ribs."""
    turns, n = 2.6, 150
    s.use(kit.hue(P.FOSSIL, second=P.FOSSIL_DARK, grain=20, bump=0.3, worn=0.35, vary=0))
    path, radii = [], []
    for k in range(n):
        u = k / (n - 1)
        q, r = u * turns * math.tau, wide / 200 * (0.10 + 0.72 * u ** 1.25)
        path.append((r * math.cos(q), r * math.sin(q), 0.0))
        radii.append(wide / 200 * (0.035 + 0.20 * u ** 1.2) * (1 + 0.13 * math.cos(k * 1.15)))
    s.tube(path, radii, 10)


def pickaxe(s):
    """Left lying flat, its head to one side."""
    s.use(kit.timber(P.WOOD, P.WOOD_DARK)).tube([(-0.26, 0, 0.02), (0.0, 0.006, 0.025), (0.24, 0, 0.03)], [0.017, 0.015, 0.019], 8)
    s.use(kit.hue(P.IRON, second="#777391", grain=18, bump=0.2, worn=0.6, rough=0.45, metal=0.4, vary=0))
    s.tube([(0.15, -0.19, 0.015), (0.215, -0.10, 0.03), (0.235, 0, 0.035), (0.215, 0.10, 0.03), (0.15, 0.19, 0.015)], [0.004, 0.021, 0.029, 0.021, 0.004], 6)


def mushrooms(s, r):
    for k in range(5):
        x, y, h = float(r.uniform(-0.11, 0.11)), float(r.uniform(-0.07, 0.07)), float(r.uniform(0.03, 0.075))
        s.use(kit.hue("#cfc8e0", worn=0, vary=0)).tube([(x, y, 0), (x, y, h)], 0.008, 6)
        s.use(kit.hue(P.CAP, second=P.CAP_LIT, worn=0.2, vary=0, glow=0.35)).ball((x, y, h), 0.026 + 0.2 * h, (1, 1, 0.55), 2)


def lamp(s):
    """A miner's lamp on a bent iron stake."""
    s.use(kit.hue(P.IRON, worn=0.5, vary=0)).tube([(0, 0, -0.02), (0, 0, 0.52), (0.03, 0, 0.60), (0.11, 0, 0.62), (0.15, 0, 0.58)], 0.013, 8)
    s.tube([(0.15, 0, 0.58), (0.15, 0, 0.53)], 0.006, 6)
    for z, q in ((0.51, 0.055), (0.34, 0.055)):
        s.lathe([(0, -0.012), (q, -0.012), (q * 0.9, 0.012), (0, 0.02)], 16, (0.15, 0, z))
    for a in range(4):
        q = a * math.pi / 2 + 0.6
        s.tube([(0.15 + 0.045 * math.cos(q), 0.045 * math.sin(q), 0.34), (0.15 + 0.045 * math.cos(q), 0.045 * math.sin(q), 0.51)], 0.005, 5)


def lamps():
    for k, (x, y) in enumerate(LAMPS):
        s, f = kit.Shape(f"lamp-{k}"), kit.Shape(f"flame-{k}")
        lamp(s)
        at = [float(v) for v in place(x, y, LEDGE)]
        kit.stand(s.mesh(), at, LAMP_SIZE, index=THING)
        f.use(kit.hue(P.FLAME, worn=0, mottle=0, vary=0, glow=2.6)).ball((0.15, 0, 0.42), 0.050, (1, 1, 1.5), 2)
        kit.stand(f.mesh(), at, LAMP_SIZE, index=LAMP)


def boat():
    """The miners' skiff, tied up on the upper lake, an oar across it."""
    x, y, turn = BOAT
    s = kit.Shape("boat")
    s.use(kit.timber(P.WOOD, P.WOOD_DARK))
    ribs = []
    for u in np.linspace(-1, 1, 17):
        wide, low = 0.155 * (1 - abs(u) ** 2.6) + 0.004, 0.10 * abs(u) ** 2.5
        ribs.append([(0.52 * u, wide * math.sin(q), low + 0.11 * (1 - math.cos(q)) - 0.05) for q in np.linspace(-math.pi / 2, math.pi / 2, 9)])
    s.sheet(ribs, both=True)
    for u in (-0.42, 0.10, 0.52):
        s.box((0.52 * u, 0, 0.045), (0.07, 0.26 * (1 - abs(u) ** 2.6), 0.016))
    for side in (-1, 1):
        s.tube([(r[0 if side < 0 else -1][0], r[0 if side < 0 else -1][1], r[0][2]) for r in ribs], 0.011, 6)
    s.tube([(-0.30, -0.15, 0.085), (0.34, 0.13, 0.085)], 0.010, 6)
    kit.stand(s.mesh(), [float(v) for v in place(x, y, UPPER_LAKE)], 1.0, turn, index=THING)


def sprouts():
    """Crystals no higher than a hand, close to the edges."""
    r = np.random.default_rng(71)
    c = Cluster("sprouts", 71)
    for k, (x, y) in enumerate(SPROUTS):
        hue = (P.TEAL, P.BLUE, P.VIOLET, P.AMBER)[k % 4]
        for n in range(5):
            side = float(r.uniform(-1, 1))
            c.add(x + side * 11, y + float(r.uniform(-4, 4)), -1.0, float(r.uniform(3, 5.5)), float(r.uniform(6, 13)) * (1.2 - 0.6 * abs(side)), hue, (side * 0.6, 0.0))
    c.stand(0.45)


def chips(cover):
    """What broke off the crystals: splinters lying round each piece of cover,
    and a few that rolled further."""
    r = np.random.default_rng(83)
    c = Cluster("chips", 83)
    lying = [(o["x"] + o["w"] / 2 + side * o["w"] * float(r.uniform(0.62, 1.05)), o["y"] + o["h"] * float(r.uniform(0.62, 1.12)), hue) for o, hue in zip(cover, P.PAIRS) for side in (-1, 1, -1, 1)]
    lying += [(float(r.uniform(140, 1460)), float(r.uniform(130, 800)), P.PAIRS[k % 6]) for k in range(14)]
    for x, y, hue in lying:
        if pools(np.array([[x]], np.float32), np.array([[y]], np.float32))[0, 0] < -10:
            c.add(x, y, 1.0, float(r.uniform(2.6, 4.2)), float(r.uniform(8, 13)), hue, (float(r.choice((-1, 1))) * float(r.uniform(1.2, 1.4)), float(r.uniform(-0.5, 0.5))))
    c.stand(0.55)


def grit():
    r = np.random.default_rng(41)
    s = kit.Shape("grit", 41)
    tones = [kit.hue(c, second=P.FLOOR_DEEP, grain=16, bump=0.4, worn=0.3, vary=0) for c in ("#6d6690", "#827aa4", "#5c5679")]
    for k in range(150):
        near = k < 90
        along, off = float(r.random()), 6 + 46 * float(r.random()) ** 1.6
        x, y = ((off, 30 + 850 * along), (1600 - off, 30 + 850 * along), (1600 * along, 26 + off * 0.6), (1600 * along, 900 - off * 0.6))[k % 4] if near else (float(r.uniform(20, 1580)), float(r.uniform(24, 890)))
        if pools(np.array([[x]], np.float32), np.array([[y]], np.float32))[0, 0] > -6:
            continue
        q = float(r.uniform(1.6, 4.4)) if near else float(r.uniform(0.8, 1.9))
        a, b, c = on(x, y)
        s.use(tones[k % 3]).ball((a, b, c + 0.012), q / 100, (1.3, 1, 0.55), 2, 0.3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def strewn(cover):
    r = np.random.default_rng(9)
    for k, (x, y, wide, turn) in enumerate(FOSSILS):
        s = kit.Shape(f"fossil-{k}")
        fossil(s, wide)
        kit.stand(s.mesh(), _put(x, y, 0.03), 1.0, turn, index=THING)
    s = kit.Shape("pickaxe")
    pickaxe(s)
    kit.stand(s.mesh(), _put(*PICKAXE[:2], 0.02), 1.0, PICKAXE[2], index=THING)
    for k, (x, y) in enumerate(MUSHROOMS):
        s = kit.Shape(f"mushrooms-{k}")
        mushrooms(s, r)
        kit.stand(s.mesh(), _put(x, y), 0.9, index=THING)
    sprouts()
    chips(cover)
    grit()
