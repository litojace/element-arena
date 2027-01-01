"""The low walls down both sides and toward us: plaster under a coping of dark
tiles, with capped piers. No lamp on any of them (court.py says why)."""
import courtkit  # noqa: F401

from built import Built, at
from . import palette as P
from . import plan


def coping(s, x0, x1, back, front, up, along):
    """A little roof on a wall: a broad ridge, tiles falling to both sides of
    it, in one tone, so that it reads as a roof and not as rungs."""
    mx, my, top = (x0 + x1) / 2, (back + front) / 2, up + 11
    over = 5
    a, b, c, d = x0 - over, x1 + over, back - 3, front + 3
    s.use(P.tile())
    if along:
        s.face([(a, d, up), (mx, d, top), (mx, c, top), (a, c, up)])
        s.face([(mx, d, top), (b, d, up), (b, c, up), (mx, c, top)])
        for k in range(int((d - c) / 10)):
            t = c + 5 + k * 10
            s.rod([(a, t, up + 0.4), (mx, t, top + 0.4)], 1.5, 6)
            s.rod([(mx, t, top + 0.4), (b, t, up + 0.4)], 1.5, 6)
    else:
        s.face([(a, d, up), (b, d, up), (b, my, top), (a, my, top)])
        s.face([(a, my, top), (b, my, top), (b, c, up), (a, c, up)])
        for k in range(int((b - a) / 10)):
            t = a + 5 + k * 10
            s.rod([(t, d, up + 0.4), (t, my, top + 0.4)], 1.5, 6)
    s.use(P.ridge())
    s.rod([(mx, c, top + 2), (mx, d, top + 2)] if along else [(a, my, top + 2), (b, my, top + 2)], 5.5, 10)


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
        # Its face leans toward the floor, or we would never see it from above.
        foot = (x0 - w["foot"], x0) if i else (x1, x1 + w["foot"])
        low, high = ((0, w["high"]) if i else (w["high"], 0))
        s.use(P.plaster(shaded=True)).face([(foot[0], 928, low), (foot[1], 928, high), (foot[1], -18, high), (foot[0], -18, low)])
        coping(s, x0, x1, -18, 928, w["high"], True)
        for front in plan.PIERS:
            pier(s, (x0 + x1) / 2 + (1 if i else -1) * plan.PIER["off"], front)
        s.done()
    c = plan.CURB
    s = Built("curb")
    for k in range(17):
        x = -14 + k * 96
        s.use(P.stone(k % 3 == 0)).block(x + 0.6, x + 95.4, c["back"], c["front"], 0, c["high"], 0.02)
    s.done()
