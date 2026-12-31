"""Sandstorm Canyon: a shelf of pale sand between red cliffs. Behind it two
steps of banded rock with cacti on the ledge between; to its sides lower
rims; toward us the shelf breaks off over a dry stream bed."""
import courtkit  # noqa: F401
import kit
import numpy as np
from noise import mix, rgb, smooth

import world_noise as wn
from game_view import UP, place
from light import Light
from rock import Beds, Cut, Wall, arch, cliff

from . import palette as P
from . import plants, pueblo
from .cover import cover  # noqa: F401

F = np.float32
LIGHT = Light()

BACK = 17          # where the back cliff's foot stands
LEDGE = 62         # how high the ledge above it lies
UPPER = 172        # and the land above the second cliff
SECOND = -74       # where that one stands
RIM = 42           # how high the rims to the sides are
FRONT = 938        # where the shelf breaks off
STREAM = -104      # how low the dry stream lies


def noise(x, y, wide, seed, octaves=4):
    """Noise lying on the ground: blobs `wide` px across, as deep as the camera squashes them."""
    return wn.at(x, y / 0.65, wide, 400 + seed, octaves)


def level(x, y):
    """The lie of the land without its small forms, in drawn px."""
    side = np.maximum(smooth(-52, -66, x), smooth(1652, 1666, x))
    up = RIM * side + 26 * np.maximum(smooth(-200, -520, x), smooth(1800, 2120, x))
    up = np.maximum(up, LEDGE * smooth(BACK - 48, BACK - 58, y))
    up = np.maximum(up, UPPER * smooth(SECOND - 78, SECOND - 90, y))
    return up + (STREAM - up) * smooth(FRONT - 30, FRONT - 22, y)


def wind(x, y, hazards):
    """How much of each point lies in the loose sand the wind blows over, and
    which way it blows there."""
    into, way = np.zeros_like(x), np.ones_like(x)
    for h in hazards:
        r = h["rect"]
        fray = (noise(x, y, 70, 3) - 0.5) * 60
        inside = np.minimum.reduce([x - r["x"], r["x"] + r["w"] - x, (y - r["y"]) * 1.4, (r["y"] + r["h"] - y) * 1.4])
        here = smooth(-9, 17, inside + fray * smooth(40, 0, inside) * 0.6)
        way = np.where(here > into, np.sign(h["push"]["x"]), way)
        into = np.maximum(into, here)
    return into, way


def ripples(x, y, way, long, seed):
    """Sand ripples across the wind: a long slope up, a short one down its lee."""
    bend = (noise(x, y, 210, seed) - 0.5) * 95 + (noise(x, y, 60, seed + 1) - 0.5) * 12
    phase = (x * way + bend) / long
    t = phase - np.floor(phase)
    return np.where(t < 0.72, t / 0.72, (1 - t) / 0.28)


def lie(x, y, layout, dressed):
    broad, mid, fine = noise(x, y, 420, 10), noise(x, y, 110, 11), noise(x, y, 26, 12)
    up = level(x, y) + (broad - 0.5) * 2.4 + (mid - 0.5) * 1.2
    colour = mix(rgb(P.SAND), rgb(P.SAND_LIT), smooth(0.36, 0.64, broad * 0.65 + mid * 0.35))
    # Red dust from the cliffs lies deeper toward the edges, and the sand is banked there.
    edge = np.minimum.reduce([x + 30, 1630 - x, y - 4, 940 - y])
    near = smooth(95, 0, edge + (mid - 0.5) * 80) * smooth(-30, 0, edge)
    colour = mix(colour, rgb(P.SAND_DEEP), near * 0.62)
    up += 7 * smooth(34, 0, edge + (fine - 0.5) * 22) * smooth(-24, -4, edge)
    # Faint ripples off to the sides, none in the middle where people fight.
    calm = smooth(0.30, 0.95, np.hypot((x - 800) / 900, (y - 450) / 560))
    wave = ripples(x, y, np.ones_like(x), 21, 20) * smooth(0.46, 0.62, noise(x, y, 260, 13)) * calm
    up += wave * 1.0
    colour = colour * (1 + (wave - 0.3 * (wave > 0)) * 0.035)[..., None]
    low = smooth(-60, -90, up)
    # Down there a stream ran: smooth silt along its bend, deeper color on its banks.
    bed = np.abs(y - 1180 - 90 * np.sin(x / 420) - (broad - 0.5) * 160)
    colour = mix(colour, mix(mix(rgb(P.WASH), rgb(P.WASH_DEEP), 0.55 * smooth(90, 260, bed)), rgb(P.WASH_LIT), smooth(0.3, 0.7, mid) * smooth(130, 40, bed)), low)
    if dressed:
        into, way = wind(x, y, layout["hazards"])
        wave = ripples(x, y, way, 17, 30)
        streak = smooth(0.52, 0.74, wn.at(x / 7, y, 11, 455, 3))
        loose = mix(rgb(P.LOOSE), rgb(P.LOOSE_LIT), np.clip(wave * 0.75 + streak * 0.35, 0, 1))
        loose = mix(loose, rgb(P.LOOSE_DEEP), smooth(0.35, 0.0, wave) * 0.30)
        colour = mix(colour, loose, into * 0.85)
        up += into * (1.6 + 1.9 * wave)
    return up.astype(F), (colour * (0.97 + 0.06 * fine[..., None])).astype(F)


def on(x, y):
    """Where a thing stands on the land."""
    a, b = np.array([[x]], F), np.array([[y]], F)
    return tuple(float(v) for v in place(x, y, float(level(a, b)[0, 0])))


