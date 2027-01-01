"""A floodlight by the pitch: a lattice mast on a concrete foot, a platform
with a rail, and a bank of six lamps, lit or not (plaza-scene.ts drawFlood)."""
import plazakit  # noqa: F401
import kit
from kinds import THING

from . import palette as P
from .boxes import box, drawn, plate
from .rig import steel

HEAD = dict(left=-25, top=-254.5, across=17, down=13, w=15, h=11)   # its lamps


def floodlight(key):
    lit = key.endswith("true")
    s = kit.Shape("floodlight", 6)
    box(s.use(kit.hue(P.CONCRETE, mottle=0.05, bump=0.1, worn=0.1, vary=0)), (-12, 12), (-11, 2), (0, 6), 1.2)
    s.use(steel())
    half = lambda py: 7.2 + (3.6 - 7.2) * (-py / 228)
    rod = lambda a, b, r: s.tube([drawn(*a), drawn(*b)], r, 8)
    for side in (-1, 1):
        for back in (8, 0):
            rod((side * half(-5), -5, 0, back), (side * half(-228), -228, 0, back), 0.017)
    n = 15
    for k in range(n):
        a, b = (-8 - 218 * j / n for j in (k, k + 1))
        hand = 1 if k % 2 else -1
        rod((hand * half(a), a, 0, 0), (-hand * half(b), b, 0, 0), 0.009)
    plate(s, (-20, 20), (-229, -225), 0, -3, 14, 0.6)
    for x in range(-18, 19, 6):
        rod((x, -229, 0, -2), (x, -235, 0, -2), 0.007)
    rod((-19, -235, 0, -2), (19, -235, 0, -2), 0.008)
    lamps(s, lit)
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)


def lamps(s, lit):
    plate(s.use(kit.hue("#3b3f58", rough=0.45, mottle=0.04, worn=0.25, vary=0)), (-29, 29), (-257, -231), 0, 0, 2.5, 1.6)
    h = HEAD
    glass = kit.hue("#fff3c8", rough=0.2, glow=0.95, worn=0, vary=0) if lit else kit.hue("#eef2fa", second="#cfd7e6", rough=0.2, mottle=0.06, worn=0, vary=0, glow=0.10)
    for row in range(2):
        for k in range(3):
            x, py = h["left"] + k * h["across"], h["top"] + row * h["down"]
            plate(s.use(kit.hue("#9aa0b8", rough=0.35, worn=0.2, vary=0)), (x, x + h["w"]), (py, py + h["h"]), 0, -2.2, 2.4, 0.8)
            plate(s.use(glass), (x + 1.8, x + h["w"] - 1.8), (py + 1.8, py + h["h"] - 1.8), 0, -3.0, 1.0, 0.5)
