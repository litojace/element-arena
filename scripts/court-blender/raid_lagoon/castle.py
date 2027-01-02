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
    molded.turned(name, x, y, ((r * 1.12, 0), (r * 1.06, high * 0.05), (r * 1.01, high * 0.13), (r * 0.95, high * 0.145), (r * 0.99, high * 0.17),
                               (r * 0.91, high * 0.74), (r * 0.88, high * 0.78), (r * 1.00, high * 0.81), (r * 1.01, high * 0.88), (r * 0.965, high * 0.895),
                               (r * 1.01, high * 0.91), (r * 1.00, high * 0.985), (r * 0.96, high), (r * 0.66, high), (r * 0.60, high * 0.95), (0, high * 0.95)),
                   seed, rim=high * 0.79, ribs=2 * round(wide / 9))
    for k in range(teeth):
        a = math.tau * (k + 0.5) / teeth
        out = r * 0.80
        molded.tooth(f"{name}-{k}", x + out * math.cos(a), y - out * 0.65 * math.sin(a), a + math.pi / 2, math.tau * out / teeth * 0.64, r * 0.30,
                     high - 1, high + 8 + 0.07 * wide, seed * 20 + k)


def back_wall():
    w = plan.WALL
    middle = (w["back"] + w["front"]) / 2
    molded.bank("back", (-40, middle), (1640, middle), (w["front"] - w["back"]) / 0.65, w["high"], 11, bricked=True)
    step = w["merlon"] + w["gap"]
    for k in range(int(1680 / step)):
        x = -40 + k * step + w["merlon"] / 2
        if all(abs(x - t[0]) > t[2] / 2 + 4 for t in plan.TOWERS[:5]):
            molded.tooth(f"back-{k}", x, w["front"] - 11, 0, w["merlon"], 18, w["high"] - 1, w["high"] + w["tooth"], 300 + k)


def sides():
    """Two low walls patted smooth, a small tower out of the bucket now and then."""
    w, small = plan.SIDE, plan.TURRET
    for i, x in enumerate((-w["out"] - w["wide"] / 2, 1600 + w["out"] + w["wide"] / 2)):
        molded.bank(f"side-{i}", (x, 952), (x, -24), w["wide"], w["high"], 21 + i, walked=True)
        outer = x + (w["wide"] / 2 - 9) * (1 if i else -1)
        for k in range(int(900 / w["step"]) + 1):
            y = 22 + k * w["step"]
            if all(y > front + 12 or y < front - small["high"] - 2 for front in plan.TURRETS):
                molded.tooth(f"side-{i}-{k}", outer, y, math.pi / 2, w["merlon"], 13, w["high"] - 1, w["high"] + w["tooth"], 500 + 40 * i + k)
        for k, front in enumerate(plan.TURRETS):
            tower(f"turret-{i}-{k}", x, front, small["wide"], small["high"], small["teeth"], 40 + 10 * i + k)


def curb():
    c = plan.CURB
    middle = (c["back"] + c["front"]) / 2
    molded.bank("curb", (-30, middle), (1630, middle), (c["front"] - c["back"]) / 0.65, c["high"], 31)


def shell(s, x, front, up, wide, tone=SHELLS[0]):
    """A fan of a shell pressed into a wall that faces us."""
    s.use(P.shell(tone))
    foot = at(x, front - 1.5, up)
    for k in range(7):
        a = math.radians(-66 + 22 * k)
        tip = at(x + wide * math.sin(a), front - 1.5, up + wide * math.cos(a))
        s.tube([foot, tip], [0.01, wide / 100 * 0.20], 8)
    s.ball(foot, wide / 100 * 0.22)


def gate(s):
    """A wide door of driftwood sticks in the middle tower, shells round it."""
    x, front, *_ = plan.TOWERS[2]
    face = front + 12.5
    for k in range(-3, 4):
        s.use(P.wood(("#b98d60", "#caa274", "#a67c54")[k % 3]))
        s.rod([(x + 9.4 * k, face - 0.3 * k * k, 0), (x + 9.4 * k, face - 5 - 0.3 * k * k, 41 - 1.3 * k * k)], 4.4)
    s.use(P.wood("#8a6544"))
    for up in (11, 24):
        s.rod([(x - 31, face + 3, up), (x + 31, face + 3, up + 1)], 2.3)
    for k in range(7):
        a = math.radians(-78 + 26 * k)
        shell(s, x + 41 * math.sin(a), face - 1, 19 + 31 * math.cos(a), 10.5, SHELLS[k % 3])


def window(s, x, front, up, wide, high):
    """A dark arch with a rim of sand round it."""
    half, y = wide / 2, front + 1.6
    arch = [(half * math.cos(a), high - half + half * math.sin(a)) for a in (math.pi * k / 8 for k in range(9))]
    line = [(half, 0), *arch, (-half, 0)]
    s.use(P.dark())
    s.face([(x + a, y, up + b) for a, b in line])
    s.use(P.sand())
    s.rod([(x + 1.12 * a, y + 0.6, up + b * 1.06) for a, b in line], 1.5)
    s.rod([(x - half - 2.5, y + 1.2, up - 0.5), (x + half + 2.5, y + 1.2, up - 0.5)], 1.7)


def windows(s):
    for x, front, wide, high, _ in (*plan.KEEP[:2], plan.KEEP[3]):
        window(s, x, front - wide * 0.02, high * 0.42, wide * 0.20, high * 0.24)
    for i, (x, front, wide, high, _) in enumerate(plan.TOWERS[:5]):
        if i != 2:
            low = high * 0.26 if i in (0, 4) else 46
            window(s, x, front, low, 13, 17)
    for side in (-36, 36):
        window(s, 800 + side, plan.TOWERS[2][1] - 9, 50, 12, 18)
    shell(s, 800, plan.TOWERS[2][1], 54, 20)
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
    flag(s)
    s.done()
    # What is pressed into a wall lies in it: the sun throws no shade of it on
    # the floor, which would lie loose at the wall's foot.
    for name, press in (("gate", gate), ("windows", windows)):
        s = Built(name)
        press(s)
        s.done().visible_shadow = False
