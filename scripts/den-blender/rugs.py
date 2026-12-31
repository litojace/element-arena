"""What the party stands on: a braided oval or a flat mat, in the shape the Lobby's own drawing gives it
(modeled/<den>.json, `rug`)."""
import math

import comickit  # noqa: F401
import kit
import materials as M
from kinds import LITTLE
from kit import TAU, Shape
from outlines import soft_rect
from room import EYE, FOCAL, HORIZON, floor

CORD = 0.075  # one braid's width, front and back


class Oval:
    """A circle on the floor, stretched across until its ends lie where the
    drawing's ellipse has them."""

    def __init__(self, ellipse):
        near, far = (FOCAL * EYE / (ellipse["y"] + side * ellipse["ry"] - HORIZON) for side in (1, -1))
        self.middle, self.round = (near + far) / 2, (far - near) / 2
        # How far across the eye sees a circle there, against the ellipse's own width.
        self.stretch = ellipse["rx"] / (FOCAL * self.round / math.sqrt(self.middle ** 2 - self.round ** 2))


def _rings(round_, bands):
    r, colours = round_ - CORD / 2, [c for c, n in bands for _ in range(n)]
    while r > CORD:
        yield r, colours.pop(0)
        r -= CORD


def _braid(s, oval, r, tone):
    """Strands laid over each other at a slant, round once."""
    n = max(8, round(TAU * r / 0.085))
    s.use(tone)
    for i in range(n):
        for side in (-1, 1):
            a = (i + 0.25 * side) * TAU / n
            q = r + side * CORD * 0.22
            along = math.atan2(math.cos(a), -oval.stretch * math.sin(a))
            s.move((oval.stretch * q * math.cos(a), oval.middle + q * math.sin(a), 0.014), (0, 0, along + side * 0.55), (0.062 * oval.stretch, 0.021, 0.013))
            s.ball((0, 0, 0), 1, n=1)
    s.move()


def braided(ellipse, bands, between):
    """`bands`: from the rim in, (colour, how many braids of it); `between`
    shows between the braids."""
    oval = Oval(ellipse)
    s = Shape("rug", 4)
    # Its edge under the rim's own colour.
    s.move((0, oval.middle, 0), (0, 0, 0), (oval.stretch, 1, 1))
    s.use(M.cloth(between)).lathe([(oval.round - 0.045, 0.001), (oval.round - 0.05, 0.010), (0.01, 0.010)], 96)
    s.move()
    for r, colour in _rings(oval.round, bands):
        _braid(s, oval, r, M.cloth(colour, mottle=0.10))
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


class Mat:
    """Straight sides, true to the floor: from row `far` to row `near`, and
    `rx` to each side at row `y`."""

    def __init__(self, place):
        self.back, self.front = floor(0, place["far"])[1], floor(0, place["near"])[1]
        self.half = place["rx"] / FOCAL * floor(0, place["y"])[1]
        self.middle, self.deep = (self.front + self.back) / 2, self.back - self.front

    def layer(self, s, inset, foot, top, hole=None, round_=0.10):
        """A sheet `inset` from the mat's rim, or a band as far in as `hole`."""
        rim = lambda k: soft_rect(2 * (self.half - k), self.deep - 2 * k, 0, self.middle, max(round_ - k, 0.01))
        out = rim(inset)
        n = len(out)
        if hole is None:
            return s.add([(x, y, z) for z in (top, foot) for x, y in out], [tuple(range(n)), *((i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n))])
        return s.add([(x, y, top) for ring in (out, rim(hole)) for x, y in ring], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)])


def rubber(place, rubber_, rib, stripe, ribs=46):
    """A mat of rubber with ribs that run toward us and a stripe round it."""
    mat = Mat(place)
    s = Shape("mat", 4)
    mat.layer(s.use(rubber_), 0.0, 0.001, 0.016)
    s.use(rib)
    for i in range(ribs):
        x = (i + 0.5 - ribs / 2) * 2 * (mat.half - 0.20) / ribs
        s.box((x, mat.middle, 0.018), (0.030, mat.deep - 0.40, 0.010), 0.003)
    mat.layer(s.use(stripe), 0.07, 0, 0.0172, hole=0.125)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
