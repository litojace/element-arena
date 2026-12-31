"""Sandstorm Canyon: a shelf of pale sand between red cliffs. Behind it two
steps of banded rock with cacti on the ledge between; to its sides lower
rims; toward us the shelf breaks off over a dry stream bed."""
import bpy
import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import GRASS, THING
from noise import mix, rgb, smooth

import world_noise as wn
from game_view import UP, place
from light import Light
from rock import Beds, Cut, Wall, arch, block, cliff, rounded
from sand import cracked, ripples

from . import palette as P
from . import plants, pueblo
from .cover import cover  # noqa: F401

F = np.float32
LIGHT = Light()

BACK = 17          # where the back cliff's foot stands
LEDGE = 62         # how high the ledge above it lies
UPPER = 172        # and the land above the second cliff
SECOND = -74       # where that one stands
RIM = 28           # how high the rims to the sides are
FAR = -138         # where the last mesas stand
FRONT = 938        # where the shelf breaks off
STREAM = -104      # how low the dry stream lies


def noise(x, y, wide, seed, octaves=4):
    """Noise lying on the ground: blobs `wide` px across, as deep as the camera squashes them."""
    return wn.at(x, y / 0.65, wide, 400 + seed, octaves)


def level(x, y):
    """The lie of the land without its small forms, in drawn px."""
    side = np.maximum(smooth(-52, -66, x), smooth(1652, 1666, x))
    up = RIM * side + 12 * np.maximum(smooth(-200, -520, x), smooth(1800, 2120, x))
    up = np.maximum(up, LEDGE * smooth(BACK - 48, BACK - 58, y))
    up = np.maximum(up, UPPER * smooth(SECOND - 78, SECOND - 90, y))
    return up + (STREAM - up) * smooth(FRONT - 30, FRONT - 22, y)


def wind(x, y, hazards):
    """How far each point lies inside the loose sand the wind blows over (px;
    outside: below 0), and which way it blows there."""
    into, way = np.full_like(x, -99), np.ones_like(x)
    for h in hazards:
        r = h["rect"]
        # The wind frays it: long tongues along its ends, short ones along its sides.
        fray = (wn.at(x / 2.6, y, 17, 403, 3) - 0.5) * 15
        inside = np.minimum.reduce([x - r["x"], r["x"] + r["w"] - x, (y - r["y"]) * 1.4, (r["y"] + r["h"] - y) * 1.4])
        # Its corners are blown round, so it ends in a tongue of sand, not in a cut.
        corner = np.hypot(np.maximum(0, 22 - (x - r["x"])) + np.maximum(0, 22 - (r["x"] + r["w"] - x)),
                          np.maximum(0, 22 - (y - r["y"]) * 1.4) + np.maximum(0, 22 - (r["y"] + r["h"] - y) * 1.4))
        edge = np.where(corner > 0, np.minimum(inside, 22 - corner), inside) + fray
        way = np.where(edge > into, np.sign(h["push"]["x"]), way)
        into = np.maximum(into, edge)
    return into, way


def blown(x, y, way, seed):
    """How far along the wind a point lies, for ripples that bend as they run."""
    return x * way + (noise(x, y, 210, seed) - 0.5) * 95 + (noise(x, y, 60, seed + 1) - 0.5) * 12


# Where water stood last, away from the lanes people fight in: x, y, how far it reached (px).
PANS = (112, 118, 95), (1492, 104, 88), (96, 792, 84), (1506, 806, 98), (790, 846, 66)


def pans(x, y):
    ragged = (noise(x, y, 60, 15) - 0.5) * 60
    return np.maximum.reduce([smooth(r, r * 0.45, np.hypot(x - a, (y - b) / 0.65) + ragged) for a, b, r in PANS])


