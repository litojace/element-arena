"""The toy box in the middle: the painted chest as it stands when it is up,
and the star hatch in the rug it comes out of and sinks into."""
import numpy as np

from kinds import GROUND

from . import felt as f
from . import palette as P
from .build import Toy

TALL, DEEP = 77.0, 44.5   # px up to the top of its lid, px down the floor
LID, RAIL, POST = 12.0, 8.0, 9.0
FRAME = 2.6               # px the hatch's frame stands over the wool


def _rosette(t, x, y, up, r):
    """A star on a cream plate in a gold ring, facing us."""
    t.use(P.brass()).disc(x, y, up, r, 2.0, 44)
    t.use(P.facing("#fbf0d8")).disc(x, y + 0.5, up, r * 0.87, 2.0, 44)
    t.use(P.paint(P.CORAL)).disc(x, y + 0.7, up, r * 0.78, 2.0, 44)
    t.use(P.facing("#fbf0d8")).disc(x, y + 0.9, up, r * 0.71, 2.0, 44)
    t.use(P.paint(P.BUTTER, glow=0.25)).front("star", x, y + 1.9, up - 0.3, r * 0.60, 2.2)


def _flat_rosette(t, x, y, up, r):
    """The same, lying on a lid."""
    for tone, k in ((P.brass(), 1.0), (P.coat("#fbf0d8"), 0.90), (P.paint(P.CORAL), 0.80), (P.coat("#fbf0d8"), 0.72)):
        up += 0.35
        t.use(tone).top(f.oval(x, y, r * k, n=56), up, 0.5, 0.5)
    t.use(P.paint(P.BUTTER)).top(f.put("star", x, y, r * 0.62), up + 0.4, 1.4, 1.2)


def chest(name, foot):
    x, y, w, h = foot
    x0, x1, near, mid = x + 1.0, x + w - 1.0, y + h - 1.5, x + w / 2
    back, under = near - DEEP, TALL - LID
    t = Toy(name)
    # Its body, in a maple frame: posts, a rail under the lid and one at the foot.
    t.use(P.paint(P.CORAL)).box(x0 + 3, x1 - 3, back + 2, near - 2.2, 2, under, 0.01)
    t.use(P.maple()).box(x0 + 0.6, x1 - 0.6, back, near - 0.6, 0, RAIL, 0.022)
    for a in (x0 + 0.6, x1 - 0.6 - POST):
        t.use(P.maple(P.MAPLE_LIT)).box(a, a + POST, near - 8, near - 0.2, 0.4, under, 0.022)
        # Brass corners at the foot.
        t.use(P.brass()).box(a - 0.3, a + POST + 0.3, near - 7, near + 0.2, 0, 6.2, 0.016)
    # Dots on the paint, in even rows about its middle.
    t.use(P.facing("#f6cdb9", glow=0.20))
    for row, up in enumerate((16, 26.5, 37, 47.5)):
        for k in range(-4, 5):
            a = mid + (k + (row % 2) / 2) * 11.5
            if abs(a - mid) < w / 2 - POST - 6 and np.hypot(a - mid, (up - 33) / 0.76) > 27:
                t.disc(a, near - 1.6, up, 1.9, 1.0, 12)
    _rosette(t, mid, near - 1.6, 33, 24)
    # A scalloped cloth under the lid's edge.
    t.use(P.coat(P.TEAL_DARK))
    n = 10
    for k in range(n):
        a = x0 + POST + 2 + (k + 0.5) * (w - 2 * POST - 6) / n
        t.disc(a, near - 1.2, under + 0.5, 5.1, 1.2, 20)
    # The lid: a thick teal board with a paler field and the star on it.
    t.use(P.coat(P.TEAL)).box(x0, x1, back - 0.4, near + 0.4, under, TALL - 2.0, 0.04)
    t.use(P.coat(P.TEAL_LIT)).box(x0 + 5, x1 - 5, back + 3.5, near - 3.5, TALL - 4, TALL - 1.2, 0.02)
    _flat_rosette(t, mid, (back + near) / 2, TALL - 1.6, 28)
    for sx in (x0 + 11, x1 - 11):
        for sy in (back + 7, near - 7.5):
            t.use(P.brass()).ball(sx, sy, TALL - 1.0, 2.4, (1, 1, 0.5))
    # The latch over its front edge.
    t.use(P.brass()).box(mid - 7, mid + 7, near - 1, near + 1.2, under - 5, TALL - 3.5, 0.02)
    t.use(P.coat("#5c431d")).disc(mid, near + 1.5, under + 1.4, 2.2, 1.0, 16)
    # The crank a jack-in-the-box is wound by.
    up, arm = 30, near - DEEP * 0.45
    t.use(P.brass()).rod([(x1 - 3, arm, up), (x1 + 4.6, arm, up)], 1.9, 10)
    t.rod([(x1 + 4.4, arm, up - 1), (x1 + 4.4, arm, up + 13)], 1.7, 10)
    t.use(P.paint(P.CORAL)).ball(x1 + 5.0, arm, up + 14.5, 3.9)
    return t.stand()


def hatch(rect, low):
    """The lid of the well the box stands in, level with the rug: a maple frame
    let into the wool, a teal board in it and the same star. Round it runs a
    dark groove, right on the solid edge: the client's gold line that warns of
    the box rising lies there (drawArenaLive), and gold shows on dark."""
    x, w, h = (rect[k] for k in "xwh")
    board = low + FRAME
    # What lies this high is seen so much higher: laid lower by as much, the
    # hatch is seen right on the box's footprint.
    y = rect["y"] + board - 1
    mid, near = (x + w / 2, y + h / 2), y + h
    t = Toy("hatch")
    frame = lambda d, r: f.rounded(x + d, y + d * 0.65, x + w - d, near - d * 0.65, r, 6)
    t.use(P.coat(P.WELL, worn=0)).top(frame(-3, 13), low, 1.7, 0.5)
    t.use(P.maple()).top(frame(3, 10), low, FRAME, 1.2)
    t.use(P.coat(P.SEAM, worn=0)).top(frame(12.5, 6), board - 0.5, 0.7, 0.2)
    t.use(P.coat(P.TEAL)).top(frame(14, 5), board - 0.5, 1.7, 1.8)
    t.use(P.coat(P.TEAL_LIT)).top(frame(21, 3), board + 0.9, 0.9, 1.2)
    _flat_rosette(t, *mid, board + 1.4, 36)
    for sx in (x + 8, x + w - 8):
        for sy in (y + 5.6, near - 5.6):
            t.use(P.brass()).top(f.oval(sx, sy, 2.6, n=16), board - 0.2, 0.8, 0.8)
    # The notch a finger lifts it by.
    t.use(P.coat("#3f6f73", worn=0)).top(f.oval(mid[0], near - 12, 9, 2.6, 24), board + 1.0, 0.9, 0.2)
    t.stand(GROUND)
