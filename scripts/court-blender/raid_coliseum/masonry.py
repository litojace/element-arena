"""Cut stone: courses of squared blocks, round drums, and the shapes the old
builders put on them. Places in the game's px, heights in drawn px."""
import math

import bpy
import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from rock import Beds, Cut, block

from game_view import DOWN, UP

from . import palette as P

SQUASH = DOWN / 100
# A dressed block: square, a little chipped, its rim bright. All marks stay
# small beside a course, or they would fold.
DRESSED = Cut(profile=((0, 0.010), (0.12, 0.0), (0.88, 0.0), (1, 0.008)), lumps=0.008, beds=0.004, cracks=0.016, apart=0.42, chips=0.006,
              dust=0.0, round=0.016, fine=0.010, lip=0.75, broken=0.014, sway=0.2, slope=0.012, split=0.7)
_beds = {}


def beds(stone):
    return _beds.setdefault(stone.seed, Beds(stone))


def square(cx, front, wide, deep, turn=0.0, soft=2.2):
    """The outline of a squared block, its corners just worn, turned a little
    about its middle: `wide` across and `deep` into the picture, both in px
    of ground, its near side at `front` when it isn't turned."""
    out, half = [], (wide / 2, deep / 2)
    for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for k in range(5):
            a = math.radians(a0 + 22.5 * k)
            out.append((sx * (half[0] - soft) + soft * math.cos(a), sy * (half[1] - soft) + soft * math.sin(a)))
    c, s = math.cos(turn), math.sin(turn)
    return [(cx + x * c - y * s, front + (x * s + y * c - half[1]) * SQUASH) for x, y in out]


def drum(cx, front, wide, flutes=0, cut=0.05):
    """A round outline `wide` px across, with hollows down its sides."""
    t = np.linspace(0, math.tau, 144, endpoint=False)
    r = wide / 2 * (1 - cut * (0.5 - 0.5 * np.cos(t * flutes)) ** 0.7) if flutes else np.full(144, wide / 2)
    return [(cx + q * math.cos(a), front + (q * math.sin(a) - wide / 2) * SQUASH) for q, a in zip(r, t)]


def course(name, cx, front, wide, deep, foot, top, stone=P.LIME, shares=(1,), turn=0.0, seed=1, cut=DRESSED):
    """One course: blocks side by side, `shares` of its width each."""
    out, x, whole = [], -wide / 2, sum(shares)
    for k, share in enumerate(shares):
        w = wide * share / whole
        mx, my = (x + w / 2) * math.cos(turn), (x + w / 2) * math.sin(turn) * SQUASH
        ring = square(cx + mx, front + my, w - (0.7 if len(shares) > 1 else 0), deep, turn)
        out.append(block(f"{name}-{k}", ring, top, stone, beds(stone), cut, foot=foot, seed=seed + k))
        x += w
    return out


def at(x, y, up=0.0):
    return x / 100, -y / DOWN, up / UP


def _stand(shape):
    return kit.stand(shape.mesh(), (0, 0, 0), index=THING)


def stud(name, x, y, up, r):
    """The gold boss every pillar of the coliseum wears, facing us."""
    s = kit.Shape(name).use(kit.hue(P.GOLD_DARK, worn=0.1, vary=0, rough=0.5))
    s.move(at(x, y, up), (math.pi / 2, 0, 0))
    s.lathe([(r * 1.16, -0.02), (r * 1.16, 0.012), (r * 0.92, 0.020)], 28)
    s.use(kit.hue(P.GOLD, second="#f2c25a", worn=0.5, vary=0, rough=0.38, metal=0.25))
    s.lathe([(r * 0.95, 0.0), (r * 0.95, 0.024), (r * 0.80, 0.036), (r * 0.70, 0.026), (r * 0.42, 0.044), (0.002, 0.050)], 28)
    return _stand(s)


def frieze(name, x0, x1, y, up, high):
    """A carved band on a front: a row of small horns' curls between two lines."""
    s = kit.Shape(name).use(kit.hue(P.LIME_DARK, second=P.CARVED, worn=0.45, vary=0, grain=22))
    z, h = up / UP, high / UP
    long, middle = (x1 - x0) / 100, (x0 + x1) / 200
    _, b, _ = at(0, y)
    for edge in (-0.5, 0.5):
        s.box((middle, b - 0.012, z + edge * h), (long, 0.03, h * 0.16), 0.004)
    many = max(2, round((x1 - x0) / (high * 0.92)))
    for k in range(many):
        cx, r = x0 / 100 + long * (k + 0.5) / many, h * 0.31
        coil = [(cx + r * (1 - u * 0.86) * math.cos(9.2 * u + 2.6), b - 0.016, z + r * (1 - u * 0.86) * math.sin(9.2 * u + 2.6)) for u in np.linspace(0, 1, 22)]
        s.tube(coil, np.linspace(h * 0.085, h * 0.05, 22).tolist(), 6)
    return _stand(s)


def crystals(name, spots):
    """Amber that grew out of the stone: (x, y, up, how tall in px, lean) each."""
    s = kit.Shape(name)
    body = kit.hue(P.AMBER, second=P.AMBER_LIT, worn=0.7, vary=0, rough=0.25, mottle=0.12, bump=0.05, glow=0.10)
    for k, (x, y, up, tall, lean) in enumerate(spots):
        s.use(body).crystal(at(x, y, up), tall / UP * 0.24, tall / UP, (0.12 - 0.3 * (k % 2), lean, 0.7 * k), 6)
    return _stand(s)


def vines(name, lines, seed=1, big=1.0):
    """Creepers that hang down a front: each a line of (x, y, up), its leaves
    along it, `big` times as large as on a pillar."""
    s = kit.Shape(name, seed)
    tones = [kit.hue(c, mottle=0.15, grain=30, bump=0.2, worn=0.25, vary=0) for c in P.LEAF]
    for line in lines:
        p = np.array([at(*q) for q in line])
        long = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))])
        s.use(tones[0]).tube([tuple(q) for q in p], 0.008, 5)
        for d in np.arange(0, long[-1], 0.017 * big):
            q = [float(np.interp(d, long, p[:, i])) for i in range(3)]
            r = s.rnd.uniform(0.022, 0.040) * big * (1 - 0.40 * d / long[-1])
            s.use(tones[s.rnd.choice((0, 1, 1, 2))])
            s.ball((q[0] + s.rnd.uniform(-0.05, 0.05), q[1] - 0.022, q[2] + s.rnd.uniform(-0.015, 0.015)), r, (1.0, 0.45, 0.85), 2)
    return _stand(s)


def joined(parts):
    """What is one thing to hide, to show and to draw round becomes one object."""
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts:
        o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    return parts[0]
