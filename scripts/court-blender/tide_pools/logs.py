"""Hollow logs to hide behind: one sawn, one that a storm broke. Each lies
along its solid footprint, its bark to us and one end open."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from noise import mix, rgb, smooth
from rock import sheet

import world_noise as wn
from game_view import place

from . import blades
from . import palette as P

F = np.float32
R = 0.325           # its radius, in units: as tall as its footprint leaves room for
HOLE = 0.60         # how much of it is hollow
FINE = 0.0085


def _at(u, v, wide, seed, octaves=4):
    return wn.at(np.asarray(u, F), np.asarray(v, F), wide, 1200 + seed, octaves)


def _bark(u, a, seed):
    """Bark over (u along, a round, units): how far it stands proud (0 to 1) and its color."""
    twist = a + 0.05 * np.sin(u * 2.3 + seed)
    # Long plates, parted by furrows that run along it and now and then join.
    furrow = np.abs(_at(u / 5.0, twist, 0.060, seed, 2) - 0.5) * 2
    across = np.abs(_at(u, twist / 3.0, 0.11, seed + 8, 2) - 0.5) * 2
    plate = _at(u / 3.0, twist, 0.05, seed + 1, 3)
    proud = smooth(0.03, 0.26, furrow) * (0.55 + 0.45 * smooth(0.02, 0.14, across)) * (0.70 + 0.30 * plate)
    colour = mix(rgb(P.BARK_DARK), rgb(P.BARK), smooth(0.08, 0.45, proud))
    colour = mix(colour, rgb(P.BARK_LIT), smooth(0.55, 0.92, proud))
    return proud, colour


def trunk(name, x0, x1, y, seed, cut, jag, stripped=None):
    """A lying trunk from x0 to x1 (units), its middle line over y. `cut`: how
    far its open end slants to us; `jag`: how deep the other end is splintered."""
    n = int(math.tau * R / FINE)
    # The seam lies underneath, where nobody looks.
    t = np.linspace(-math.pi / 2, 1.5 * math.pi, n)
    toward = -np.cos(t)                                       # 1 on our side
    start = x0 + cut * R * (1 + toward)
    splinter = np.abs(_at(t * 1.7, np.zeros(n) + seed, 0.10, seed + 5, 3) - 0.5) * 2
    end = x1 - 0.16 * R * (1 + toward) - jag * (0.25 + 1.5 * splinter) * (0.55 + 0.45 * toward)
    v = np.linspace(0, 1, int((x1 - x0) / FINE))[:, None]
    u = start[None] + (end - start)[None] * v
    a = np.broadcast_to((t * R)[None], u.shape)
    proud, colour = _bark(u, a, seed)
    up = np.broadcast_to(np.sin(t)[None], u.shape)
    r = R * (0.915 + 0.085 * proud) * (1 - 0.035 * _at(u, a, 0.9, seed + 2, 2))
    if stripped:
        # A stretch where the bark has come off: pale bare wood, a little lower.
        s0, s1 = stripped
        bare = smooth(s0, s0 + 0.07, u + (proud - 0.5) * 0.10) * smooth(s1, s1 - 0.07, u + (proud - 0.5) * 0.10) * smooth(-0.55, -0.30, up) * smooth(0.62, 0.42, up + (proud - 0.5) * 0.3)
        grain = _at(u / 9, a, 0.05, seed + 7, 3)
        colour = mix(colour, mix(rgb(P.HEART), rgb(P.HEART_LIT), grain) * 0.92, bare)
        r = r * (1 - bare) + R * (0.89 + 0.012 * grain) * bare
    moss = smooth(0.42, 0.72, up + (_at(u, a, 0.30, seed + 3) - 0.5) * 1.5) * smooth(0.40, 0.56, _at(u, a, 0.42, seed + 4, 4))
    tuft = 0.6 * _at(u, a, 0.05, seed + 6, 3) + 0.4 * _at(u, a, 0.016, seed + 14, 2)
    colour = mix(colour, mix(rgb(P.MOSS), rgb(P.MOSS_LIT), 0.25 + 0.75 * smooth(0.40, 0.66, tuft) * smooth(-0.1, 0.8, up)), smooth(0.25, 0.75, moss + (tuft - 0.5) * 0.9) * 0.94)
    r = np.minimum(r + moss * (0.010 + 0.014 * tuft), R)
    # Its underside is dark with damp.
    colour = colour * (1 - 0.35 * smooth(-0.35, -0.95, up))[..., None]
    ring = lambda q, x: (x, y + np.cos(t) * q, R + np.sin(t) * q)
    skins = [(*ring(r, u), colour)]
    skins.append(_mouth(ring, r[0], start, 1, t, seed))
    skins.append(_mouth(ring, r[-1], end, -1, t, seed + 9))
    for k, (x, b, z, c) in enumerate(skins):
        flip = slice(None, None, -1) if k == 2 else slice(None)
        sheet(f"{name}-{k}", np.broadcast_to(x, z.shape)[flip], b[flip], z[flip], c[flip], index=THING)


def _along(a, b, t):
    """`mix` along a single row of points."""
    return mix(a, b, np.asarray(t)[None])[0]


def _mouth(ring, r, x, way, t, seed):
    """An end of the trunk: its rings of wood, and the hollow going in."""
    rows = []
    for q in np.linspace(1.0, HOLE, 22):
        grain = 0.5 + 0.5 * math.sin(q * 92)
        speck = _at(t * 2.2, np.zeros_like(t) + q * 3, 0.10, seed + 11, 3)
        wood = _along(rgb(P.HEART), rgb(P.HEART_LIT), 0.55 * grain + 0.5 * (speck - 0.2))
        crack = smooth(0.10, 0.02, np.abs(_at(t * 0.9, np.zeros_like(t), 0.35, seed + 12, 2) - 0.5) * 2)
        wood = _along(wood, rgb(P.BARK_DARK), 0.55 * crack)
        if q > 0.955:
            wood = np.broadcast_to(rgb(P.BARK_DARK), wood.shape)
        rows.append((x + way * 0.010 * (1 - q), *ring(r * q, x)[1:], wood))
    hole = r * HOLE * (0.95 + 0.10 * _at(t * 1.4, np.zeros_like(t), 0.5, seed + 13, 2))
    for deep, dark in ((0.012, 0.75), (0.06, 0.45), (0.16, 0.25), (0.40, 0.10), (0.41, 0.10)):
        shut = 0.02 if deep == 0.41 else 1.0
        rows.append((x + way * deep, *ring(hole * shut, x)[1:], np.broadcast_to(mix(rgb(P.HOLLOW), rgb(P.HEART), dark), (len(t), 3))))
    return tuple(np.stack(v) for v in zip(*rows))


def on_it(name, x, y, round_, seed, bits):
    """What has settled on a trunk. Each bit: (kind, units along from its
    middle, how far round toward us from its top, how big)."""
    s = kit.Shape(name, seed)
    for kind, along, a, big in bits:
        out = (0.0, -math.sin(a), math.cos(a))
        at = (x + along * round_, y + out[1] * R * 0.95, R + out[2] * R * 0.95)
        if kind == "shelf":
            _shelf(s, at, big)
        elif kind == "cap":
            _cap(s, at, big)
        elif kind == "stub":
            _stub(s, at, out, big, round_)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _shelf(s, at, big):
    """Bracket fungi, one over the other, level as they always grow."""
    skin = kit.hue(P.CAP_PALE, second=P.HEART, tips=None, mottle=0.12, worn=0.45, vary=0)
    for k, (dx, dz, q) in enumerate(((0, 0, 1.0), (0.10, 0.045, 0.72), (-0.09, -0.05, 0.62))):
        s.use(skin).ball((at[0] + dx * big, at[1] - 0.012, at[2] + dz * big), 0.085 * big * q, (1.25, 0.85, 0.26), 3, 0.10)


def _cap(s, at, big):
    """A small red-capped mushroom with pale dots."""
    x, y, z = at
    tall = 0.075 * big
    s.use(kit.hue("#f1e6cc", worn=0, mottle=0.05)).tube([(x, y, z - 0.02), (x, y - 0.006, z + tall)], [0.016 * big, 0.013 * big], 8)
    s.use(kit.hue(P.CAP, second="#b4402c", worn=0.2, mottle=0.08, vary=0)).ball((x, y - 0.006, z + tall), 0.046 * big, (1, 1, 0.68), 3)
    s.use(kit.hue("#fff3da", worn=0, mottle=0.02))
    for dx, dy, dz in ((-0.018, -0.032, 0.016), (0.020, -0.028, 0.020), (0.002, -0.014, 0.030)):
        s.ball((x + dx * big, y - 0.006 + dy * big, z + tall + dz * big), 0.0085 * big, (1, 1, 0.7), 1)


def _stub(s, at, out, big, way):
    """What is left of a bough: bark round pale wood."""
    x, y, z = at
    tip = (x + 0.10 * way * big, y + out[1] * 0.13 * big, z + out[2] * 0.13 * big)
    s.use(kit.hue(P.BARK, second=P.BARK_DARK, wood=True, worn=0.3)).tube([(x - 0.02 * way, y + 0.05, z - 0.06), at, tip], [0.085 * big, 0.066 * big, 0.056 * big], 12)
    s.use(kit.hue(P.HEART_LIT, second=P.HEART, worn=0)).ball(tip, 0.047 * big, (0.8, 0.9, 0.8), 2)


def at_its_foot(name, x0, x1, front, seed):
    """Grass that grew up against it, on its own ground."""
    r = np.random.default_rng(seed)
    n = 260
    x = x0 + 6 + (x1 - x0 - 12) * r.random(n)
    keep = _at(x / 100, np.zeros(n), 0.22, seed + 20, 2) > 0.50
    n = int(keep.sum())
    blades.grass(name, x[keep], np.full(n, front - 1.5) - 3 * r.random(n), np.zeros(n), 9 * r.uniform(0.6, 1.2, n), P.GRASS, seed, 0.6, 2.2, (0.8, 1.0, 1.12, 1.28))


# Two logs that are not each other turned round.
SAWN = dict(cut=0.62, jag=0.09, stripped=(0.30, 0.62), bits=(("shelf", 0.42, 1.02, 1.0), ("cap", -0.20, 0.72, 0.95), ("cap", -0.11, 0.86, 0.68), ("stub", 0.72, 0.80, 0.9)))
BROKEN = dict(cut=0.40, jag=0.17, stripped=(0.95, 1.22), bits=(("stub", -0.28, 0.62, 1.15), ("shelf", 0.02, 1.12, 1.15), ("shelf", 0.52, 0.86, 0.8), ("cap", 0.66, 0.60, 0.8)))


def log(name, foot, make, turned, seed):
    """A log on its footprint (px). `turned`: its open end on the right."""
    import bpy
    before = set(bpy.data.objects)
    x, _, w, h = foot
    a, front, _ = (float(v) for v in place(x + w / 2, foot[1] + h - 1.2))
    # A round thing's lowest seen edge lies this far in front of its middle line.
    y = front + (R * 100 - R * 76) / 65
    half = w / 200 - 0.008
    trunk(name, -half, half, 0.0, seed, make["cut"], make["jag"], tuple(-half + v for v in make["stripped"]))
    on_it(name + "-bits", 0.0, 0.0, 1, seed, make["bits"])
    for o in set(bpy.data.objects) - before:
        o.location, o.scale = (a, y, 0), (-1 if turned else 1, 1, 1)
    at_its_foot(name + "-foot", x, x + w, foot[1] + h - 1, seed)
    return list(set(bpy.data.objects) - before)