def lie(x, y, layout, dressed):
    broad, mid, fine = noise(x, y, 420, 10), noise(x, y, 110, 11), noise(x, y, 26, 12)
    up = level(x, y) + (broad - 0.5) * 2.4 + (mid - 0.5) * 1.2
    colour = mix(rgb(P.SAND), rgb(P.SAND_LIT), smooth(0.36, 0.64, broad * 0.65 + mid * 0.35))
    # Red dust from the cliffs lies deeper toward the edges, and the sand is banked there.
    edge = np.minimum.reduce([x + 30, 1630 - x, y - 4, 940 - y])
    near = smooth(95, 0, edge + (mid - 0.5) * 80) * smooth(-30, 0, edge)
    colour = mix(colour, rgb(P.SAND_DEEP), near * 0.62)
    up += 7 * smooth(34, 0, edge + (fine - 0.5) * 22) * smooth(-24, -4, edge)
    # Low swells run slantwise over the whole shelf.
    slant = x * 0.34 + y * 1.25 + (broad - 0.5) * 190 + (mid - 0.5) * 26
    shown = smooth(0.40, 0.58, noise(x, y, 330, 16))
    swell = ripples(slant, 118, 0.86)
    up += swell * shown * 4.2
    colour = colour * (1 + shown * (0.055 * smooth(0.55, 1.0, swell) - 0.030 * smooth(0.45, 0.0, swell)))[..., None]
    dry = pans(x, y)
    crack = cracked(x + (fine - 0.5) * 7, y, 21, 5) * dry
    colour = mix(mix(colour, rgb(P.CLAY), dry * 0.70), rgb(P.CRACK), crack * 0.50)
    # Small sharp ripples lie over most of it, turning with the ground.
    turn = x * 0.42 + y * 1.30 + (broad - 0.5) * 240 + (mid - 0.5) * 34 + (fine - 0.5) * 5
    small = ripples(turn, 11.5, 0.70)
    here = (0.35 + 0.65 * smooth(0.38, 0.60, noise(x, y, 190, 17))) * (1 - dry)
    colour = colour * (1 + here * (0.050 * smooth(0.55, 0.95, small) - 0.055 * smooth(0.34, 0.0, small)))[..., None]
    up += small * here * 0.35
    # Broader ones off to the sides, none in the middle where people fight.
    calm = smooth(0.30, 0.95, np.hypot((x - 800) / 900, (y - 450) / 560))
    wave = ripples(blown(x, y, 1, 20), 21) * smooth(0.46, 0.62, noise(x, y, 260, 13)) * calm * (1 - dry)
    up += wave * 1.0
    colour = colour * (1 + (wave - 0.3 * (wave > 0)) * 0.035)[..., None]
    low = smooth(-60, -90, up)
    # Down there a stream ran: smooth silt along its bend, deeper color on its banks.
    bed = np.abs(y - 1180 - 90 * np.sin(x / 420) - (broad - 0.5) * 160)
    colour = mix(colour, mix(mix(rgb(P.WASH), rgb(P.WASH_DEEP), 0.55 * smooth(90, 260, bed)), rgb(P.WASH_LIT), smooth(0.3, 0.7, mid) * smooth(130, 40, bed)), low)
    if dressed:
        edge, way = wind(x, y, layout["hazards"])
        into = smooth(-2, 4, edge)
        # The sand lies a little higher along its edge: lit there, dark at its foot.
        bank = smooth(-1, 3, edge) * smooth(11, 4, edge)
        colour = colour * (1 - 0.11 * smooth(-9, -2, edge) * smooth(3, -1, edge))[..., None]
        wave = ripples(blown(x, y, way, 30), 11) * smooth(0, 14, edge)
        streak = smooth(0.52, 0.74, wn.at(x / 7, y, 11, 455, 3))
        loose = mix(rgb(P.LOOSE), rgb(P.LOOSE_LIT), np.clip(wave * 0.75 + streak * 0.35, 0, 1))
        loose = mix(loose, rgb(P.LOOSE_DEEP), smooth(0.35, 0.0, wave) * 0.18)
        colour = mix(colour, mix(loose, rgb(P.LOOSE_LIT), bank * 0.45), into * 0.92)
        up += into * (0.9 + 0.8 * wave) + bank * 0.6
    return up.astype(F), (colour * (0.97 + 0.06 * fine[..., None])).astype(F)


