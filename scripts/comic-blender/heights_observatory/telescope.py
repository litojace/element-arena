"""The great telescope on its marble pier, its tube out through the slit, and
the wooden stand that lifts whoever looks through it."""
import math

import trailkit  # noqa: F401
import kit
from heights.props import marble, wood
from kinds import THING
from kit import Shape, hue
from mathutils import Vector
from things import gold

PIER = (-0.21, 5.62)
PIVOT = 1.03
AIM = Vector((-0.80, 0.55, 0.25)).normalized()  # up and out through the slit
# From, to (along the tube from the pivot), radius there, radius here, gold.
TUBE = ((0.10, 0.96, 0.118, 0.152, False), (0.90, 1.05, 0.176, 0.182, True), (-0.38, 0.18, 0.088, 0.106, False), (0.13, 0.21, 0.134, 0.134, True),
        (-0.50, -0.36, 0.046, 0.046, False), (-0.41, -0.355, 0.102, 0.102, True), (-0.585, -0.49, 0.050, 0.058, True))


def pier():
    x, y = PIER
    s = Shape("pier", 2)
    for half, z0, z1, n in ((0.280, 0.0, 0.085, 0), (0.228, 0.085, 0.150, 1), (0.180, 0.150, 0.190, 0)):
        s.use(marble(n)).box((x, y, (z0 + z1) / 2), (2 * half, 2 * half, z1 - z0), 0.012)
    s.use(marble(0)).lathe([(0.165, 0.185), (0.160, 0.215), (0.142, 0.235), (0.128, 0.62), (0.145, 0.645), (0.170, 0.660), (0.170, 0.700)], 40, (x, y, 0))
    for i in range(16):  # a fluted shaft
        a = i * math.tau / 16
        s.use(marble(2)).tube([(x + 0.137 * math.cos(a), y + 0.137 * math.sin(a), 0.25), (x + 0.126 * math.cos(a), y + 0.126 * math.sin(a), 0.61)], 0.012, 6)
    s.use(gold()).lathe([(0.176, 0.690), (0.182, 0.705), (0.176, 0.722), (0.10, 0.745), (0.058, 0.79), (0.050, 0.84), (0.0, 0.84)], 40, (x, y, 0), close=False)
    # The fork's two arms, either side of the tube.
    across = Vector((-AIM.y, AIM.x, 0)).normalized()
    for side in (-1, 1):
        at = lambda out, z: (x + side * across.x * out, y + side * across.y * out, z)
        s.tube([at(0.0, 0.81), at(0.075, 0.835), at(0.130, 0.90), at(0.138, PIVOT)], [0.040, 0.038, 0.034, 0.032], 12)
        s.tube([at(0.10, PIVOT), at(0.172, PIVOT)], 0.052, 24)
        s.ball(at(0.178, PIVOT), 0.030, n=3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def tube():
    s = Shape("telescope", 3)
    glass = hue("#2a2358", second="#8f86d6", rough=0.08, worn=0, vary=0)
    enamel = hue("#e9e0f6", second="#fff8f0", rough=0.45, mottle=0.06, worn=0.35, vary=0)
    s.move((*PIER, PIVOT), AIM.to_track_quat("Z", "Y").to_euler())
    for z0, z1, r0, r1, gilt in TUBE:
        if gilt:
            s.use(gold()).lathe([(r0 - 0.03, z0), (r0, z0 + 0.008), (r1, z1 - 0.008), (r1 - 0.03, z1)], 48)
        else:
            s.use(enamel).lathe([(r0, z0), (r1, z1)], 48)
    s.use(glass).ball((0, 0, 1.03), 0.146, (1, 1, 0.18), 3)
    # Its finder, a small tube riding on the great one, and a focusing wheel.
    s.use(gold()).lathe([(0.020, -0.30), (0.026, -0.28), (0.026, 0.08), (0.034, 0.09), (0.034, 0.13)], 20, (0.0, -0.150, 0))
    for z in (-0.20, 0.02):
        s.tube([(0, -0.09, z), (0, -0.150, z)], 0.011, 8)
    s.lathe([(0.030, -0.012), (0.036, 0), (0.030, 0.012)], 18, (0.085, 0.0, -0.44))
    s.move()
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


X0, X1, Y0, Y1, TOP = 0.285, 1.010, 5.66, 6.14, 0.632


def beam(s, a, b, wide, n=0):
    """A squared beam from a to b."""
    a, b = Vector(a), Vector(b)
    way = b - a
    s.move((a + b) / 2, way.to_track_quat("X", "Z").to_euler())
    s.use(wood(n)).box((0, 0, 0), (way.length, wide, wide), 0.006)
    s.move()


def stand_by_it():
    s = Shape("stand", 4)
    for x in (X0 + 0.04, X1 - 0.04):
        for y in (Y0 + 0.03, Y1 - 0.03):
            beam(s, (x, y, 0), (x, y, TOP - 0.02), 0.046, 1)
    for y in (Y0 + 0.03, Y1 - 0.03):
        beam(s, (X0 + 0.04, y - 0.02, 0.10), (X1 - 0.04, y - 0.02, TOP - 0.14), 0.026)
        beam(s, (X1 - 0.04, y + 0.01, 0.10), (X0 + 0.04, y + 0.01, TOP - 0.14), 0.026)
    for i in range(8):  # its boards, front to back
        w = (X1 - X0 + 0.04) / 8
        s.use(wood(i % 2)).box((X0 - 0.02 + w * (i + 0.5), (Y0 + Y1) / 2, TOP - 0.018), (w - 0.006, Y1 - Y0 + 0.05, 0.036), 0.005, (0, 0, s.rnd.uniform(-0.006, 0.006)))
    beam(s, (X0 - 0.03, Y0 - 0.02, TOP - 0.060), (X1 + 0.03, Y0 - 0.02, TOP - 0.060), 0.050, 1)
    rail = 0.27
    for x in (X0 + 0.30, X0 + 0.50, X1 - 0.02):
        beam(s, (x, Y1 - 0.02, TOP), (x, Y1 - 0.02, TOP + rail), 0.028)
    beam(s, (X0 + 0.26, Y1 - 0.02, TOP + rail), (X1 + 0.02, Y1 - 0.02, TOP + rail), 0.036, 1)
    # Steps down its right end between two rails.
    foot = X1 + 0.37
    for y in (Y0 + 0.03, Y0 + 0.36):
        beam(s, (X1 + 0.01, y, TOP - 0.01), (foot, y, 0.012), 0.032, 1)
    for i in range(7):
        t = (i + 0.6) / 7
        s.use(wood(0)).box((X1 + (foot - X1) * t, Y0 + 0.195, TOP * (1 - t)), (0.10, 0.31, 0.022), 0.004)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def stand():
    pier()
    tube()
    stand_by_it()


