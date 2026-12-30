"""The Tide Idol: a smiling stone crab with a castle on its head, on a mossy
stepped pyramid with a stair up its middle."""
import math

from kit import TAU, Shape, hue

from . import palette as P
from .stonework import ruin

TIERS, RISE = 6, 0.165
WIDE, DEEP = 4.55, 3.0


def pale():
    return hue("#efeed6", second="#dcdcbc", mottle=0.08, worn=0.3)


def carved():
    return hue("#4f5a50", second="#3d463f", mottle=0.08, worn=0.1)


def idol():
    s = Shape("idol")
    pyramid(s)
    crab(s, (0, 0.35, TIERS * RISE))
    return s.mesh()


def pyramid(s):
    for t in range(TIERS):
        w, d, z = WIDE - t * 0.50, DEEP - t * 0.36, (t + 0.5) * RISE
        s.use(ruin(1)).box((0, 0.2, z), (w - 0.06, d - 0.06, RISE), 0.01)
        for face, long in ((0, w), (1, d), (3, d)):
            n = max(3, round(long / 0.42))
            for i in range(n):
                u = ((i + 0.5) / n - 0.5) * long
                x, y = {0: (u, -d / 2 + 0.12), 1: (w / 2 - 0.12, u), 3: (-w / 2 + 0.12, u)}[face]
                s.use(ruin(s.rnd.randrange(2)))
                size = (long / n - 0.012, 0.26, RISE - 0.008) if face == 0 else (0.26, long / n - 0.012, RISE - 0.008)
                s.box((x, y + 0.2, z + s.rnd.uniform(-0.004, 0.004)), size, 0.02)
    steps = TIERS * 2
    y0, y1 = 0.2 - DEEP / 2 - 0.16, 0.2 - (DEEP - (TIERS - 1) * 0.36) / 2 + 0.12
    for k in range(steps):
        y = y0 + (y1 - y0) * k / (steps - 1)
        s.use(hue(P.RUIN_LIT, second=P.RUIN, moss=P.MOSS, mossy=0.15, mottle=0.12, worn=0.5))
        s.box((0, y + 0.14, (k + 1) * RISE / 2 - 0.10), (0.86, 0.30, 0.20), 0.014)
    for sx in (-1, 1):
        for k in range(TIERS):
            y = y0 + (y1 - y0) * (k + 0.35) / TIERS
            s.use(ruin(k)).box((sx * 0.53, y + 0.10, (k + 0.62) * RISE), (0.17, 0.36, RISE * 1.55), 0.02)


def crab(s, at):
    x0, y0, z0 = at
    A, B, H = 0.90, 0.66, 0.70
    stone = hue("#aeb39a", second="#8c9684", moss=P.MOSS, mossy=0.45, mottle=0.2, grain=12, bump=0.5, worn=0.35)

    def skin(az, el, out=0.0):
        """A point of the shell: degrees round from the front, and up."""
        a, e = math.radians(az), math.radians(el)
        k = 1 + out
        return (x0 + A * k * math.cos(e) * math.sin(a), y0 - B * k * math.cos(e) * math.cos(a), z0 + 0.10 + H * k * math.sin(e))

    s.use(ruin(0)).box((x0, y0, z0 + 0.04), (1.72, 1.10, 0.10), 0.02)
    s.use(stone).ball((x0, y0, z0 + 0.10), 1, (A, B, H), 5, 0.035)
    # its legs, folded at its sides
    for sx in (-1, 1):
        for i in range(3):
            y = y0 - 0.34 + i * 0.26
            s.tube([(x0 + sx * 0.70, y, z0 + 0.24), (x0 + sx * (1.02 + 0.03 * i), y - 0.06, z0 + 0.27), (x0 + sx * (1.13 + 0.03 * i), y - 0.10, z0 + 0.03)], [0.085, 0.075, 0.035], 8)
    for sx in (-1, 1):
        eye(s, skin, sx)
        claw(s, stone, x0 + sx * 1.03, y0 - 0.16, z0, sx)
    # the smile and its two dimples
    s.use(carved())
    s.tube([skin(a, 13 + 9.5 * (a / 17) ** 2, 0.012) for a in range(-17, 18, 2)], 0.021, 6)
    keep(s, x0, y0, z0 + 0.72)
    s.use(hue("#fdfbf2", second="#d9ecf2", rough=0.15, mottle=0.03, worn=0, glow=0.10)).ball((x0, y0 - 0.44, z0 + 0.80), 0.135, n=4)
    s.use(hue("#e0b95a", rough=0.4, metal=0.4)).lathe([(0.10, 0.0), (0.135, 0.03), (0.12, 0.07)], 24, (x0, y0 - 0.43, z0 + 0.655), close=False)


