"""The dry-stone wall behind the court, laid in level courses, with one long
loaf of snow on it that droops over its front and drips."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import LITTLE, THING

import world_noise as wn
from game_view import UP, place

from . import ground, skins, snow
from . import palette as P

F = np.float32
FROM, TO = -830, 2430
COURSE, COURSES = 8.6, 5     # how high a course is (drawn px), and how many
DEEP = 15                    # px of ground
TOP = COURSE * COURSES
THICK = 9.5                  # how deep the snow lies on it (drawn px)


def _tones():
    return [skins.skin(a, b, grain=13, bump=0.55, worn=0.45, mottle=0.18, crease=0.72) for a, b in ((P.SLATE, P.SLATE_DARK), (P.SLATE_LIT, P.SLATE), ("#767f98", "#8f96aa"), ("#8c8b9c", P.SLATE))]


def stones():
    """Level courses, every joint over the middle of a stone, as a mason lays them."""
    r, tones = np.random.default_rng(8), _tones()
    s = kit.Shape("dry-stone-wall")
    for c in range(COURSES):
        x = FROM - r.uniform(0, 20)
        while x < TO:
            wide = float(r.uniform(19, 40) * (1.12 - 0.07 * c))
            out, short = float(r.uniform(-1.3, 1.3)), float(r.uniform(0.0, 0.8))
            a, b, z = (float(v) for v in place(x + wide / 2, ground.WALL - DEEP / 2 - out, (c + 0.5) * COURSE - short / 2))
            s.use(tones[int(r.integers(4))]).box((a, b, z), ((wide - 1.5) / 100, DEEP / 65, (COURSE - 0.9 - short) / UP), 0.022)
            x += wide
    # What shows between them is dark.
    (a0, b0, _), (a1, b1, _) = place(FROM, ground.WALL - 2.6), place(TO, ground.WALL - DEEP)
    s.use(skins.skin("#3a4560", worn=0)).box(((a0 + a1) / 2, (b0 + b1) / 2, TOP / UP / 2 - 0.01), (a1 - a0, b1 - b0, TOP / UP - 0.03), 0.0)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _along(x, wide, seed, octaves=3):
    return wn.at(x.astype(F), np.zeros_like(x, F), wide, 740 + seed, octaves)


def snowed():
    """The snow on top: how far it droops over the front changes as one goes along."""
    xs = np.arange(FROM, TO + 4, 4.0)
    turn = np.linspace(0, 1, 15)
    x, t = np.meshgrid(xs, turn)
    thick = THICK * (0.45 + 0.75 * _along(x, 120, 1) + 0.35 * _along(x, 34, 4))
    droop = 1.5 + 17 * np.clip(_along(x, 42, 2) - 0.36, 0, 1)
    a = t * math.pi * 1.16 - 0.16 * math.pi        # from under its front lip over to the bank
    half = DEEP / 2 + 3.2 + 2.2 * (_along(x, 60, 5) - 0.5)
    y = ground.WALL - DEEP / 2 + half * np.cos(a)
    up = TOP - 1 + thick * np.sign(np.sin(a)) * np.abs(np.sin(a)) ** np.where(a > 0, 0.72, 1) - np.where(a < 0, droop * np.minimum(1, -a / 0.3), 0)
    i = np.arange(x.size).reshape(x.shape)
    faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    kit.stand(kit.raw_mesh("wall-snow", np.stack(place(x, y, up), -1).reshape(-1, 3), faces, skins.snow()), (0, 0, 0), index=THING)
    r, spots = np.random.default_rng(12), []
    for _ in range(165):
        at = float(r.uniform(FROM + 20, TO - 20))
        for k in range(int(r.integers(1, 5))):
            here = at + 5.6 * k + float(r.uniform(-1, 1))
            low = np.interp(here, xs, (TOP - 1 - droop[0]))
            px, py, pz = place(here, ground.WALL - DEEP / 2 + float(np.interp(here, xs, half[0])) * math.cos(0.16 * math.pi) + 0.4, float(low) - 3)
            spots.append((px, py, pz, float(r.uniform(8, 18)) * (1 - 0.15 * k)))
    kit.stand(snow.icicles("wall-ice", spots, 3, 1.5), (0, 0, 0), index=LITTLE)


def build():
    stones()
    snowed()
    # Blown against its foot here and there, low, and broken by the stones.
    r = np.random.default_rng(15)
    x = FROM
    while x < TO:
        wide = float(r.uniform(70, 190))
        if r.random() < 0.72:
            drift = snow.heap(f"wall-drift-{round(x)}", x, x + wide, ground.WALL - 6, ground.WALL + float(r.uniform(5, 9)), float(r.uniform(4, 8)), seed=int(x) % 97, power=0.8)
            kit.stand(drift, (0, 0, 0), index=THING)
        x += wide * float(r.uniform(0.8, 1.3))
