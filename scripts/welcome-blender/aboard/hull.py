"""The ship herself: the main deck and its rail, the upper deck on the left
where she is steered, the wall under it, and what lies along the back. The
rail rounds off at the bow, as in chapter 4 (heights_airship/deck.py)."""
import math

import comickit  # noqa: F401
import bpy
import kit
from heights_airship import cargo, joinery
from kinds import LITTLE, THING
from kit import Shape
from measure import CAMERA, DEEP, EYE, FOCAL, UNIT, Place
from panel_camera import TALL
from skyship import stay

from . import paints
from .turning import around, plate, ring

BACK, STERN, BOW, RX, RZ = 7.2, -9.4, 5.2, 2.2, 3.5  # the rail at the back, in the painter's metres
HIGH = 0.81                                          # the upper deck over the main one
NEAR, FAR = 4.22, 6.2                                # its front and its back
END = -1.74                                          # its end toward the middle of the ship
steps = lambda a, b, by: [a + by * i for i in range(int((b - a) / by) + 1)]


def raised(build, by):
    """What `build` stands in the scene, `by` higher."""
    before = set(bpy.data.objects)
    build()
    for o in set(bpy.data.objects) - before:
        o.location.z += by


PERCH = 0.010  # metres the back rail grows, so that its top meets the toes on it (layout.ts FLOOR.rail)


def taller(build, by):
    """What `build` stands on the deck, its rail's top `by` higher."""
    before = set(bpy.data.objects)
    build()
    for o in set(bpy.data.objects) - before:
        o.scale.z *= 1 + by / joinery.UP


def side(s):
    """-1 to 0 along the back, 0 to 1 round the bow."""
    if s <= 0:
        return BOW + s * (BOW - STERN), BACK * DEEP
    a = s * math.pi / 2
    return BOW + RX * math.sin(a), (BACK - RZ + RZ * math.cos(a)) * DEEP


def outline(y):
    z = y / DEEP
    return STERN, BOW + RX * (math.sqrt(max(0.0, 1 - ((z - BACK + RZ) / RZ) ** 2)) if z > BACK - RZ else 1.0)


def main_deck():
    along = lambda x: (x - BOW) / (BOW - STERN)
    joinery.planks(outline, 1.62 * DEEP, BACK * DEEP, 0.31 * DEEP, 3.4, 11)
    taller(lambda: joinery.rail(side, (-1, 1), [along(x) for x in steps(-2.4, BOW - 0.05, 0.225)] + steps(0.05, 0.98, 0.055), [along(x) for x in (-0.95, 0.35, 1.65, 4.6)] + [0.25, 0.75]), PERCH)
    cargo.crate(-0.41, 6.3 * DEEP, 0.62, 0.40, 0.42 * DEEP, 3)
    coil = Place(66, 92)
    cargo.coil(coil.x, coil.y, 20 * coil.unit, 20 * coil.unit * DEEP * 0.9)
    cargo.barrel(5.0, 6.3 * DEEP, 0.62, 4)
    for x in (-0.95, 4.6):
        y, k = BACK * DEEP, BACK * DEEP / FOCAL
        stay((x - math.copysign(150, x) * k, y, EYE + (CAMERA.horizon + TALL) * k), (x, y, joinery.UP - 0.02), 0.026)


def upper_deck():
    rail = lambda s: (STERN + s * (END - STERN), FAR * DEEP)
    along = lambda x: (x - STERN) / (END - STERN)
    raised(lambda: joinery.planks(lambda y: (STERN, END), (NEAR - 0.03) * DEEP, FAR * DEEP, 0.27 * DEEP, 2.9, 24), HIGH)
    raised(lambda: joinery.rail(rail, (0, 1), [along(x) for x in steps(-7.0, END - 0.1, 0.2)], [along(x) for x in (-5.4, -3.6, END - 0.03)]), HIGH)
    wall()
    end_wall()


def wall():
    """Upright boards under the upper deck, a lip with a gold line, a door
    and three portholes."""
    top = HIGH - 0.03
    s = Shape("wall", 25)
    y, wide = NEAR * DEEP, 0.128
    n = int((END - STERN) / wide)
    for i in range(n):
        x = END - wide * (i + 0.5)
        s.use(paints.wood(int(s.rnd.random() < 0.45))).box((x, y + 0.05, top / 2), (wide - 0.006, 0.10, top), 0.008)
    s.use(paints.wood(0)).box(((STERN + END) / 2, y - 0.02, 0.035), (END - STERN, 0.12, 0.07), 0.012)
    s.use(paints.wood(1)).box(((STERN + END) / 2 + 0.01, y - 0.02, HIGH - 0.034), (END - STERN + 0.04, 0.17, 0.060), 0.012)
    s.use(paints.gold()).box(((STERN + END) / 2 + 0.01, y - 0.02, HIGH - 0.078), (END - STERN + 0.03, 0.10, 0.020), 0.005)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    door(-279)
    for x in (-452, -404, -318):
        porthole(x, 126)