def cliffs():
    beds = Beds(P.RED)
    face = Cut(profile=((0, 0), (0.45, 0.04), (0.52, 0.12), (1, 0.17)), lumps=0.13, skirt=0.07, cracks=0.11)
    tall = Cut(profile=((0, 0), (0.28, 0.05), (0.34, 0.17), (0.68, 0.23), (0.74, 0.36), (1, 0.42)), lumps=0.20, cracks=0.15, apart=0.8, skirt=0.10, fine=0.028)
    low = Cut(profile=((0, 0), (1, 0.05)), lumps=0.10, cracks=0.10, round=0.06, dust=0.06)
    front = Cut(profile=((0, -0.10), (0.4, 0.0), (0.46, 0.06), (1, 0.10)), lumps=0.12, cracks=0.13, round=0.03, skirt=0.10, fine=0.024)
    cliff("back", [(-830, BACK), (2430, BACK)], lambda s: LEDGE + 7 * np.sin(s / 170), P.RED, beds, Wall((100, 260), 74, 7, 8, face), seed=3)
    cliff("second", [(-830, SECOND), (2430, SECOND)], lambda s: UPPER + 16 * np.sin(s / 310 + 1), P.RED, beds, Wall((190, 430), 110, 20, 15, tall), foot=LEDGE - 8, seed=5)
    cliff("west", [(-14, 936), (-14, 6)], RIM + 7, P.RED, beds, Wall((90, 210), 66, 9, 6, low), foot=-6, seed=8)
    cliff("east", [(1614, 6), (1614, 936)], RIM + 7, P.RED, beds, Wall((90, 210), 66, 9, 6, low), foot=-6, seed=9)
    cliff("front", [(-20, FRONT), (1620, FRONT)], -1, P.RED, beds, Wall((90, 240), 46, 5, 2, front), foot=STREAM - 6, seed=11)
    for name, x0, x1, seed in (("front-west", -830, -16, 12), ("front-east", 1616, 2430, 13)):
        cliff(name, [(x0, FRONT), (x1, FRONT)], RIM + 8, P.RED, beds, Wall((130, 260), 70, 12, 10, front), foot=STREAM - 6, seed=seed)
    arch("arch", ((1070, -40), (1240, -36)), LEDGE, 78, (0.24, 0.15), P.SMALL, Beds(P.SMALL), seed=2)


def grown():
    """Cacti and tussocks: on the ledge, the rims and by the stream, never where people fight."""
    r = np.random.default_rng(17)
    big = [plants.saguaro(1), plants.saguaro(2, 1.0, ((-1, 0.45, 0.24, 0.40),)), plants.saguaro(3, 1.45, ((1, 0.5, 0.25, 0.42), (-1, 0.38, 0.28, 0.6)))]
    small = [plants.barrel(1), plants.prickly_pear(1), plants.prickly_pear(2), plants.dry_grass(1), plants.dry_grass(2)]
    for k, (x, y) in enumerate(((96, -34), (262, -48), (322, -40), (760, -46), (930, -36), (1330, -46), (1512, -36), (-120, 210), (-90, 640), (1716, 330), (1690, 760), (-330, 420), (1960, 520), (-420, 820), (2080, 130))):
        kit.stand(big[k % 3], on(x, y), float(r.uniform(0.82, 1.05)), float(r.uniform(-0.5, 0.5)), 3, bool(k % 2))
    for k in range(120):
        spot = k % 4
        x = float(r.uniform(-780, 2380)) if spot != 1 else float(r.choice((-1, 1)) * r.uniform(850, 1500) + 800)
        y = (float(r.uniform(-66, -30)), float(r.uniform(20, 900)), float(r.uniform(980, 1500)), float(r.uniform(-330, -130)))[spot]
        if spot == 0 and (1070 < x < 1250 or 380 < x < 720):
            continue
        kit.stand(small[int(r.integers(5))], on(x, y), float(r.uniform(0.8, 1.15)), float(r.uniform(0, 6)), 3)


def talus():
    """What has come down from the cliffs, at their feet, and stones in the stream bed."""
    r = np.random.default_rng(23)
    s = kit.Shape("talus")
    tones = [kit.hue(P.RED.tones[k], second=P.RED.tones[(k + 1) % 5], grain=16, bump=0.4, worn=0.3, vary=0) for k in range(4)]
    spots = [(float(r.uniform(-780, 2380)), BACK + float(r.uniform(-4, 9)), 3 + 8 * float(r.random()) ** 2.5) for _ in range(90)]
    spots += [(float(r.uniform(-780, 2380)), SECOND + float(r.uniform(2, 16)), 4 + 10 * float(r.random()) ** 2) for _ in range(90)]
    spots += [(float(r.uniform(-780, 2380)), FRONT + float(r.uniform(8, 60)), 5 + 20 * float(r.random()) ** 2.5) for _ in range(120)]
    spots += [(float(r.uniform(-780, 2380)), float(r.uniform(1050, 1600)), 5 + 22 * float(r.random()) ** 3) for _ in range(90)]
    for k, (x, y, q) in enumerate(spots):
        a, b, c = on(x, y)
        s.use(tones[k % 4]).ball((a, b, c + q / 260), q / 100, (1.2, 1, 0.8), 2 if q < 12 else 3, 0.38)
    kit.stand(s.mesh(), (0, 0, 0), index=3)


def stand_round(layout, part):
    if part != "cover":
        cliffs()
        grown()
        talus()
        pueblo.stand(on)
