"""The two houses behind the boardwalk, on their stilts: the bakery under its
tiles and awning, the boat of the great wave still on its roof, and a
neighbour in pale boards. The trail map's houses (trail-blender/houses.py) at
the comic's own size.
"""
import math

import trailkit  # noqa: F401
import houses
import kit
import things as kinds_of
from decking import weathered
from houses import Make, Size
from kinds import THING
from kit import Shape, hue, timber
from shallows import palette as P
from shallows.props import shell
from things import rope

from . import things
from .deck import SAND
from .views import PANEL

K = 1.5              # a house is built this much smaller than it stands
FRONT = 12.3         # how far away their front walls are
FLOOR = 0.107        # how high their floors lie over the planks
LIFT = (FLOOR - SAND) / K
UNIT = PANEL.focal / FRONT * K  # one of a house's own measures, in the picture's units
BAKERY, BAKERY_AT = Size(1.385, 0.80, 0.73, 0.478, LIFT, 0.05), 2451
NEXT, NEXT_AT = Size(1.35, 0.80, 0.665, 0.42, LIFT, 0.05), 3072
BOAT_AT = 2424  # all of her inside the box her own picture has (2244 to 2644)


GLASS = dict(col="#2f86a8", second="#7cc6da", rough=0.15, mottle=0.12)
LIT = dict(col="#ffdf94", second="#ffc765", rough=0.4, mottle=0.08, glow=1.1)  # somebody is home


def deeper(colour, by=0.80):
    """The same colour in its grain, darker."""
    return "#" + "".join(f"{round(int(colour[i:i + 2], 16) * by):02x}" for i in (1, 3, 5))


def make(wall, wall2, roof, dark, door, lit=False):
    return Make(wall=hue(wall, second=wall2, mottle=0.10, worn=0.35, vary=0), trim=hue(P.SHELL, second="#e2d2b4", mottle=0.06, worn=0.2, vary=0),
                roof=hue(roof, second=dark, mottle=0.16, grain=9, worn=0.4, vary=0), ridge=timber("#a9825a", vary=0), door=timber(door, deeper(door), vary=0),
                glass=hue(**(LIT if lit else GLASS), worn=0, vary=0), stilt=weathered(2), tile=(0.095, 0.080))


def along(size_at, unit):
    return (unit - size_at) / UNIT


def arched_door(s, size, u, wide, tall, boards, lit=False):
    """Boards under a round head, a frame, a brass porthole and a knob."""
    half, straight = wide / 2, tall - wide / 2
    arch = lambda r, n=14: [(r * math.cos(i * math.pi / n), straight + r * math.sin(i * math.pi / n)) for i in range(n + 1)]
    s.move((u, -size.deep / 2 - 0.012, size.lift))
    s.use(boards).slab([(half, 0.01), *arch(half), (-half, 0.01)][::-1], -0.012, 0.012)
    s.use(hue("#8a4a3c", worn=0, vary=0))
    for i in range(1, 5):
        x = -half + wide * i / 5
        s.box((x, -0.012, (straight + math.sqrt(half * half - x * x)) / 2), (0.005, 0.004, straight + math.sqrt(half * half - x * x) - 0.03), 0.001)
    s.use(hue(P.SHELL, second="#e2d2b4", mottle=0.06, worn=0.2, vary=0))
    s.tube([(half + 0.012, -0.012, 0.0), *[(x, -0.012, z) for x, z in arch(half + 0.012)], (-half - 0.012, -0.012, 0.0)], 0.020, 8)
    z = tall * 0.655
    s.use(kinds_of.gold()).tube([(0.050 * math.cos(a), -0.018, z + 0.050 * math.sin(a)) for a in [i * math.tau / 24 for i in range(25)]], 0.012, 8)
    s.use(hue(**LIT, worn=0, vary=0) if lit else hue("#1f6f92", second="#8fd6de", rough=0.12, mottle=0.12, worn=0, vary=0)).ball((0, -0.012, z), 1, (0.046, 0.012, 0.046), 3)
    s.use(kinds_of.gold()).ball((half * 0.66, -0.030, tall * 0.38), 0.015, n=2)
    s.move()


def steps(s, size, u, wide):
    """Two boards down from the door to the planks, on two bearers."""
    y, drop = -size.deep / 2, (FLOOR / K)
    s.use(weathered(1))
    for k in range(2):
        s.box((u, y - 0.055 - 0.075 * k, size.lift - drop * (0.30 + 0.45 * k)), (wide, 0.085, 0.022), 0.004)
    s.use(weathered(2))
    for x in (u - wide * 0.42, u + wide * 0.42):
        s.box((x, y - 0.085, size.lift - drop * 0.72), (0.030, 0.15, 0.036), 0.005, (0.42, 0, 0))


def shell_sign(s, size):
    """A scallop with its pearl, hung by two cords from an iron arm."""
    x, y, z = -size.wide / 2, -size.deep / 2 + 0.02, size.lift + 0.665
    s.use(kinds_of.iron()).tube([(x + 0.01, y, z), (x - 0.42, y, z)], 0.010, 8)
    s.tube([(x + 0.0, y, z - 0.13), (x - 0.13, y, z)], 0.007, 6)
    mid, low = x - 0.27, z - 0.36
    s.use(rope())
    for dx in (-0.085, 0.085):
        s.tube([(mid + dx, y, z + 0.008), (mid + dx, y - 0.012, low + 0.215)], 0.006, 6)
    shell(s, (mid, y - 0.005, low), 0.235, 0.55, math.radians(88), ("#e58f86", "#f0aba0", "#fbd3c6"), 7)
    s.use(hue("#fdfbf4", second="#e3eef4", rough=0.12, mottle=0.02, worn=0, glow=0.06, vary=0)).ball((mid, y - 0.055, low + 0.055), 0.042, n=3)


