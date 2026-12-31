"""The seven notes: where each one's stone lies on the paved floor, the way it
comes there over the ground, and the light that runs along it all once First
Tussle is won (runnels.ts, veins.ts)."""
import math

import numpy as np

import kit
import lamps
from camera import GROUND, UNIT
from kinds import FIRE, LITTLE
from kit import Shape, hue

from . import palette as P
from .wood import smooth_line

X, Y, R = 22.59, -0.16, 3.55        # the paved floor: its middle and its rim
TOP = 0.075                         # how high it stands
HEART, RING = 0.96, 3.18            # its heart, and the channel round it
FIRST = 5                           # the note at the back's first place

# Each note's way over the ground, from its root's foot (x, row).
WAYS = (((1922, 464), (1888, 486), (1862, 520), (1868, 552)), ((2106, 484), (2106, 494)), ((2432, 408), (2446, 434), (2428, 464)), ((2828, 408), (2830, 440), (2784, 474), (2690, 500), (2626, 534)),
        ((2596, 780), (2594, 742)), ((2288, 790), (2282, 760)), ((1846, 780), (1880, 750), (1940, 722)))


def turn(note):
    """The way from the floor's middle to a note's stone."""
    return -(-0.25 + ((note + FIRST) % 7 + 0.5) / 7) * math.tau


def on_floor(a, r, z=TOP):
    return X + r * math.cos(a), Y + r * math.sin(a), z


def run(note, ground):
    """The way a note takes over the ground to its stone."""
    pts = [(x / UNIT, GROUND.y_at(row)) for x, row in WAYS[note]] + [on_floor(turn(note), R + 0.06)[:2]]
    line = smooth_line([(x, y, 0) for x, y in pts])
    return [(x, y, float(ground(x, y))) for x, y, _ in line]


def strip(s, points, wide, up):
    """A flat band along points on the ground."""
    p = np.array(points)
    way = np.gradient(p[:, :2], axis=0)
    way /= np.linalg.norm(way, axis=1)[:, None]
    off = np.stack([-way[:, 1], way[:, 0]], -1) * wide
    s.sheet([[(x + k * ox, y + k * oy, z + up) for (x, y, z), (ox, oy) in zip(p, off)] for k in (-1, 1)])


def beds(ground):
    """The dry runnels: a dark bed between two rows of small stones."""
    s = Shape("runnels", 4)
    dark = hue("#2a2338", mottle=0.1, worn=0, vary=0)
    tones = [hue(c, second=P.JOINT, mottle=0.16, grain=14, bump=0.4, worn=0.4, vary=0) for c in (P.SLATE_DARK, P.SLATE)]
    for note in range(7):
        line = run(note, ground)
        s.use(dark)
        strip(s, line, 0.085, 0.022)
        way = np.gradient(np.array(line)[:, :2], axis=0)
        way /= np.linalg.norm(way, axis=1)[:, None]
        gone = 0.0
        for i, (x, y, z) in enumerate(line):
            gone += 0 if i == 0 else math.dist(line[i - 1][:2], (x, y))
            if gone < 0.13:
                continue
            gone = 0.0
            for k in (-1, 1):
                px, py = x - k * way[i][1] * 0.125, y + k * way[i][0] * 0.125
                s.use(tones[s.rnd.randrange(2)]).box((px, py, float(ground(px, py)) + 0.018), (0.115, 0.060, 0.055), 0.014, (0, 0, math.atan2(way[i][1], way[i][0]) + s.rnd.uniform(-0.12, 0.12)))
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def _light(s, colour, points, wide, up):
    """A line of light: its colour, and white in its middle."""
    s.use(hue(colour, glow=1.0, mottle=0.03, worn=0, vary=0))
    strip(s, points, wide, up)
    s.use(hue("#fffaf0", glow=1.0, mottle=0, worn=0, vary=0))
    strip(s, points, wide * 0.34, up + 0.004)


def awake(ground):
    """The notes' light: over the ground, round the channel to the halfway of
    both neighbors, and in along a spoke to the green heart."""
    s = Shape("note-light")
    for note, colour in enumerate(P.NOTES):
        a = turn(note)
        _light(s, colour, run(note, ground), 0.060, 0.040)
        _light(s, colour, [on_floor(a + t, RING) for t in np.linspace(-math.pi / 7, math.pi / 7, 26)], 0.050, 0.012)
        _light(s, colour, [on_floor(a, r) for r in np.linspace(RING, HEART + 0.03, 14)], 0.022, 0.012)
        s.use(hue(colour, glow=1.0, mottle=0.03, worn=0, vary=0)).lathe([(0.17, TOP), (0.17, TOP + 0.030), (0.001, TOP + 0.032)], 24, on_floor(a, RING, 0))
        x, y, _ = on_floor(a, RING)
        lamps.light((x, y, 0.42), 15, colour, 0.2)
        mid = run(note, ground)
        for x, y, z in mid[8::14]:
            lamps.light((x, y, z + 0.30), 6, colour, 0.15)
    kit.stand(s.mesh(), (0, 0, 0), index=FIRE).visible_shadow = False
    lamps.light((X, Y, 0.9), 34, P.EIGHTH, 0.4)
    lamps.light((X, Y + 1.5, 0.9), 16, "#ffe6a8", 0.3)
