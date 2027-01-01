"""Granny Maple's rocking chair at dawn, from its side, its back to our right:
all of it but the side near us (wish-wall-chair). `side` is that one, so
somebody can sit between the two. Shapes are the painter's (CHAIR,
scenery/paint/wish-wall.ts), in its box's own units."""
import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape, hue
from peaks_hours import DAWN

from .views import PANEL

BOX, FOOT = (1577, 364, 446, 460), 436   # where the picture is cut; the near rocker's lowest point in it
ROW = BOX[1] + FOOT
AWAY = PANEL.away_at(ROW)
K = AWAY / PANEL.focal
DEEP = 0.46                               # from the near side to the far one
TURNED = (30, 18)                         # it stands turned a little: its far side shows so much beyond, and above
RAIL = [(34 + 358 * t, (1 - t) ** 2 * 398 + 2 * t * (1 - t) * 474 + t * t * 392) for t in (i / 20 for i in range(21))]


class Bench:
    """Draws in the box's units, facing left, or right when mirrored."""

    def __init__(self, name, right):
        self.s, self.right = Shape(name, 7), right

    def at(self, x, y, deep):
        x += TURNED[0] * deep / DEEP
        x = BOX[2] - x if self.right else x
        return PANEL.spot(BOX[0] + x, AWAY)[0], AWAY + deep, (FOOT - y + TURNED[1] * deep / DEEP) * K

    def bar(self, points, wide, deep, to=None):
        self.s.tube([self.at(x, y, deep if to is None or i == 0 else to) for i, (x, y) in enumerate(points)], wide * K / 2, 12)
        for x, y in (points[0], points[-1]):
            self.s.ball(self.at(x, y, deep), wide * K / 2 * 1.02, n=2)

    def done(self):
        kit.stand(self.s.mesh(), (0, 0, 0), index=THING)


def turned_wood(colour, second):
    return hue(colour, second=second, mottle=0.16, grain=18, bump=0.25, worn=0.12, vary=0)


def side(b, deep):
    """A rocker, two legs, an arm; the front leg runs on up to hold the arm."""
    b.s.use(turned_wood("#c99255", "#b57c44"))
    b.bar(RAIL, 19, deep)
    b.bar([(116, 232), (112, 300), (106, 424)], 18, deep)
    b.bar([(298, 290), (322, 416)], 18, deep)
    b.bar([(92, 233), (160, 230), (250, 234), (342, 241)], 22, deep)


def middle(b):
    """The back, the seat and its two cushions, between the sides."""
    b.s.use(turned_wood("#b98049", "#a26c3c"))
    for deep in (0.05, DEEP - 0.05):
        b.bar([(326, 306), (352, 160), (380, 34)], 19, deep)
    for t in (0.22, 0.44, 0.66):
        x, y = 334 + 50 * t, 262 - 240 * t
        slab(b, (x, y), (7, 34), (0.06, DEEP - 0.06))
    b.s.use(turned_wood("#cf9a5e", "#b98049"))
    slab(b, (382, 30), (13, 36), (0.0, DEEP))
    slab(b, (210, 298), (232, 15), (0.02, DEEP - 0.02))
    for y, wide, colour, second in ((276, 214, "#96352c", "#ac463a"), (249, 194, "#6c4468", "#845a7e")):
        x0, _, z = b.at(206, y, DEEP / 2)
        b.s.use(hue(colour, second=second, mottle=0.12, grain=30, bump=0.25, worn=0.1, vary=0))
        b.s.box((x0, AWAY + DEEP / 2, z), (wide * K, DEEP - 0.07, 27 * K), 12 * K)


def slab(b, middle_, size, deep):
    x, _, z = b.at(*middle_, sum(deep) / 2)
    b.s.box((x, AWAY + sum(deep) / 2, z), (size[0] * K, deep[1] - deep[0], size[1] * K), 3.5 * K)


def whole(right):
    b = Bench("chair", right)
    side(b, DEEP)
    middle(b)
    b.done()


def near(right):
    b = Bench("chair-near", right)
    side(b, 0.0)
    b.done()


def build(camera, look_only=False):
    whole(right=False)
    DAWN.light()
    return camera
