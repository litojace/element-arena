"""The low walls down both sides and toward us: plaster under a coping of dark
tiles, with capped piers. Small lamps stand on some: outside the floor, where
light is the game's alone (court.py)."""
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


def lamp(s, x, y, up, size=1.0):
    """A paper lamp in a wooden frame under a little tiled cap."""
    half, tall = 9 * size, 20 * size
    s.use(P.wood()).block(x - half - 1, x + half + 1, y - half, y + half, up, up + 3)
    s.use(P.lamp()).block(x - half + 1, x + half - 1, y - half + 2, y + half - 1, up + 3, up + tall)
    s.use(P.wood())
    for side in (-1, 1):
        s.rod([at(x + side * half, y + half, up + 2), at(x + side * half, y + half, up + tall)], 1.6, 6)
    s.use(P.tile()).block(x - half - 4, x + half + 4, y - half - 3, y + half + 3, up + tall, up + tall + 4)
    s.use(P.ridge()).block(x - half + 2, x + half - 2, y - half + 3, y + half - 3, up + tall + 4, up + tall + 8)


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
            x = (x0 + x1) / 2 + (1 if i else -1) * plan.PIER["off"]
            pier(s, x, front)
            if front in plan.LAMP_PIERS:
                lamp(s, x, front - 14, plan.PIER["high"] + 12, 1.2)
        s.done()
    c = plan.CURB
    s = Built("curb")
    for k in range(17):
        x = -14 + k * 96
        s.use(P.stone(k % 3 == 0)).block(x + 0.6, x + 95.4, c["back"], c["front"], 0, c["high"], 0.02)
    for x in plan.FRONT_LAMPS:
        s.use(P.wood()).block(x - 15, x + 15, c["front"] - 17, c["front"] - 1, c["high"], c["high"] + 3)
        s.use(P.lamp()).block(x - 11, x + 11, c["front"] - 14, c["front"] - 4, c["high"] + 2, c["high"] + 5)
    s.done()
