"""The avenue's fountains: two bowls over a round basin, water falling in a
thin clear curtain from each."""
import math

import trailkit  # noqa: F401
import kit
from kinds import LITTLE, THING, WATER
from kit import Shape, hue
from promenade.land import marble

BOWLS = ((0.255, 0.455), (0.135, 0.700))   # how wide each bowl is, how high its lip


def stone():
    s = Shape("fountain")
    s.use(marble(1)).lathe([(0.58, -0.03), (0.58, 0.03), (0.54, 0.045)], 64)
    s.use(marble(0)).lathe([(0.47, 0.03), (0.50, 0.10), (0.545, 0.150), (0.545, 0.180), (0.485, 0.180), (0.470, 0.12)], 64, close=False)
    s.lathe([(0.085, 0.10), (0.10, 0.15), (0.048, 0.21), (0.043, 0.33), (0.070, 0.38), (0.19, 0.415), (0.255, 0.445), (0.258, 0.463), (0.225, 0.450)], 44, close=False)
    s.lathe([(0.033, 0.44), (0.028, 0.60), (0.050, 0.635), (0.105, 0.665), (0.135, 0.690), (0.136, 0.706), (0.110, 0.695)], 32, close=False)
    return s.mesh()


def pools():
    s = Shape("fountain-pools").use(hue("#6fcfe0", second="#b4eef2", rough=0.08, mottle=0.12, grain=9, glow=0.30, worn=0, vary=0))
    s.lathe([(0.486, 0.160), (0.01, 0.161)], 48, close=False)
    for r, z in BOWLS:
        s.lathe([(r - 0.012, z - 0.004), (0.01, z)], 36, close=False)
    return s.mesh()


def falling(seed):
    s = Shape("fountain-falling", seed).use(hue("#e4fbfb", second="#b8eef2", rough=0.2, mottle=0.08, glow=0.55, worn=0, vary=0))
    for (r, z), foot, n in ((BOWLS[0], 0.165, 22), (BOWLS[1], 0.455, 14)):
        for i in range(n):
            a = (i + s.rnd.uniform(-0.2, 0.2)) * math.tau / n
            drop = (z - foot)
            s.tube([(k * math.cos(a), k * math.sin(a), h) for k, h in ((r - 0.01, z + 0.004), (r + 0.018, z - 0.01), (r + 0.036, z - drop * 0.40), (r + 0.046, foot))], [0.004, 0.006, 0.005, 0.003], 5)
    for i in range(9):
        a = i * math.tau / 9
        s.tube([(k * math.cos(a), k * math.sin(a), h) for k, h in ((0.004, 0.70), (0.024, 0.85), (0.058, 0.87), (0.085, 0.80), (0.098, 0.70))], [0.006, 0.006, 0.005, 0.005, 0.003], 5)
    for i in range(34):
        a, k = i * 2.4, BOWLS[0][0] + 0.046 + s.rnd.uniform(-0.03, 0.03)
        s.ball((k * math.cos(a), k * math.sin(a), 0.165), 0.017, (1.4, 1.4, 0.4), 1)
    return s.mesh()


def stand(at, seed):
    kit.stand(stone(), at, 1.0, index=THING)
    kit.stand(pools(), at, 1.0, index=WATER)
    kit.stand(falling(seed), at, 1.0, index=LITTLE)
