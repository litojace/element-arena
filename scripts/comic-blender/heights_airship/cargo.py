"""What stands about on the deck: a barrel, crates, the coil you sleep on, the
mast with its yard and lamp."""
import math

import trailkit  # noqa: F401
import kit
import things
from heights import palette as P
from heights.props import glow, wood
from kinds import THING
from kit import Shape
from lantern_yard.lamps import glow as shine
from things import gold, rope


def crate(x, y, wide, tall, deep, seed):
    """Its left near foot there."""
    o = kit.stand(things.crate(seed, "#a5798a", 1.0), (x + wide / 2, y + deep / 2, 0), index=THING)
    o.scale = (wide, deep, tall)


def barrel(x, y, tall, seed):
    kit.stand(things.barrel(seed, "#a4747c"), (x, y, 0), tall / 0.36, 0.3, THING)


def coil(x, y, r, deep, high=4):
    """Rope laid down turn on turn, `r` its half width, `deep` its half depth;
    its loose end along the deck."""
    thick = 0.062 * r
    s = Shape("rope-coil", 6).use(rope(P.BUTTER))
    ring = lambda k, z, turn=0.0: [(x + r * k * math.cos(a), y + deep * k * math.sin(a), z) for a in (turn + i * math.tau / 72 for i in range(73))]
    for n in range(high):
        s.tube(ring(1.0 - 0.012 * (n % 2), thick * (1 + 1.75 * n)), thick, 12)
    for i, k in enumerate((0.86, 0.72, 0.58, 0.44)):
        for n in range(high - 1):
            s.tube(ring(k, thick * (1 + 1.75 * n)), thick, 10)
    end = [(x + r * (0.2 + 1.25 * t), y - deep * (1.0 - 0.72 * t) - 0.2 * thick, thick * (1.0 + 1.2 * max(0.0, 0.25 - t))) for t in (i / 40 for i in range(41))]
    s.tube([(a, b - 0.06 * deep * math.sin(6 * i / 40), c) for i, (a, b, c) in enumerate(end)], thick, 12)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def mast(x, y, up, yard_up, port, bow):
    """A pole with a gold foot and head, a yard near its top (a sleeper hangs
    from it), and a lamp on an arm away from the bow."""
    s, r = Shape("mast", 7), 0.075
    s.use(wood(0)).lathe([(1.3 * r, 0), (1.3 * r, 0.05), (r, 0.09), (0.95 * r, 0.5 * up), (0.74 * r, up)], 28, (x, y, 0))
    s.use(gold()).lathe([(1.05 * r, 0.10), (1.35 * r, 0.115), (1.35 * r, 0.165), (1.05 * r, 0.18)], 28, (x, y, 0), close=False)
    s.lathe([(0.80 * r, up - 0.03), (1.05 * r, up), (0.7 * r, up + 0.03)], 24, (x, y, 0), close=False)
    s.ball((x, y, up + 0.095), 1.15 * r, n=4)
    s.use(wood(1)).tube([(x - port, y - r, yard_up), (x, y - r, yard_up), (x + bow, y - r, yard_up)], [0.032, 0.040, 0.030], 14)
    s.use(gold())
    for a, b in ((x - port - 0.015, x - port + 0.05), (x + bow - 0.05, x + bow + 0.015)):
        s.tube([(a, y - r, yard_up), (b, y - r, yard_up)], 0.045, 16)
    s.use(rope(P.BUTTER))
    for d in (-0.05, 0.0, 0.05):
        s.tube([(x + d + 0.052 * math.sin(a) * 0.3, y - r * 0.4 + 0.115 * math.cos(a), yard_up + 0.062 * math.sin(a)) for a in (i * math.tau / 24 for i in range(25))], 0.018, 8)
    arm, lx = 1.55, x - 0.30
    s.use(gold()).tube([(x, y, arm - 0.10), (x - 0.12, y, arm), (lx, y, arm), (lx, y, arm - 0.05)], 0.018, 8)
    s.lathe([(0.10, 0.0), (0.11, 0.02), (0.03, 0.07), (0.015, 0.10)], 20, (lx, y, arm - 0.13))
    s.lathe([(0.095, 0.0), (0.105, 0.02), (0.085, 0.04)], 20, (lx, y, arm - 0.40))
    s.use(glow(P.GLOW, 1.5)).lathe([(0.075, 0.0), (0.088, 0.11), (0.075, 0.23)], 20, (lx, y, arm - 0.36))
    s.use(gold())
    for i in range(6):
        a = i * math.tau / 6 + 0.3
        s.tube([(lx + 0.098 * math.cos(a), y + 0.098 * math.sin(a), z) for z in (arm - 0.38, arm - 0.12)], 0.007, 5)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    shine((lx, y - 0.25, arm - 0.25), 6.0, "#ffc070", 0.06)


def lashing(x, y, z, thick=0.03):
    """Turns of rope round a rail that runs along x."""
    s = Shape("lashing", 8).use(rope(P.BUTTER))
    for i in range(5):
        s.tube([(x + (i - 2) * 1.8 * thick, y + 0.135 * math.cos(a), z - 0.055 + 0.105 * math.sin(a)) for a in (j * math.tau / 20 for j in range(21))], thick, 8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
