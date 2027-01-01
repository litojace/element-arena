"""The low walls down both sides and toward us: plaster under a coping of dark
tiles, with capped piers. No lamp on any of them (court.py says why)."""
import courtkit  # noqa: F401

from built import Built, at
from . import palette as P
from . import plan


def coping(s, x0, x1, back, front, up, along):
    """Tiles over a wall's top: a ridge down its middle, ribs to both sides."""
    mx, my = (x0 + x1) / 2, (back + front) / 2
    s.use(P.tile())
    s.block(x0 - 3, x1 + 3, back - 2, front + 2, up, up + 4, 0.012)
    step, ends = 13, (back, front) if along else (x0, x1)
    for k in range(int((ends[1] - ends[0]) / step) + 1):
        t = ends[0] + 5 + k * step
        s.use(P.tile(k))
        if along:
            s.rod([(x0 - 5, t, up + 4), (mx, t, up + 10), (x1 + 5, t, up + 4)], 3.4)
        else:
            s.rod([(t, back - 3, up + 4), (t, my, up + 10), (t, front + 3, up + 4)], 3.4)
    s.use(P.tile(2))
    s.rod([(mx, back, up + 12), (mx, front, up + 12)] if along else [(x0, my, up + 12), (x1, my, up + 12)], 5.0)


def pier(s, x, front):
    p, half = plan.PIER, plan.PIER["wide"] / 2
    back = front - p["wide"] * 0.65
    s.use(P.stone(True)).block(x - half, x + half, back, front, 0, 8)
    s.use(P.plaster()).block(x - half + 4, x + half - 4, back + 3, front - 3, 7, p["high"])
    s.use(P.wood()).block(x - half + 1, x + half - 1, back + 1, front - 1, p["high"] - 5, p["high"])
    coping(s, x - half, x + half, back, front, p["high"], False)
    s.use(P.gilt()).ball(at(x, (back + front) / 2, p["high"] + 17), 0.05)


def build():
    w = plan.SIDE
    for i in (0, 1):
        s = Built(f"side-{i}")
        x0, x1 = (1600 + w["out"], 1600 + w["out"] + w["wide"]) if i else (-w["out"] - w["wide"], -w["out"])
        s.use(P.stone(True)).block(x0 - 2, x1 + 2, -20, 930, 0, 6)
        s.use(P.plaster()).block(x0 + 3, x1 - 3, -18, 928, 5, w["high"])
        coping(s, x0, x1, -18, 928, w["high"], True)
        for front in plan.PIERS:
            pier(s, (x0 + x1) / 2, front)
        s.done()
    c = plan.CURB
    s = Built("curb")
    for k in range(17):
        x = -14 + k * 96
        s.use(P.stone(k % 3 == 0)).block(x + 0.6, x + 95.4, c["back"], c["front"], 0, c["high"], 0.02)
    s.done()
