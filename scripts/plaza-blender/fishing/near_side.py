"""What is at your feet: the jetty's end, the bank's stones and cattails in the
corners, water lilies. Built at a size of 1 and stood by the picture's px."""
import math

import plazakit  # noqa: F401
import kit
import nature
import waterside
from kinds import PAVING, THING

from plaza import palette as P

from .view import EYE, FAR, HY, across, on_water


def jetty():
    """Planks laid across two beams on posts, seen from where you stand on it."""
    s = kit.Shape("jetty", 8)
    up = 0.030                       # its top over the water
    far = (EYE - up) * FAR / (990 - 320)
    left, right = across(1690, far), across(2200, far)
    wide, plank = right - left, 0.017
    y = far
    n = 0
    while y > 0.20:
        tone = (P.WOOD, "#c69660", "#ad7a4a", "#bd8a57")[s.rnd.randrange(4)]
        s.use(kit.hue(tone, second=P.WOOD_DARK, wood=True, mottle=0.10, grain=60, bump=0.4, worn=0.4, vary=0))
        s.box(((left + right) / 2 + s.rnd.uniform(-1, 1) * 0.003, y, up - 0.004), (wide + s.rnd.uniform(0, 0.008), plank - 0.0014, 0.008), 0.0010, (0, 0, s.rnd.uniform(-0.006, 0.006)))
        s.use(kit.hue("#5b4a40", rough=0.5, worn=0, vary=0))
        for x in (left + 0.018, right - 0.018):
            s.ball((x, y, up + 0.0006), 0.0022, (1, 1, 0.5), 2)
        y, n = y - plank, n + 1
    beam = kit.timber(P.WOOD_DARK, "#4f3524", vary=0)
    for x in (left + 0.016, right - 0.016):
        s.use(beam).box((x, far / 2 + 0.1, up - 0.016), (0.014, far - 0.2, 0.016), 0.002)
        s.use(kit.timber(P.WOOD, P.WOOD_DARK, vary=0)).tube([(x, far + 0.022, -0.02), (x, far + 0.022, up + 0.026)], [0.0125, 0.0115], 16)
        s.use(kit.hue("#d9c08c", second="#a98d58", grain=300, worn=0, vary=0))
        for i in range(4):
            s.lathe([(0.0118, -0.0022), (0.0142, 0), (0.0118, 0.0022)], 18, (x, far + 0.022, up + 0.004 + i * 0.0040), close=False)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def corners():
    """Boulders and cattails in the two bottom corners."""
    rock = [kit.hue(c, second="#a8a598", mottle=0.10, grain=60, bump=0.3, worn=0.3, moss=P.MOSS, mossy=0.5, vary=0.05) for c in P.BANK]
    for i, (col, row, wide) in enumerate(((110, 1010, 230), (300, 1050, 190), (20, 930, 190), (430, 1075, 130), (2470, 1020, 230), (2300, 1066, 170), (2560, 940, 180))):
        at, px = on_water(col, row)
        kit.stand(nature.stone(f"near{i}", i + 3, rock[i % 4], 1.0, 0.62, 4, 0.18), at, wide * px, i * 0.9, index=THING)
    for i, (col, row, tall) in enumerate(((250, 985, 400), (120, 900, 330), (2390, 985, 420), (2500, 900, 340))):
        at, px = on_water(col, row)
        kit.stand(waterside.reeds(f"nearReeds{i}", 0.62, 1.0, 8, 60 + i), at, tall * px, index=THING)


def lily(seed, flower):
    """One pad, its notch and veins, and a flower on some."""
    s = kit.Shape("lily", seed)
    r = s.rnd
    notch = r.uniform(3.6, 5.6)
    s.use(kit.hue("#6fae5a", second="#a9cf74", mottle=0.10, grain=9, worn=0, vary=0, tips=("#c4d97f", 0.42, 0.5)))
    spokes = [notch + 0.20 + k * (math.tau - 0.40) / 60 for k in range(61)]
    s.sheet([[(q * math.cos(a), q * math.sin(a), 0.012 + 0.05 * (2 * q) ** 8 + 0.006 * math.cos(a * 12) * q) for a in spokes][::-1] for q in (0.01, 0.15, 0.3, 0.42, 0.48, 0.5)])
    if flower:
        for ring, (count, long, lean, color) in enumerate(((11, 0.22, 0.35, "#f59ab8"), (9, 0.18, 0.75, "#ffc3d5"), (6, 0.12, 1.1, "#ffe3ec"))):
            s.use(kit.hue(color, worn=0, mottle=0.05, vary=0))
            for k in range(count):
                a = (k + ring * 0.5) * math.tau / count
                out, up = math.cos(lean), math.sin(lean)
                at = lambda q, w: (0.05 + (q * out) * math.cos(a) - w * math.sin(a), 0.02 + (q * out) * math.sin(a) + w * math.cos(a), 0.03 + q * up)
                s.sheet([[at(q * long, -w), at(q * long, 0), at(q * long, w)] for q, w in ((0.05, 0.012), (0.35, 0.034), (0.7, 0.030), (1.0, 0.002))], both=True)
        s.use(kit.hue("#ffcf4a", worn=0, vary=0)).ball((0.05, 0.02, 0.09), 0.035, (1, 1, 0.8), 3)
    return s.mesh()


SEEN = math.radians(14)  # the least angle a pad is seen from


def lilies():
    for i, (col, row, wide, flower) in enumerate(((370, 466, 100, True), (508, 498, 66, False), (300, 745, 210, True), (640, 995, 230, False), (2260, 678, 190, True), (2286, 470, 74, True), (2140, 432, 90, False))):
        at, px = on_water(col, row)
        size = wide * px
        # Seen from so low, a pad far out is a line: it lifts its far side to us.
        lift = max(0.0, SEEN - math.atan((row - HY) / FAR))
        pad = kit.stand(lily(i, flower), (at[0], at[1], size / 2 * math.sin(lift)), size, index=THING)
        pad.rotation_euler.x = lift


def build():
    jetty()
    corners()
    lilies()