def ridge_height(size):
    return size.lift + size.wall + size.roof


def boat_on_roof(size=BAKERY, across=None, band=P.BLUE, oar=True):
    """What the great wave left up there: keel on two chocks across the ridge,
    an oar over her side."""
    s = Shape("roof-boat")
    x, top = along(BAKERY_AT, BOAT_AT) if across is None else across, ridge_height(size) + 0.022
    s.use(weathered(2))
    for dx in (-0.21, 0.19):
        s.slab([(x + dx - 0.055, top - 0.02), (x + dx - 0.036, top + 0.075), (x + dx + 0.036, top + 0.075), (x + dx + 0.055, top - 0.02)][::-1], -0.10, 0.10)
    s.move((x, 0, top + 0.045), (0, 0.03, 0))
    kinds_of.hull(s, 0.98, 0.40, 0.170, band)
    if oar:
        s.use(timber("#d3a772", vary=0)).tube([(-0.16, -0.02, 0.255), (0.24, -0.235, 0.105)], 0.013, 8)
        s.use(timber("#e6cfa4", "#b99463", vary=0)).box((0.30, -0.262, 0.080), (0.155, 0.012, 0.062), 0.005, (0, math.atan2(0.15, 0.40), -0.49))
    s.move()
    return s.mesh()


def weeds(s, size, places):
    """Strands the wave hung over the ridge, lying down the tiles."""
    fall = size.roof / (size.deep / 2)
    for x in places:
        s.use(hue(("#4f8a4a", "#6fa04f", "#3d7050")[s.rnd.randrange(3)], rough=0.5, worn=0, vary=0))
        long = s.rnd.uniform(0.07, 0.17)
        s.tube([(x + s.rnd.uniform(-0.01, 0.01), -y, ridge_height(size) + 0.050 - y * fall * (y > 0.02)) for y in (0.0, 0.02, long * 0.5, long)], [0.008, 0.012, 0.013, 0.004], 6)


def bakery(lit=False):
    size, m = BAKERY, make("#7fc4b4", "#a4d6c6", "#cf5f4e", "#b5705a", "#ea907c", lit)
    s = houses.house(Shape("dock-bakery"), size, m)
    shutters = timber("#e98f78", "#c26a56", vary=0)
    for u in (2302, 2460):
        houses.window(s, size, m, along(BAKERY_AT, u), 0.41, 0.19, 0.24, shutters=shutters, box="#ef8fa0")
    houses.awning(s, size, along(BAKERY_AT, 2384), 0.725, 1.02, 0.24, ("#f08a7c", "#fff6e2"))
    u = along(BAKERY_AT, 2626)
    arched_door(s, size, u, 0.31, 0.63, m.door, lit)
    steps(s, size, u, 0.42)
    shell_sign(s, size)
    weeds(s, size, [0.45 + 0.015 * i for i in range(14)])
    return s.mesh()


def neighbour(lit=False):
    size, m = NEXT, make("#f1e3c6", "#dfcaa2", "#3f8c92", "#5a9a86", "#4f8fae", lit)
    s = houses.house(Shape("dock-neighbour"), size, m)
    for u in (2956, 3183):
        houses.window(s, size, m, along(NEXT_AT, u), 0.385, 0.20, 0.25, shutters=timber("#6fb3a4", "#4b8c80", vary=0), box="#ef8fa0")
    x = along(NEXT_AT, 3069)
    s.use(kinds_of.iron()).tube([(x, -size.deep / 2, size.lift + 0.60), (x, -size.deep / 2 - 0.10, size.lift + 0.615)], 0.008, 6)
    things.lantern(s, (x, -size.deep / 2 - 0.095, size.lift + 0.612), 0.85, 1.3 if lit else 0.35)
    return s.mesh()


def cottage(name, colours, door, window, shutters, lit=False):
    """Further along: a door and one window, at these places from its middle."""
    size, m = NEXT, make(*colours, lit)
    s = houses.house(Shape(f"dock-{name}"), size, m)
    houses.window(s, size, m, window, 0.385, 0.20, 0.25, shutters=timber(shutters, vary=0), box="#ffd65b")
    arched_door(s, size, door, 0.30, 0.60, m.door, lit)
    steps(s, size, door, 0.40)
    return s.mesh()


def place(mesh, unit, front=FRONT, down=SAND):
    """Its middle across, how far its front is, where its stilts' feet are."""
    x, y = PANEL.spot(unit, front)
    return kit.stand(mesh, (x, y + BAKERY.deep / 2 * K, down), K, index=THING)


def build(only_boat=False):
    place(boat_on_roof(), BAKERY_AT)
    house = place(bakery(), BAKERY_AT)
    if only_boat:
        house.visible_camera = False  # its roof still throws its light up at her
        return
    place(neighbour(), NEXT_AT)
