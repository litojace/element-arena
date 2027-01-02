"""The rack of instruments on the lower deck, its feet at the origin: dials,
two green waves, switches, a grille; a stool before it."""
import math

import trailkit  # noqa: F401
from coilworks import palette as P
from kit import TAU, Shape, hue

WIDE, TALL, DEEP = 0.76, 1.22, 0.42
WAVE = "#7dffb0"


def dial(s, x, y, z, needle):
    s.use(P.iron()).box((x, y, z), (0.19, 0.03, 0.125), 0.008)
    s.use(hue("#f5ecd2", second="#fffdf0", glow=0.35, worn=0, vary=0)).box((x, y - 0.014, z), (0.165, 0.014, 0.100), 0.004)
    s.use(P.plain("#3a2c3a"))
    s.tube([(x + 0.062 * math.cos(a), y - 0.023, z - 0.036 + 0.062 * math.sin(a)) for a in [0.6 + i * (math.pi - 1.2) / 10 for i in range(11)]], 0.0035, 5)
    s.use(P.plain("#d9503f")).tube([(x, y - 0.026, z - 0.036), (x + 0.066 * math.cos(needle), y - 0.026, z - 0.036 + 0.066 * math.sin(needle))], 0.0045, 5)


def scope(s, x, y, z, beats, height):
    """A round-cornered green glass, one bright wave across it."""
    s.use(P.iron()).box((x, y, z), (0.25, 0.04, 0.175), 0.020)
    s.use(hue("#123c36", second="#1c5a4c", rough=0.2, glow=0.4, worn=0, vary=0)).box((x, y - 0.018, z), (0.215, 0.018, 0.142), 0.012)
    line = [(x + (i / 40 - 0.5) * 0.19, y - 0.031, z + height * math.sin(beats * TAU * i / 40) * math.sin(math.pi * i / 40) ** 0.6) for i in range(41)]
    s.use(P.lit(WAVE, 1.0)).tube(line, 0.0052, 6)


def rack(seed):
    s = Shape("instruments", seed)
    f = -DEEP / 2
    s.use(P.steel(0)).box((0, 0, TALL / 2 + 0.03), (WIDE, DEEP, TALL - 0.06), 0.022)
    s.use(P.steel(1)).box((0, 0, TALL), (WIDE + 0.05, DEEP + 0.05, 0.05), 0.014)
    s.use(P.iron()).box((0, 0, 0.03), (WIDE + 0.04, DEEP + 0.04, 0.07), 0.012)
    s.use(hue("#3f4a78", second="#57649a", rough=0.5, mottle=0.15, worn=0.35, vary=0)).box((0, f - 0.004, 0.80), (WIDE - 0.08, 0.03, 0.70), 0.012)
    for u in (-1, 1):
        dial(s, u * 0.155, f - 0.026, 1.045, 1.9 if u < 0 else 1.0)
        scope(s, u * 0.165, f - 0.026, 0.845, 3 if u < 0 else 6, 0.042 if u < 0 else 0.030)
    for i in range(6):                                      # switches, up or down
        x = -0.255 + i * 0.102
        s.use(P.iron()).box((x, f - 0.026, 0.665), (0.040, 0.02, 0.062), 0.005)
        s.use(P.steel(1)).tube([(x, f - 0.03, 0.665), (x, f - 0.075, 0.665 + (0.024 if i % 3 else -0.024))], 0.009, 7)
    for i in range(5):
        s.use(P.lit(("#ffd27a", WAVE, "#ffd27a", "#ff8f7a", WAVE)[i], 0.9)).ball((-0.204 + i * 0.102, f - 0.024, 0.560), 0.015, (1, 0.6, 1), 2)
    s.use(P.iron())
    for i in range(6):                                      # the grille it breathes through
        s.box((0, f - 0.006, 0.150 + i * 0.042), (0.46, 0.02, 0.020), 0.004)
    for u in (-1, 1):
        for z in (0.12, 0.42, 1.14):
            s.use(P.steel(1)).ball((u * (WIDE / 2 - 0.045), f - 0.002, z), 0.014, (1, 0.6, 1), 1)
    return s.mesh()


def stool(seed):
    s = Shape("stool", seed)
    s.use(P.iron()).lathe([(0.004, 0.030), (0.03, 0.028), (0.12, 0.012), (0.125, 0.0)], 24, close=False)
    s.use(P.steel(1)).tube([(0, 0, 0.02), (0, 0, 0.36)], 0.020, 10)
    s.use(hue("#a83c3a", second="#c65648", rough=0.4, worn=0.25, vary=0)).lathe([(0.004, 0.345), (0.13, 0.345), (0.145, 0.365), (0.145, 0.395), (0.125, 0.418), (0.004, 0.424)], 26)
    return s.mesh()
