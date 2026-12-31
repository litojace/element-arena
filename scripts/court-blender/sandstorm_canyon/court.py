"""Sandstorm Canyon: a shelf of pale sand between red cliffs. Behind it two
steps of banded rock with cacti on the ledge between; to its sides lower
rims; toward us the shelf breaks off over a dry stream bed."""
import bpy
import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import GRASS, THING
from light import Light
from rock import Beds, Cut, Wall, arch, block, cliff, rounded

from . import finds, ground, plants, pueblo
from . import palette as P
from .cover import cover  # noqa: F401
from .ground import BACK, FAR, FRONT, LEDGE, RIM, SECOND, STREAM, UPPER, on

LIGHT = Light()

def lie(x, y, layout, dressed):
    return ground.lie(x, y, layout, dressed)


# How high the back cliff's blocks stand (px across, px up): low before the
# houses and under the arch, tall between.
SKYLINE = (-830, 70), (-300, 58), (-40, 84), (130, 80), (215, 54), (560, 52), (640, 88), (820, 64), (960, 86), (1040, 52), (1290, 54), (1400, 90), (1560, 62), (1640, 84), (2000, 56), (2430, 76)
# The mesas past the second cliff: px across from and to, and how high.
MESAS = (-760, -420, 74), (-330, -190, 92), (-60, 210, 62), (300, 420, 88), (470, 560, 58), (760, 1010, 76), (1085, 1175, 96), (1310, 1620, 70), (1730, 1850, 90), (1960, 2300, 80)


def mesas(beds):
    """What stands furthest off: flat-topped, alone, half gone in the haze."""
    cut = Cut(profile=((0, -0.16), (0.42, 0.0), (0.5, 0.10), (1, 0.16)), lumps=0.12, cracks=0.10, apart=0.7, round=0.03, dust=0.16, fine=0.034, broken=0.05)
    for k, (x0, x1, up) in enumerate(MESAS):
        block(f"mesa-{k}", rounded(x0, FAR - 34, x1, FAR, 0.5, uneven=0.12, seed=k), UPPER + up, P.RED, beds, cut, foot=UPPER - 10, seed=70 + k)


def cliffs():
    beds = Beds(P.RED)
    face = Cut(profile=((0, 0), (0.45, 0.04), (0.52, 0.12), (1, 0.17)), lumps=0.10, skirt=0.07, cracks=0.13, chips=0.014, round=0.012, broken=0.09, lip=0.7, facets=0.62, slope=0.16, sway=0.12, split=1)
    tall = Cut(profile=((0, 0), (0.28, 0.05), (0.34, 0.17), (0.68, 0.23), (0.74, 0.36), (1, 0.42)), lumps=0.18, cracks=0.15, apart=0.8, chips=0.02, skirt=0.10, round=0.02, fine=0.028, broken=0.12, lip=0.5, facets=0.9, slope=0.2, sway=0.12, split=0.8)
    low = Cut(profile=((0, 0), (1, 0.03)), lumps=0.075, cracks=0.07, chips=0.006, round=0.01, dust=0.04, broken=0.05, lip=0.6, facets=0.55, slope=0.05, sway=0.1, split=1)
    front = Cut(profile=((0, -0.10), (0.4, 0.0), (0.46, 0.06), (1, 0.10)), lumps=0.10, cracks=0.13, chips=0.014, round=0.015, skirt=0.10, fine=0.024, lip=0.4, facets=0.62, sway=0.12, split=0.8)
    cliff("back", [(-830, BACK), (2430, BACK)], lambda s: np.interp(s - 830, *zip(*SKYLINE)), P.RED, beds, Wall((80, 210), 74, 9, 5, face, 0.24), seed=3)
    cliff("second", [(-830, SECOND), (2430, SECOND)], lambda s: UPPER + 16 * np.sin(s / 310 + 1), P.RED, beds, Wall((170, 400), 110, 22, 20, tall, 0.28), foot=LEDGE - 8, seed=5)
    mesas(beds)
    sides = Wall((90, 210), 66, 9, 6, low, 0.16)
    cliff("west", [(-14, 936), (-14, 6)], RIM + 7, P.RED, beds, sides, foot=-6, seed=8)
    cliff("east", [(1614, 6), (1614, 936)], RIM + 7, P.RED, beds, sides, foot=-6, seed=9)
    cliff("front", [(-20, FRONT), (1620, FRONT)], -1, P.RED, beds, Wall((90, 240), 46, 5, 2, front), foot=STREAM - 6, seed=11)
    for name, x0, x1, seed in (("front-west", -830, -16, 12), ("front-east", 1616, 2430, 13)):
        cliff(name, [(x0, FRONT), (x1, FRONT)], RIM + 8, P.RED, beds, Wall((130, 260), 70, 12, 10, front), foot=STREAM - 6, seed=seed)
    arch("arch", ((1086, -38), (1252, -35)), LEDGE, 58, (0.24, 0.145), P.SMALL, Beds(P.SMALL), seed=2)


