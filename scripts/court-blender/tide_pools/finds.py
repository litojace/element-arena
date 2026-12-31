"""What lies in the meadow: pebbles round the ponds, clover, and a few things
worth finding at the places nobody fights over. None of it stops anyone."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import LITTLE, THING

from game_view import place

from . import afloat, plants
from . import palette as P
from .ground import surface
from .land import F, from_pond, noise, on_trail, ponds

SNAIL = (128, 772, 0.5)
HAT = (1512, 806, -0.35)
RING = (214, 156)          # a ring of small mushrooms
PETALS = (508, 402), (694, 214), (1098, 512), (912, 700), (1010, 716), (655, 410)
STONES = (P.STONE, P.STONE_LIT, P.STONE_WARM)


def pebbles(hazards, on):
    """Washed stones round each pond's rim, thickest where it is trodden."""
    r = np.random.default_rng(401)
    s = kit.Shape("pebbles", 41)
    tones = [kit.hue(c, second=P.STONE_DARK, grain=16, bump=0.3, worn=0.35, vary=0) for c in STONES]
    for a, b, big in ponds(hazards):
        for _ in range(58):
            t, q = float(r.uniform(0, math.tau)), 1.6 + 5.4 * float(r.random()) ** 2.4
            d = big + 5 + q + 13 * float(r.random()) ** 1.5
            x, y, z = on(a + math.cos(t) * d, b + math.sin(t) * d)
            s.use(tones[int(r.integers(3))]).ball((x, y, z + 0.01), q / 100, (1.25, 1.05, 0.55), 3 if q > 4 else 2, 0.22)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def clover(hazards, cover, on):
    """Drifts of white clover and buttercups in the lush turf, thin in the middle."""
    r = np.random.default_rng(411)
    n = 1450
    x, y = r.uniform(16, 1584, n), r.uniform(40, 886, n)
    edge = np.maximum(np.abs(x - 800) / 800, np.abs(y - 450) / 450)
    drift = noise(x, y, 120, 95, 3)
    keep = (drift + 0.12 * edge > 0.685) & (np.abs(on_trail(x, y)) > 60)
    if hazards:
        keep &= from_pond(x.astype(F), y.astype(F), hazards) > 34
    for o in cover:
        keep &= (x < o["x"] - 4) | (x > o["x"] + o["w"] + 4) | (y < o["y"]) | (y > o["y"] + o["h"] + 4)
    big = r.uniform(1.6, 2.6, n)
    s = kit.Shape("clover", 42)
    tones = [plants.petal_skin(c) for c in P.FLOWERS]
    for a, b, q in zip(x[keep], y[keep], big[keep]):
        px, py, pz = on(float(a), float(b))
        pick = 1 if noise([[a]], [[b]], 240, 96, 2)[0, 0] > 0.54 else 0
        s.use(tones[pick]).ball((px, py, pz + 0.055), q / 100, (1.1, 1, 0.8), 1)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def snail(at, turn):
    """A garden snail on its way: its shell one long coil."""
    s = kit.Shape("snail", 43)
    s.use(kit.hue("#c9b58a", second="#a08a60", worn=0.2, vary=0))
    s.tube([(-0.17, 0, 0.012), (-0.08, 0, 0.028), (0.06, 0, 0.034), (0.135, 0, 0.050), (0.165, 0, 0.085)], [0.012, 0.036, 0.040, 0.034, 0.026], 12)
    for side in (-1, 1):
        s.tube([(0.165, side * 0.012, 0.095), (0.195, side * 0.030, 0.140)], [0.007, 0.005], 6)
        s.ball((0.196, side * 0.031, 0.143), 0.009, n=1)
    way, thick = [], []
    for k in range(90):
        u = k / 89
        r = 0.088 * (1 - u) ** 0.9 + 0.004
        a = u * 5.2 * math.pi - 1.2
        way.append((-0.02 + r * math.cos(a), 0.0 - 0.055 * u, 0.125 + r * math.sin(a)))
        thick.append(0.052 * (1 - u) ** 0.8 + 0.008)
    s.use(kit.hue(P.SHELL, second=P.SHELL_DARK, worn=0.4, vary=0, mottle=0.12)).tube(way, thick, 14)
    kit.stand(s.mesh(), at, 1.0, turn, THING)


def hat(at, turn):
    """A reed cutter's straw hat, left on the grass."""
    s = kit.Shape("hat", 44)
    s.use(kit.hue(P.STRAW, second=P.STRAW_DARK, bump=0.5, grain=44, worn=0.3, vary=0))
    s.lathe([(0.235, 0.012), (0.24, 0.022), (0.16, 0.035), (0.112, 0.050), (0.106, 0.10), (0.088, 0.138), (0.05, 0.152), (0.002, 0.155)], 40, close=False)
    s.use(kit.hue(P.RIBBON, worn=0.2, vary=0)).lathe([(0.1125, 0.052), (0.1135, 0.060), (0.110, 0.086), (0.107, 0.088)], 40, close=False)
    s.box((0.10, -0.075, 0.034), (0.10, 0.035, 0.008), 0.002, (0, 0.25, -0.5))
    kit.stand(s.mesh(), at, 1.0, turn, THING)


def mushroom_ring(on):
    s = kit.Shape("ring", 45)
    r = s.rnd
    for k in range(11):
        a = k * math.tau / 11 + r.uniform(-0.12, 0.12)
        x, y, z = on(RING[0] + 44 * math.cos(a), RING[1] + 44 * math.sin(a))
        big = r.uniform(0.6, 1.15)
        s.use(kit.hue("#efe3c6", worn=0, mottle=0.05, vary=0)).tube([(x, y, z - 0.02), (x + 0.004, y, z + 0.055 * big)], [0.015 * big, 0.012 * big], 8)
        s.use(kit.hue(P.CAP_PALE, second=P.HEART, worn=0.35, vary=0)).ball((x + 0.004, y, z + 0.058 * big), 0.042 * big, (1, 1, 0.62), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def strewn(layout, dressed):
    hazards = layout["hazards"] if dressed else []

    def on(x, y):
        """Where a thing stands on the turf as it lies here."""
        return tuple(float(v) for v in place(x, y, surface([x], [y], layout, dressed)[0]))

    clover(hazards, layout["cover"], on)
    mushroom_ring(on)
    snail(on(*SNAIL[:2]), SNAIL[2])
    hat(on(*HAT[:2]), HAT[2])
    if dressed:
        pebbles(hazards, on)
        afloat.loose_petals(PETALS, 1.5)
