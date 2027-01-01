"""The hall: a coffered ceiling, the lintel with its brass covers, the carved
transom, paper screens between dark posts with one slid open, the alcove's
recess, and rush mats on the floor. Its places are modeled/dojo.json's."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND, LITTLE, PAVING, THING
from kit import Shape, hue
from pictures import places
from room import FOOT_ROW, MIDDLE, UNIT, WALL, across, on_wall, up
from woodwork import CEILING_FRONT, NEAR, SIDE, beams

from . import palette as P

_PLACES = places("dojo")
POSTS = [-533.0, *_PLACES["bays"]]
GARDEN, ALCOVE = _PLACES["garden"], _PLACES["alcove"]
BAYS = list(zip(POSTS, POSTS[1:]))
_bay = lambda opening: next(bay for bay in BAYS if bay[0] < opening["x0"] < bay[1])
ALCOVE_BAY, GARDEN_BAY = _bay(ALCOVE), _bay(GARDEN)
SCREEN_BAYS = [bay for bay in BAYS if bay != ALCOVE_BAY]
NATURAL_POST = ALCOVE_BAY[1]           # the alcove's own, a trunk left round
ALCOVE_DEEP = 0.75                     # how far it goes back
BEHIND, BEFORE = -4, 2                 # how far out a bay's two screens stand: they slide past each other
ALCOVE_FLOOR = up(ALCOVE["y1"])
CEILING, CEILING_ROW = up(70.0), 70.0
LINTEL = (112.0, 140.0)
WAVES = (140.0, 185.0)
SCREENS = (194.0, 436.0)
COFFER = 1.02                          # one panel, across and deep


def _board(s, u0, u1, r0, r1, near, far, chamfer=1.2):
    """A board on the wall between two places of the drawing, from `near` to
    `far` units out from it."""
    return s.box(((across(u0) + across(u1)) / 2, WALL - (near + far) / 2 * UNIT, (up(r0) + up(r1)) / 2), ((u1 - u0) * UNIT, abs(near - far) * UNIT, (r1 - r0) * UNIT), chamfer * UNIT)


def _back():
    """What stops the light behind the screens: all of the wall but its two
    openings."""
    s = Shape("wall-back").use(P.dark())
    left, right = MIDDLE - SIDE / UNIT, MIDDLE + SIDE / UNIT
    for u0, u1, r0, r1 in ((left, ALCOVE["x0"] - 8, 30, 460), (ALCOVE["x1"] + 8, GARDEN["x0"], 30, 460), (GARDEN["x1"], right, 30, 460),
                           (ALCOVE["x0"] - 8, ALCOVE["x1"] + 8, 30, ALCOVE["y0"]), (GARDEN["x0"], GARDEN["x1"], 30, GARDEN["y0"])):
        _board(s, u0, u1, r0, r1, -12, -7, 0)
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND)


def _screen(s, u0, u1, out):
    """One sliding screen: paper on its lattice over a wooden foot."""
    r0, r1 = SCREENS
    kick = 396.0
    s.use(P.shoji())
    _board(s, u0 + 2, u1 - 2, r0, kick, out - 3, out - 2, 0)
    s.use(P.cedar())
    for a, b in ((u0, u0 + 8), (u1 - 8, u1)):
        _board(s, a, b, r0, r1, out - 4, out + 5)
    for a, b in ((r0, r0 + 7), (kick - 4, kick + 5), (r1 - 7, r1)):
        _board(s, u0 + 8, u1 - 8, a, b, out - 4, out + 4)
    for k in range(1, 4):
        u = u0 + (u1 - u0) * k / 4
        _board(s, u - 1.5, u + 1.5, r0 + 7, kick - 4, out - 2, out + 1.5, 0.4)
    for k in range(1, 5):
        r = r0 + (kick - r0) * k / 5
        _board(s, u0 + 8, u1 - 8, r - 1.5, r + 1.5, out - 2, out + 1.8, 0.4)
    s.use(P.dark())
    _board(s, u0 + 7, u1 - 7, kick + 4, r1 - 6, out - 3, out - 1, 0)
    s.use(P.cedar())
    _board(s, u0 + 15, u1 - 15, kick + 11, r1 - 13, out - 2, out + 1.5, 1.5)


def screens():
    s = Shape("screens", 2)
    for a, b in SCREEN_BAYS:
        u0, u1 = a + 13, b - 13
        if (a, b) == GARDEN_BAY:  # one panel has slid behind its neighbour
            _screen(s, GARDEN["x1"], u1, BEFORE)
            # All that shows of the other is its stile.
            _board(s.use(P.cedar()), GARDEN["x1"] - 7, GARDEN["x1"] + 1, *SCREENS, BEHIND - 4, BEHIND + 5)
            continue
        mid = (u0 + u1) / 2
        _screen(s, u0, mid + 4, BEHIND)
        _screen(s, mid - 4, u1, BEFORE)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def _bamboo(s, u, lean, tall, foot, paper):
    """One stem's shade on the `paper`, its leaves hanging in threes from its
    joints."""
    thin = iter(paper - (0.05 + 0.02 * i) * UNIT for i in range(999))  # no two in one plane
    at = lambda t: (u + lean * t ** 1.6, foot - tall * t)
    for k in range(7):  # the stem, a gap at each joint
        a, b = at(k / 7), at((k + 0.93) / 7)
        half = 3.6 - 0.28 * k
        s.slab([(across(a[0] - half), up(a[1])), (across(a[0] + half), up(a[1])), (across(b[0] + half), up(b[1])), (across(b[0] - half), up(b[1]))], next(thin), paper)
    for k, side in ((3, 1), (4, -1), (5, 1), (6, -1), (7, 1), (7, -1)):
        x, r = at(min(k / 7, 0.985))
        x, r = x + side * 11, r - 3
        s.slab([(across(x - side * 11), up(r + 4.2)), (across(x - side * 11), up(r + 2.6)), (across(x), up(r - 0.8)), (across(x), up(r + 0.8))][::side], next(thin), paper)
        for turn, long in ((-0.05, 30), (-0.55, 34), (-1.10, 27)):  # drooping, as they do
            c, n = side * math.cos(turn), math.sin(turn)
            leaf = [(across(x + c * long * t - n * h), up(r - n * long * t - c * h)) for t, h in ((0, 0), (0.22, -2.7), (0.55, -2.5), (1, 0), (0.55, 2.5), (0.22, 2.7))]
            s.slab(leaf[::side], next(thin), paper)


def bamboo_shadows():
    """Bamboo outside, its shade on the paper between the lanterns and the
    furniture: which post it grows right of, how far, its lean and height."""
    s = Shape("bamboo-shade", 5).use(P.shadow_on_paper())
    foot = 391
    for post, aside, lean, tall, screen in (
            (-265, 40, 14, 186, BEHIND), (-265, 80, -8, 128, BEHIND), (3, 46, 16, 160, BEHIND), (3, 84, -6, 108, BEHIND),
            (271, 186, 12, 176, BEFORE), (271, 226, -10, 118, BEFORE), (1329, 50, 16, 180, BEHIND), (1329, 86, -6, 122, BEHIND),
            (1597, 44, 14, 168, BEHIND), (1865, 56, 14, 184, BEHIND), (1865, 92, -8, 120, BEHIND)):
        _bamboo(s, post + aside, lean, tall, foot, WALL - (screen - 2) * UNIT)
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND)


def posts():
    s = Shape("posts", 3)
    for u in POSTS:
        if u != NATURAL_POST:
            _board(s.use(P.post()), u - 14, u + 14, 72, 460, -8, 13, 2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = on_wall("natural-post", NATURAL_POST, 460, 4, out=3)
    rows = np.linspace(0, 350, 40)
    s.use(P.natural()).tube([(1.6 * math.sin(z / 70 + 0.6), 0, z) for z in rows], [14.5 + 0.5 * math.sin(z / 23) - z / 260 for z in rows], 28)
    for z, side in ((208, -4), (96, 5)):  # where two boughs once grew
        s.ball((side, -13, z), 1, (5, 4, 7), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def lintel():
    """A great beam at the wall's head, the lintel under it with a brass cover
    at every post, and the rails the screens run in."""
    left, right = MIDDLE - SIDE / UNIT, MIDDLE + SIDE / UNIT
    s = Shape("head-beam", 4).use(P.dark())
    _board(s, left, right, 40, LINTEL[0] + 2, -8, 22, 2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING).name = "ceiling-head-beam"
    s = Shape("lintel", 5).use(P.cedar())
    _board(s, left, right, *LINTEL, -8, 30, 2)
    s.use(P.dark())
    for a, b in SCREEN_BAYS:
        _board(s, a + 14, b - 14, WAVES[1], SCREENS[0], -8, 9)
    s.use(P.cedar())
    for u0, u1 in ((left, ALCOVE["x0"] - 4), (ALCOVE["x1"] + 28, right)):
        _board(s, u0, u1, SCREENS[1], 448, -8, 15, 1.5)
        _board(s, u0, u1, 448, FOOT_ROW + 1, -8, 21, 1.5)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = on_wall("covers", 0, 126, 6, out=30)
    for u in POSTS:
        for q, colour in ((9.0, P.brass()), (4.2, P.plain("#c18a34", metal=0.4, rough=0.35, worn=0))):
            s.use(colour).ball((u, 0, 0), q, (1, 0.45 if q > 5 else 1.15, 1), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def transom():
    """Waves cut through a board, paper behind it."""
    s = Shape("transom-paper").use(P.shoji())
    for a, b in SCREEN_BAYS:
        _board(s, a + 14, b - 14, WAVES[0] - 2, WAVES[1] + 2, -5, -4, 0)
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND)
    s = on_wall("waves", 0, 0, 7, out=0).use(P.cedar())
    for row in range(3):
        foot = WAVES[1] - 1 - row * 15
        for a, b in SCREEN_BAYS:
            n = round((b - a - 28) / 30)
            wide = (b - a - 28) / n
            for k in range(n + (row % 2)):
                mid = a + 14 + (k + (0 if row % 2 else 0.5)) * wide
                for q in (15.0, 8.0):
                    arc = [(mid + q * wide / 30 * math.cos(t), 0, -foot + q * math.sin(t)) for t in np.linspace(0, math.pi, 13)]
                    arc = [p for p in arc if a + 13 <= p[0] <= b - 13]
                    if len(arc) > 2:
                        s.tube(arc, 1.7, 6)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def alcove():
    """The recess: clay walls, a raised floor behind a lacquered sill."""
    # Its ceiling is up behind the lintel, so the back wall shows to the top.
    x0, x1, z0, z1 = across(ALCOVE["x0"]), across(ALCOVE["x1"]), ALCOVE_FLOOR, up(LINTEL[1] - 16)
    near, back, mid = WALL - 0.02, WALL + ALCOVE_DEEP, (across(ALCOVE["x0"]) + across(ALCOVE["x1"])) / 2
    s = Shape("alcove", 8).use(P.clay())
    s.box((mid, back + 0.05, (z0 + z1) / 2), (x1 - x0 + 0.2, 0.1, z1 - z0 + 0.2), 0)
    for x, way in ((x0, -1), (x1, 1)):
        s.box((x + way * 0.05, (near + back) / 2 + 0.03, (z0 + z1) / 2), (0.1, back - near, z1 - z0 + 0.2), 0)
    s.use(P.dark()).box((mid, (near + back) / 2, z1 + 0.05), (x1 - x0 + 0.2, back - near, 0.1), 0)
    s.use(P.cedar()).box((mid, (near + back) / 2, z0 - 0.03), (x1 - x0 + 0.2, back - near, 0.06), 0.002)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    s = Shape("alcove-trim", 9).use(P.dark())
    _board(s, ALCOVE["x0"] - 6, ALCOVE["x1"] + 4, ALCOVE["y0"] - 12, ALCOVE["y0"], -8, 8, 1.6)
    s.use(P.lacquer())
    _board(s, ALCOVE["x0"] - 6, ALCOVE["x1"] + 4, ALCOVE["y1"] - 1, FOOT_ROW + 1, -8, 16, 1.8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def coffers():
    """Panels let in above square battens that rest on the head beam."""
    s = Shape("coffers", 10)
    across_, deep = round(SIDE / COFFER), 0
    y = WALL + 0.02
    while y > CEILING_FRONT:
        for i in range(-across_, across_):
            s.use(P.coffer(i + deep)).box(((i + 0.5) * COFFER, y - COFFER / 2, CEILING + 0.12), (COFFER + 0.02, COFFER + 0.02, 0.04), 0)
        y -= COFFER
        deep += 1
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND).name = "ceiling-coffers"
    s = Shape("battens", 11).use(P.batten())
    for k in range(1, deep):
        s.box((0, WALL + 0.02 - k * COFFER, CEILING + 0.045), (2 * SIDE, 0.085, 0.10), 0.012)
    kit.stand(s.mesh(), (0, 0, 0), index=THING).name = "ceiling-battens"
    beams(CEILING + 0.045, [i * COFFER for i in range(-across_, across_ + 1)], 0.085, 0.10, lambda k: P.batten(True))


def rush_floor():
    """Mats two to one, laid toward us, a dark cloth down their long sides,
    their ends apart from row to row."""
    wide, long, hem = 1.02, 2.04, 0.045
    r = np.random.default_rng(6)
    s = Shape("floor", 12)
    s.use(hue("#5c5a3c", worn=0, vary=0)).box((0, (WALL + NEAR) / 2, -0.03), (2 * SIDE, WALL - NEAR + 0.4, 0.02), 0.001)
    n = round(SIDE / wide)
    for i in range(-n, n):
        y1 = WALL + 0.02 + (long / 2 if i % 2 else 0)
        while y1 > NEAR:
            y0, top = y1 - long, min(y1, WALL + 0.02)
            mid, deep = (y0 + top) / 2, top - y0 - 0.008
            s.move(((i + 0.5) * wide, mid, -0.01), (0, 0, math.pi / 2))
            s.use(P.rush(int(r.integers(2)))).box((0, 0, 0), (deep, wide - 2 * hem, 0.02), 0.002)
            s.use(P.border())
            for side in (-1, 1):
                s.box((0, side * (wide / 2 - hem / 2 - 0.002), 0.0008), (deep, hem - 0.004, 0.02), 0.002)
            y1 = y0
    s.move()
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND)


def build():
    for thing in (_back, screens, bamboo_shadows, posts, lintel, transom, alcove, coffers, rush_floor):
        thing()