def eye(s, skin, sx):
    from mathutils import Vector
    at = Vector(skin(sx * 23, 34))
    out = (Vector(skin(sx * 23, 34, 0.2)) - at).normalized()
    out = (out + Vector((0, -0.7, 0.05))).normalized()
    side = out.cross(Vector((0, 0, 1))).normalized()
    up = side.cross(out)

    def disc(r0, r1, d0, d1, material, dx=0.0, dz=0.0, n=28):
        s.use(material)
        mid = at + side * dx + up * dz
        ring = lambda r, d: [mid + out * d + (side * math.cos(i * TAU / n) + up * math.sin(i * TAU / n)) * r for i in range(n + 1)]
        s.sheet([ring(r0, d0), ring(r1, d1), ring(r1 * 0.6, d1 + 0.012), ring(0.001, d1 + 0.016)][::-1])

    disc(0.185, 0.165, -0.10, 0.012, ruin(1))
    disc(0.150, 0.140, -0.02, 0.020, pale())
    disc(0.088, 0.082, 0.0, 0.040, hue("#7f9a86", second="#5d7a6c", mottle=0.1, worn=0))
    disc(0.052, 0.048, 0.0, 0.056, carved())
    disc(0.022, 0.018, 0.0, 0.072, pale(), dx=0.026, dz=0.034, n=12)
    s.use(carved())
    s.tube([skin(sx * a, e, 0.03) for a, e in ((10, 59), (17, 64), (25, 64), (33, 57))], [0.018, 0.030, 0.030, 0.014], 7)


def claw(s, stone, x, y, z, sx):
    """A raised claw: a thick arm, a round palm, two curved fingers."""
    s.use(stone)
    s.tube([(x - sx * 0.30, y + 0.05, z + 0.24), (x + sx * 0.02, y - 0.04, z + 0.27), (x + sx * 0.12, y - 0.04, z + 0.50)], [0.12, 0.125, 0.12], 12)
    mid, up, r = x + sx * 0.12, z + 0.88, 0.20
    s.ball((mid, y - 0.04, z + 0.68), 0.235, (1.06, 0.66, 0.86), 4, 0.05)
    for start, end, thick in ((-58, 78, 0.135), (236, 118, 0.105)):
        N = 11
        arc = [math.radians(start + (end - start) * i / (N - 1)) for i in range(N)]
        s.tube([(mid + sx * r * math.cos(a), y - 0.04, up + r * 1.12 * math.sin(a)) for a in arc], [thick * (1 - (i / (N - 1)) ** 2.2) + 0.006 for i in range(N)], 12)
    s.use(carved()).tube([(mid + sx * 0.13 * math.cos(a), y - 0.196, z + 0.70 + 0.07 * math.sin(a)) for a in [math.pi * (1.12 + 0.095 * i) for i in range(9)]], 0.011, 5)


def tower(s, x, y, z, w, h, teeth):
    s.use(hue("#c0bb9c", second=P.RUIN_LIT, blocks=(0.15, 0.095, "#6e735c", 0), moss=P.MOSS, mossy=0.35, mottle=0.16, worn=0.45))
    s.box((x, y, z + h / 2), (w, w * 0.8, h), 0.014)
    s.use(ruin(0)).box((x, y, z + h + 0.02), (w + 0.05, w * 0.8 + 0.05, 0.05), 0.012)
    for i in range(teeth):
        u = (i / (teeth - 1) - 0.5) * (w - 0.04)
        for v in (-1, 1):
            s.box((x + u, y + v * (w * 0.4 - 0.02), z + h + 0.085), (w / teeth * 0.62, 0.075, 0.09), 0.012)


def keep(s, x, y, z):
    tower(s, x - 0.40, y + 0.02, z - 0.16, 0.27, 0.36, 3)
    tower(s, x + 0.40, y + 0.02, z - 0.16, 0.27, 0.27, 3)
    tower(s, x, y + 0.05, z - 0.12, 0.46, 0.62, 4)
    s.use(carved())
    arch = [(x - 0.065, z + 0.30), (x + 0.065, z + 0.30)] + [(x + 0.065 * math.cos(a), z + 0.40 + 0.065 * math.sin(a)) for a in [i * math.pi / 8 for i in range(9)]]
    s.slab(arch, y + 0.05 - 0.192, y - 0.1)
