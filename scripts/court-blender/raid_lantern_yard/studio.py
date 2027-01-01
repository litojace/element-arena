"""The calligrapher's studio along the back: paper screens with a lamp behind
them, a deep tiled eave, and the gate between its two wings."""
import math

import courtkit  # noqa: F401

from built import Built
from . import palette as P
from . import plan
from .shadows import SHADOWS


def step():
    s, b = Built("step"), plan.STEP
    for k in range(18):
        x = -70 + k * 97
        s.use(P.stone(k % 4 == 1)).block(x + 0.5, x + 96.5, b["back"], b["front"], 0, b["high"], 0.02)
    s.done()


def bay(s, paper, dusk, x0, x1, shadow):
    """One sliding screen: paper in a grid of thin laths, a board at its foot."""
    d = plan.SCREENS
    y, foot, top = d["front"], d["foot"], d["top"]
    board = foot + d["board"]
    s.use(P.wood(True)).block(x0 + 4, x1 - 4, y - 3, y + 1, foot, board, 0.006)
    paper.use(P.paper()).block(x0 + 4, x1 - 4, y - 5, y - 3.5, board, top, 0.001)
    dusk.use(P.shadow_on_paper())
    if shadow:
        SHADOWS[shadow](dusk, (x0 + x1) / 2, y - 3.2, board)
    s.use(P.wood())
    for n in range(1, 4):
        x = x0 + 4 + (x1 - x0 - 8) * n / 4
        s.block(x - (1.7 if n == 2 else 0.8), x + (1.7 if n == 2 else 0.8), y - 3, y, board, top, 0.002)
    for n in range(4):
        up = board + (top - board) * n / 4
        s.block(x0 + 4, x1 - 4, y - 3, y - 0.3, up - 0.9, up + 0.9, 0.002)


def eave(s, x0, x1, e=None):
    """A sloping roof of round tiles, their ends in a row toward us."""
    e = e or plan.EAVE
    s.use(P.wood()).block(x0, x1, e["back"], e["front"] - 6, e["low"] - 6, e["low"], 0.01)
    lie = [(x0, e["front"], e["low"]), (x1, e["front"], e["low"]), (x1, e["back"], e["high"]), (x0, e["back"], e["high"])]
    s.use(P.tile(2)).face(lie)
    s.block(x0, x1, e["front"] - 3, e["front"], e["low"] - 3, e["low"] + 1, 0.004)
    step = 15
    for k in range(int((x1 - x0) / step)):
        x = x0 + step * (k + 0.5)
        s.use(P.tile(k)).rod([(x, e["front"] + 2, e["low"] + 2), (x, e["back"], e["high"] + 2)], 4.0, 8)
        s.use(P.tile(1)).rod([(x, e["front"] + 2, e["low"] + 2), (x, e["front"] + 3.6, e["low"] + 1.4)], 5.0, 10)
    s.use(P.tile()).rod([(x0 - 4, e["back"], e["high"] + 6), (x1 + 4, e["back"], e["high"] + 6)], 8, 9)


def wing(name, x0, x1, shadows):
    d, s = plan.SCREENS, Built(name)
    paper, dusk = Built(f"{name}-paper"), Built(f"{name}-dusk")
    many = round((x1 - x0) / d["bay"])
    wide = (x1 - x0) / many
    for k in range(many):
        bay(s, paper, dusk, x0 + k * wide, x0 + (k + 1) * wide, shadows.get(k))
    s.use(P.wood())
    for k in range(many + 1):
        x = x0 + k * wide
        s.block(x - 4.5, x + 4.5, d["front"] - 5, d["front"] + 4, d["foot"], d["top"] + 4, 0.008)
    s.block(x0, x1, d["front"] - 4, d["front"] + 3, d["top"] - 1, d["top"] + 6, 0.008)
    eave(s, x0 - 8, x1 + 8)
    s.done()
    paper.done()
    dusk.done().visible_shadow = False


def pull(s, x, y, up):
    """A ring to pull the door by, hanging flat on it."""
    s.rod([(x + 6.5 * math.cos(t), y, up + 6.5 * math.sin(t)) for t in (math.tau * k / 20 for k in range(21))], 1.5, 6)


def gate():
    """Two dark leaves under a higher roof, a round moon of paper over both."""
    g, s = plan.GATE, Built("gate")
    x, half, y, tall = g["x"], g["half"], g["front"], g["tall"]
    s.use(P.plaster()).block(x - half, x + half, y - 30, y - 8, 8, tall, 0.01)
    for way in (-1, 1):
        s.use(P.wood()).block(*sorted((x + way * (half - 2), x + way * (half - 20))), y - 16, y, 8, tall, 0.015)
        s.use(P.stone(True)).block(*sorted((x + way * (half + 2), x + way * (half - 24))), y - 18, y + 4, 8, 20, 0.02)
        a, b = sorted((x + way * 2, x + way * 66))
        s.use(P.wood(True)).block(a, b, y - 10, y - 4, 10, 76, 0.01)
        s.use(P.wood())
        for up in (18, 44, 70):
            s.block(a, b, y - 4, y - 2.4, up - 2.5, up + 2.5, 0.004)
        s.use(P.gilt())
        for col in range(4):
            for up in (18, 44, 70):
                px = a + 8 + col * 16
                s.rod([(px, y - 2.6, up), (px, y - 0.6, up)], 2.3, 8)
        pull(s, x + way * 12, y - 0.5, 40)
    s.use(P.wood()).block(x - half + 18, x + half - 18, y - 12, y - 1, 77, 85, 0.01)
    eave(s, x - half - 26, x + half + 26, dict(front=y + 8, back=y - 56, low=tall, high=tall + 30))
    s.done()


def build():
    step()
    for k, ((x0, x1), shadows) in enumerate(zip(plan.HOUSE, plan.SHADOWS)):
        wing(f"wing-{k}", x0, x1, shadows)
    gate()
