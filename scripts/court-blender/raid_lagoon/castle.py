"""The castle: towers turned out of a bucket, walls patted flat between them,
battlements on both, and shells pressed in for windows."""
import math

import courtkit  # noqa: F401

from built import Built, at
from . import molded, plan
from . import palette as P

SHELLS = "#f5e6dc", "#f0cfc2", "#e9dcc6"


def tower(name, x, front, wide, high, teeth, seed):
    """A bucket's shape: wider at its foot, a rim's groove, and its rim on top."""
    r, y = wide / 2, front - wide / 2 * 0.65
    molded.turned(name, x, y, ((r * 1.16, 0), (r * 1.09, high * 0.05), (r * 1.03, high * 0.16), (r * 0.92, high * 0.74), (r * 0.90, high * 0.79),
                               (r * 1.00, high * 0.84), (r * 1.01, high * 0.94), (r * 0.95, high), (r * 0.60, high * 1.01), (0, high * 1.0)), seed, rim=high * 0.79)
    for k in range(teeth):
        a = math.tau * (k + 0.5) / teeth
        out = r * 0.80
        molded.tooth(f"{name}-{k}", x + out * math.cos(a), y - out * 0.65 * math.sin(a), a + math.pi / 2, math.tau * out / teeth * 0.60, r * 0.34,
                     high - 1, high + 9 + 0.06 * wide, seed * 20 + k)


def back_wall():
    w = plan.WALL
    middle = (w["back"] + w["front"]) / 2
    molded.bank("back", (-40, middle), (1640, middle), (w["front"] - w["back"]) / 0.65, w["high"], 11)
    step = w["merlon"] + w["gap"]
    for k in range(int(1680 / step)):
        x = -40 + k * step + w["merlon"] / 2
        if all(abs(x - t[0]) > t[2] / 2 + 4 for t in plan.TOWERS[:5]):
            molded.tooth(f"back-{k}", x, w["front"] - 12, 0, w["merlon"], 20, w["high"] - 1, w["high"] + w["tooth"], 300 + k)


def sides():
    """Two low walls patted smooth, a small tower out of the bucket now and then."""
    w, small = plan.SIDE, plan.TURRET
    for i, x in enumerate((-w["out"] - w["wide"] / 2, 1600 + w["out"] + w["wide"] / 2)):
        molded.bank(f"side-{i}", (x, 952), (x, -24), w["wide"], w["high"], 21 + i, patted=False)
        for k, front in enumerate(plan.TURRETS):
            tower(f"turret-{i}-{k}", x, front, small["wide"], small["high"], small["teeth"], 40 + 10 * i + k)


def curb():
    c = plan.CURB
    middle = (c["back"] + c["front"]) / 2
    molded.bank("curb", (-30, middle), (1630, middle), (c["front"] - c["back"]) / 0.65, c["high"], 31, patted=False)


def shell(s, x, front, up, wide, tone=SHELLS[0]):
    """A fan of a shell pressed into a wall that faces us."""
    s.use(P.shell(tone))
    foot = at(x, front + 1, up)
    for k in range(7):
        a = math.radians(-66 + 22 * k)
        tip = at(x + wide * math.sin(a), front + 2, up + wide * math.cos(a))
        s.tube([foot, tip], [0.01, wide / 100 * 0.20], 8)
    s.ball(foot, wide / 100 * 0.22)


def gate(s):
    """A door of driftwood sticks in the middle tower, small shells round it."""
    x, front, wide, high, _ = plan.TOWERS[2]
    face = front + 12.5
    for k in range(-3, 4):
        s.use(P.wood(("#9c744f", "#b08a62", "#8c6646")[k % 3]))
        top = 40 - 1.5 * k * k
        s.rod([(x + 7 * k, face - 0.35 * k * k, 0), (x + 7 * k, face - 5 - 0.35 * k * k, top)], 3.6)
    s.use(P.wood("#7d5a3e"))
    s.rod([(x - 24, face + 4, 16), (x + 24, face + 4, 17)], 2.2)
    for k in range(7):
        a = math.radians(-78 + 26 * k)
        shell(s, x + 31 * math.sin(a), face - 1, 21 + 27 * math.cos(a), 8, SHELLS[k % 3])


def windows(s):
    for i, (x, front, wide, high, _) in enumerate(plan.TOWERS[:5]):
        if i != 2:
            shell(s, x, front - 1, high * 0.38 if i in (0, 4) else 53, wide * 0.19, SHELLS[i % 3])
    shell(s, 800, plan.TOWERS[2][1] - 2, 64, 13)
    ends = [t[0] for t in plan.TOWERS[:5]]
    for a, b in zip(ends, ends[1:]):
        many = round((b - a) / 130)
        for k in range(1, many):
            shell(s, a + (b - a) * k / many, plan.WALL["front"] + 1, 11, 11 + 2 * (k % 2), SHELLS[k % 3])


def flag(s):
    """His green one, on the tallest tower."""
    x, front, wide, high, _ = plan.KEEP[-1]
    y = front - wide / 2 * 0.65
    s.use(P.wood())
    s.rod([(x, y, high - 4), (x, y, high + 46)], 2)
    s.use(P.flag())
    s.solid([(x + 2, y + 1, high + 24), (x + 34, y + 1, high + 30), (x + 36, y + 1, high + 44), (x + 2, y + 1, high + 45)],
            [(x + 2, y - 1, high + 24), (x + 34, y - 1, high + 30), (x + 36, y - 1, high + 44), (x + 2, y - 1, high + 45)])


def build():
    back_wall()
    for k, t in enumerate((*plan.KEEP, *plan.TOWERS)):
        tower(f"tower-{k}", *t, seed=k + 1)
    sides()
    curb()
    s = Built("castle")
    gate(s)
    windows(s)
    flag(s)
    s.done()