def on_wall(x, up=None):
    """A place on the wall's face: on the boards' foot, or as high as `up`."""
    row = up if up is not None else (TALL - CAMERA.horizon - FOCAL * EYE / (NEAR * DEEP)) / UNIT
    return Place(x, row, away=NEAR * DEEP)


def door(x):
    s = on_wall(x).shape("door", 27)
    arch = lambda w, h: [(-w, 0)] + [(w * math.cos(a), h - w * 0.8 + w * 0.8 * math.sin(a)) for a in (math.pi - math.pi * i / 16 for i in range(17))] + [(w, 0)]
    s.use(paints.gold()).slab(arch(18, 43), -1.6, 0.4)
    s.use(paints.fabric("ROSE")).slab(arch(15, 40), -2.2, 0)
    s.use(paints.ink())
    for k in (-7.5, 0, 7.5):
        s.tube([(k, -2.25, 1), (k, -2.25, 35)], 0.28, 5)
    s.use(paints.gold())
    for z in (9, 27):
        s.box((-8, -2.4, z), (13, 0.5, 2.0), 0.3)
    s.ball((10, -3.0, 18), 1.9, (1, 0.5, 1), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def porthole(x, up):
    s = on_wall(x, up).shape("porthole", 28)
    s.use(paints.gold())
    plate(s, (0, -0.8, 0), 12, 1.0)
    ring(s, (0, -0.9, 0), 10.6, 1.5)
    for i in range(4):
        a = math.tau * (i + 0.5) / 4
        s.ball((10.6 * math.cos(a), -1.9, 10.6 * math.sin(a)), 1.0, (1, 0.4, 1), 2)
    s.use(paints.fabric("SKY"))
    plate(s, (0, -0.9, 0), 9.2, 0.3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    g = on_wall(x, up).shape("gleam", 29)
    g.use(paints.flat("#fff6e4")).tube(around((0, -1.0, 0), 6.4, begin=0.35, end=1.25, n=10), 0.8, 6)
    kit.stand(g.mesh(), (0, 0, 0), index=LITTLE)


def end_wall():
    """The end that faces the middle: boards along it, and a ladder up."""
    s = Shape("end-wall", 26)
    y0, y1, boards = NEAR * DEEP, FAR * DEEP, 9
    wide, tall = (y1 - y0) / boards, HIGH - 0.03
    for i in range(boards):
        s.use(paints.wood((i + 1) % 2)).box((END - 0.03, y0 + wide * (i + 0.5), tall / 2), (0.06, wide - 0.012, tall), 0.008)
    s.use(paints.wood(0)).box((END, y0 + 0.03, HIGH / 2 - 0.02), (0.07, 0.14, HIGH - 0.05), 0.012)
    s.use(paints.wood(1)).box((END, (y0 + y1) / 2, HIGH - 0.034), (0.09, y1 - y0, 0.060), 0.012)
    mid, half = 5.35 * DEEP, 0.22 * DEEP
    foot, head = END + 0.30, END + 0.05       # a ladder, leaning on it
    for y in (mid - half, mid + half):
        s.use(paints.wood(1)).tube([(foot, y, 0), (head, y, HIGH + 0.05)], 0.024, 10)
    s.use(paints.gold())
    for t in (0.18, 0.36, 0.54, 0.72, 0.90):
        x, z = foot + (head - foot) * t, (HIGH + 0.05) * t
        s.tube([(x, mid - half, z), (x, mid + half, z)], 0.015, 8, about=(0, 0, 1))
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def staff():
    """The pennant's staff, on the upper deck."""
    p = Place(-232.2, 157, HIGH)
    s = p.shape("staff", 23, 1.0)
    s.use(paints.wood(1)).lathe([(2.1, 0), (2.0, 60), (1.5, 138)], 16)
    s.use(paints.gold()).lathe([(5.2, 0), (5.2, 2.0), (3.2, 4.2), (2.4, 6.5)], 24)
    s.ball((0, 0, 140), 3.5, n=4)
    for z in (113.6, 134.6):  # the rings the cloth is tied to
        s.lathe([(1.7, z - 0.7), (2.6, z - 0.5), (2.6, z + 0.5), (1.7, z + 0.7)], 16, close=False)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build():
    main_deck()
    upper_deck()
    staff()


PARTS = {"ship": build}