def upon(x, y):
    """Where a thing stands on whatever is there, rock or sand."""
    a, b, low = on(x, y)
    hit, at, *_ = bpy.context.scene.ray_cast(bpy.context.evaluated_depsgraph_get(), (a, b, 50.0), (0, 0, -1))
    return a, b, max(low, at.z) if hit else low


def grown():
    """Cacti and tussocks: on the ledge, the rims and by the stream, never where people fight."""
    r = np.random.default_rng(17)
    big = [plants.saguaro(1), plants.saguaro(2, 1.0, ((-1, 0.45, 0.24, 0.40),)), plants.saguaro(3, 1.45, ((1, 0.5, 0.25, 0.42), (-1, 0.38, 0.28, 0.6)))]
    small = [plants.barrel(1), plants.prickly_pear(1), plants.prickly_pear(2), plants.dry_grass(1), plants.dry_grass(2)]
    tall = ((60, -40), (176, -50), (618, -46), (780, -50), (935, -40), (1382, -44), (1540, -40), (-120, 210), (-150, 640), (1752, 330), (1746, 760), (-330, 420), (1960, 520), (-420, 820), (2080, 130))
    # Every spot first, with room of its own, and its height on the bare rock.
    spots = list(tall)

    def room(x, y):
        return not (y > -70 and y < 0 and (1030 < x < 1310 or 230 < x < 560)) and all(abs(x - a) > 46 or abs(y - b) > 30 for a, b in spots)

    ledge = [(100 * k + float(r.uniform(-40, 40)), float(r.uniform(-54, -34))) for k in range(-7, 24)]
    sides = [(float(r.choice((-1, 1)) * r.uniform(850, 1500) + 800), float(r.uniform(20, 900))) for _ in range(30)]
    wash = [(float(r.uniform(-780, 2380)), float(r.uniform(980, 1320))) for _ in range(26)]
    # Seeds that caught in the cracks of the cliff's top.
    tops = [(float(x), float(r.uniform(-26, -4))) for x in (36, 262, 690, 872, 1356, 1478)]
    for x, y in ledge + sides + wash:
        if room(x, y):
            spots.append((x, y))
    feet = [upon(x, y) for x, y in spots]
    for k, foot in enumerate([upon(x, y) for x, y in tops]):
        kit.stand(small[3 + k % 2], foot, 0.62, 1.3 * k, GRASS)
    for k, foot in enumerate(feet[: len(tall)]):
        kit.stand(big[k % 3], foot, float(r.uniform(0.82, 1.05)), float(r.uniform(-0.5, 0.5)), THING, bool(k % 2))
    for foot in feet[len(tall) :]:
        pick = int(r.integers(5))
        kit.stand(small[pick], foot, float(r.uniform(0.8, 1.15)), float(r.uniform(0, 6)), GRASS if pick > 2 else THING)


def talus():
    """What has come down from the cliffs, at their feet, and stones in the stream bed."""
    r = np.random.default_rng(23)
    s = kit.Shape("talus")
    tones = [kit.hue(P.RED.tones[k], second=P.RED.tones[(k + 1) % 5], grain=16, bump=0.4, worn=0.3, vary=0) for k in range(4)]
    spots = [(float(r.uniform(-780, 2380)), BACK + float(r.uniform(3, 14)), 3 + 8 * float(r.random()) ** 2.5) for _ in range(90)]
    spots += [(float(r.uniform(-780, 2380)), SECOND + float(r.uniform(2, 16)), 4 + 10 * float(r.random()) ** 2) for _ in range(90)]
    spots += [(float(r.uniform(-780, 2380)), FRONT + float(r.uniform(8, 60)), 5 + 20 * float(r.random()) ** 2.5) for _ in range(120)]
    spots += [(float(r.uniform(-780, 2380)), float(r.uniform(1050, 1600)), 5 + 22 * float(r.random()) ** 3) for _ in range(90)]
    for k, (x, y, q) in enumerate(spots):
        a, b, c = on(x, y)
        c += 0.07 * (k < 90)  # on the sand banked against the back cliff
        s.use(tones[k % 4]).ball((a, b, c + q / 260), q / 100, (1.2, 1, 0.8), 2 if q < 12 else 3, 0.38)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def stand_round(layout, part):
    if part != "cover":
        cliffs()
        grown()
        talus()
        finds.strewn(layout, part == "dress")
        pueblo.stand(on)
