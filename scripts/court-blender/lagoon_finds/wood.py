"""Driftwood the sea has bleached, and who lives under it; a float on its rope."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from noise import mix, rgb, smooth

from built import Built

from . import palette as C
from .place import rough

TAU = 2 * np.pi


def limb(spot, name, points, radii, seed, knots=()):
    """A branch through (across, back, up): grain along it, knots, and broken
    ends as pale as bone."""
    way = np.linspace(0, len(points) - 1, 130)
    line = np.stack([np.interp(way, range(len(points)), axis) for axis in zip(*points)], -1)
    for _ in range(14):  # a limb bends, it has no corners
        line[1:-1] = (line[:-2] + 2 * line[1:-1] + line[2:]) / 4
    r = np.interp(way, range(len(radii)), radii)
    t = np.gradient(line, axis=0)
    t /= np.linalg.norm(t, axis=1)[:, None]
    side = np.cross(t, (0, 0, 1.0))
    side /= np.linalg.norm(side, axis=1)[:, None]
    over = np.cross(side, t)
    a = np.linspace(0, TAU, 56, endpoint=False)
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))])
    S, A = np.meshgrid(s, a, indexing="ij")
    wrap = np.abs(A - np.pi) * 6
    grain = rough(S / 7, wrap, 1.5, seed, 3)
    swell = 1 + 0.10 * rough(S, wrap, 14, seed + 1) + 0.055 * grain
    dark = smooth(0.0, 0.5, grain)
    for at, angle, wide in knots:
        d = np.hypot((S - at * s[-1]) / wide, (A - angle) * r[:, None] / wide * 1.2)
        swell += 0.20 * np.exp(-(d ** 2)) - 0.26 * np.exp(-((d / 0.45) ** 2))
        dark = np.maximum(dark * smooth(0.4, 1.0, d), np.maximum(smooth(0.5, 0.25, d), 0.8 * smooth(0.2, 0.0, np.abs(d - 0.85))))
    ends = np.minimum(S, s[-1] - S)
    pale = np.clip(0.75 * smooth(11, 1, ends) + 0.35 * np.clip(np.sin(A), 0, 1), 0, 1)
    colour = mix(rgb(C.DRIFT), rgb(C.BLEACHED), pale)
    colour = mix(colour, rgb(C.GRAIN), 0.62 * dark)
    shut = np.sqrt(np.clip(np.minimum(way, way[-1] - way) / way[-1] * 60, 0, 1))
    R = (r * shut)[:, None] * swell
    at = line[:, None] + side[:, None] * (R * np.cos(A))[..., None] + over[:, None] * (R * np.sin(A))[..., None]
    return spot.skin(name, at[..., 0], at[..., 1], at[..., 2], colour, around=True)


def driftwood(spot):
    limb(spot, "log", ((-35, 7, 3), (-22, 4, 9), (-4, 0, 13), (14, -2, 11), (30, 3, 7), (37, 6, 4)), (5.6, 7.6, 8.2, 7.4, 5.4, 3.6), 11,
         ((0.34, 4.3, 4.6), (0.66, 1.9, 3.6), (0.52, 1.2, 3.0)))
    limb(spot, "fork", ((-12, 2, 14), (-17, 5, 25), (-27, 7, 33)), (4.6, 3.3, 2.0), 23)
    limb(spot, "twig", ((14, -1, 12), (22, 0, 24), (24, 1, 30)), (3.4, 2.4, 1.6), 31)
    limb(spot, "root", ((27, 2, 7), (34, -5, 3), (42, -9, 1)), (3.8, 2.8, 1.6), 37)


def crab(spot, across, back, wide):
    """A little shore crab looking out from under the wood."""
    s = Built("crab")
    p = lambda x, y, z: spot.point(across + x * wide, back + y * wide, z * wide)
    u = wide / 100
    s.use(kit.hue(C.CRAB, mottle=0.10, vary=0, worn=0.5))
    s.ball(p(0, 0, 0.36), 0.52 * u, (1, 0.72, 0.52), 3)
    for side in (-1, 1):
        for k, a in enumerate((0.1, 0.55, 1.0)):
            s.tube([p(side * 0.42, 0.08 + 0.1 * k, 0.30), p(side * (0.72 + 0.05 * k), 0.1 + 0.3 * a - 0.2, 0.46), p(side * (0.95 + 0.02 * k), 0.32 * a - 0.2, 0.02)], [0.07 * u, 0.06 * u, 0.03 * u], 7)
        s.tube([p(side * 0.38, -0.26, 0.30), p(side * 0.64, -0.46, 0.30), p(side * 0.56, -0.66, 0.34)], 0.08 * u, 8)
        s.ball(p(side * 0.46, -0.78, 0.36), 0.22 * u, (1.1, 0.8, 0.8), 2)
        for tip in (-0.10, 0.14):
            s.tube([p(side * (0.46 + tip), -0.82, 0.40), p(side * (0.40 + tip * 1.3), -1.02, 0.44)], [0.09 * u, 0.03 * u], 7)
    s.use(kit.hue("#fffdf4", mottle=0, vary=0, worn=0))
    for side in (-1, 1):
        s.ball(p(side * 0.19, -0.26, 0.82), 0.155 * u, n=2)
    s.use(kit.hue("#26201f", mottle=0, vary=0, worn=0, rough=0.3))
    for side in (-1, 1):
        s.ball(p(side * 0.17, -0.40, 0.84), 0.09 * u, n=2)
    s.done()


def rope_and_float(spot):
    """A cork float with a painted band, its rope in a loose coil beside it."""
    s = Built("float")
    for strand in (0, math.pi):
        s.use(kit.hue((C.ROPE, "#b89a68")[strand > 0], mottle=0.06, vary=0, worn=0.2))
        line = []
        for v in np.linspace(0, 1, 420):
            a = 4.4 * math.pi * v + 0.6
            r = 15 - 5 * v + 1.2 * math.sin(2.3 * a)
            if v > 0.9:
                r += (v - 0.9) * 90
            twist = strand + 150 * v
            line.append(spot.point(-5 + r * 1.05 * math.cos(a) + 0.9 * math.cos(twist), 3 + r * 0.95 * math.sin(a), 1.6 + 2.6 * v + 0.9 * math.sin(twist)))
        s.tube(line, 0.0125, 7)
    s.done()
    t, a = np.meshgrid(np.linspace(-1, 1, 70), np.linspace(0, TAU, 48, endpoint=False), indexing="ij")
    r = 7.6 * np.clip(1 - np.abs(t) ** 5, 0, 1) ** 0.5 * (1 - 0.10 * t * t)
    pits = smooth(0.15, 0.5, rough(t * 14, np.abs(a - np.pi) * 7, 2.2, 41, 2))
    colour = mix(rgb(C.CORK), rgb(C.KNOT), 0.38 * pits)
    band = smooth(0.30, 0.25, np.abs(t))
    colour = mix(colour, rgb(C.CORK_BAND), band * 0.95)
    colour = mix(colour, rgb("#4f93d6"), smooth(0.13, 0.09, np.abs(t)))
    x, y, z = 13 * t, (r - 0.35 * pits * (1 - band)) * np.cos(a), (r - 0.35 * pits * (1 - band)) * np.sin(a)
    cos, sin = math.cos(0.45), math.sin(0.45)
    spot.skin("cork", 7 + x * cos - y * sin, -2 + x * sin + y * cos, 7 + z, colour, around=True)