def on(x, y):
    """Where a thing stands on the land."""
    a, b = np.array([[x]], F), np.array([[y]], F)
    return tuple(float(v) for v in place(x, y, float(level(a, b)[0, 0])))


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
    face = Cut(profile=((0, 0), (0.45, 0.04), (0.52, 0.12), (1, 0.17)), lumps=0.11, skirt=0.07, cracks=0.13, round=0.02, broken=0.09, lip=0.7)
    tall = Cut(profile=((0, 0), (0.28, 0.05), (0.34, 0.17), (0.68, 0.23), (0.74, 0.36), (1, 0.42)), lumps=0.20, cracks=0.15, apart=0.8, skirt=0.10, round=0.03, fine=0.028, broken=0.12, lip=0.5)
    low = Cut(profile=((0, 0), (1, 0.05)), lumps=0.07, cracks=0.10, round=0.03, dust=0.06, broken=0.05, lip=0.6)
    front = Cut(profile=((0, -0.10), (0.4, 0.0), (0.46, 0.06), (1, 0.10)), lumps=0.12, cracks=0.13, round=0.03, skirt=0.10, fine=0.024, lip=0.4)
    cliff("back", [(-830, BACK), (2430, BACK)], lambda s: np.interp(s - 830, *zip(*SKYLINE)), P.RED, beds, Wall((80, 210), 74, 9, 5, face, 0.24), seed=3)
    cliff("second", [(-830, SECOND), (2430, SECOND)], lambda s: UPPER + 16 * np.sin(s / 310 + 1), P.RED, beds, Wall((170, 400), 110, 22, 20, tall, 0.28), foot=LEDGE - 8, seed=5)
    mesas(beds)
    cliff("west", [(-14, 936), (-14, 6)], RIM + 7, P.RED, beds, Wall((90, 210), 66, 9, 6, low), foot=-6, seed=8)
    cliff("east", [(1614, 6), (1614, 936)], RIM + 7, P.RED, beds, Wall((90, 210), 66, 9, 6, low), foot=-6, seed=9)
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
    for x, y in ledge + sides + wash:
        if room(x, y):
            spots.append((x, y))
    feet = [upon(x, y) for x, y in spots]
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


def strewn():
    """Flat pebbles and dry tufts along the shelf's margin: nothing there stops anyone."""
    r = np.random.default_rng(41)
    s = kit.Shape("strewn")
    tones = [kit.hue(c, second=P.SAND_DEEP, grain=16, bump=0.4, worn=0.3, vary=0) for c in P.PEBBLE]
    tufts = [plants.dry_grass(1), plants.dry_grass(2)]
    for k in range(70):
        along, off = float(r.random()), 8 + 62 * float(r.random()) ** 1.6
        x, y = ((off, 30 + 850 * along), (1600 - off, 30 + 850 * along), (1600 * along, 24 + off * 0.6), (1600 * along, 896 - off * 0.6))[k % 4]
        if k % 5 == 0:
            kit.stand(tufts[k % 2], on(x, y), float(r.uniform(0.6, 0.8)), float(r.uniform(0, 6)), GRASS)
            continue
        a, b, c = on(x, y)
        for n in range(int(r.integers(1, 4))):
            q = float(r.uniform(1.6, 4.2)) / (1 + n * 0.6)
            s.use(tones[(k + n) % 3]).ball((a + n * 0.08, b + 0.05 * (n % 2), c + 0.02), q / 100, (1.3, 1, 0.5), 2, 0.3)
    # Grit over the whole shelf, too small to stop a foot.
    for k in range(150):
        a, b, c = on(float(r.uniform(20, 1580)), float(r.uniform(24, 890)))
        s.use(tones[k % 3]).ball((a, b, c + 0.006), float(r.uniform(0.8, 2.1)) / 100, (1.3, 1, 0.6), 1, 0.3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def stand_round(layout, part):
    if part != "cover":
        cliffs()
        grown()
        talus()
        strewn()
        pueblo.stand(on)
