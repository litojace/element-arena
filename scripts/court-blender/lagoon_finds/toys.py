"""What a child left: a sandcastle with a corner that gave way, its leaf for a
flag, and the bucket and spade it was made with."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from noise import mix, rgb, smooth

from built import Built
from raid_lagoon import molded
from raid_lagoon import palette as P

from . import palette as C
from .place import heap, rough

# What turns the castle's sand (linear light) into the hills'.
GOLDEN = 1.10, 0.93, 0.62, 1


def sunny(thing):
    """Damp sand of these gold hills, not of the arena's cooler castle."""
    tint = thing.data.color_attributes["tint"].data
    seen = np.empty(len(tint) * 4, np.float32)
    tint.foreach_get("color", seen)
    tint.foreach_set("color", (seen.reshape(-1, 4) * np.float32(GOLDEN)).ravel())


def tower(spot, name, across, back, wide, high, teeth, seed):
    """Out of the small bucket: a groove under its rim, and battlements."""
    x, y, r = spot.x + across, spot.y - back * 0.65, wide / 2
    sunny(molded.turned(name, x, y, ((r * 1.10, 0), (r * 1.02, high * 0.10), (r * 0.94, high * 0.72), (r * 0.90, high * 0.76), (r * 1.02, high * 0.80),
                               (r * 1.02, high * 0.97), (r * 0.97, high), (r * 0.58, high), (r * 0.5, high * 0.93), (0, high * 0.93)), seed, step=0.7))
    for k in range(teeth):
        a = math.tau * (k + 0.5) / teeth
        sunny(molded.tooth(f"{name}-{k}", x + r * 0.80 * math.cos(a), y - r * 0.80 * 0.65 * math.sin(a), a + math.pi / 2, math.tau * r * 0.8 / teeth * 0.62, r * 0.36, high - 1, high + 0.22 * wide, seed * 20 + k))


def opening(spot, across, back, r, wide, foot, high):
    """An arch pressed into a tower that faces us."""
    a, v = np.meshgrid(np.linspace(-1, 1, 25), np.linspace(0, 1, 16))
    turn = a * wide / 2 / r
    up = foot + (high - foot) * v * np.sqrt(np.clip(1 - 0.72 * (a * smooth(0.35, 1.0, v)) ** 2, 0, 1))
    for grow, out, tone in ((1.35, 0.5, P.SCRATCH), (1.0, 1.0, "#3d2c20")):
        spot.skin(f"door-{grow}-{across}-{foot}", across + (r + out) * np.sin(turn * grow), back - (r + out) * np.cos(turn * grow), foot + (up - foot) * (1 + (grow - 1) * 0.45), np.broadcast_to(rgb(tone), (*a.shape, 3)))


def leaf(spot, across, back, low, high):
    """A leaf on a stick."""
    s = Built("flagpole")
    s.use(P.wood("#8d6a48"))
    s.tube([spot.point(across, back, low), spot.point(across + 1.2, back, high)], 0.011, 7)
    s.done()
    t, w = np.meshgrid(np.linspace(0, 1, 30), np.linspace(-1, 1, 11), indexing="ij")
    half = 6.2 * np.sin(np.pi * t ** 0.75) ** 0.8
    veins = smooth(0.25, 0.0, np.abs(w)) + 0.5 * smooth(0.75, 1.0, np.cos((t - 0.22 * np.abs(w)) * 42))
    colour = mix(rgb("#62b05f"), rgb("#d2ec9c"), np.clip(0.75 * veins, 0, 1)) * (1 - 0.12 * (w < 0))[..., None]
    spot.skin("leaf", across + 1 + 18 * t, back + 1.6 * np.sin(t * 5), high - 5 + 2.4 * np.sin(t * 3.6) + w * half, colour)


def castle(spot):
    heap(spot, "castle-foot", 2, 2, 41, 27, 4.5, 3)
    tower(spot, "keep", -2, 12, 25, 33, 6, 5)
    tower(spot, "left", -20, -3, 20, 21, 5, 9)
    tower(spot, "gate", 2, -7, 21, 19, 0, 13)
    for k, x in enumerate((-5.5, 2, 9.5)):
        sunny(molded.tooth(f"gate-{k}", spot.x + x, spot.y + 0.65 * 13.5 - 1.5, 0, 4.6, 4, 18, 23.5, 77 + k))
    opening(spot, 2, -7, 10.4, 9.5, 1, 13)
    opening(spot, -2, 12, 11.6, 4.6, 21, 27.5)
    opening(spot, -20, -3, 9.4, 4.2, 9, 14.5)
    heap(spot, "doorstep", 2, -19, 9, 4, 2.6, 21)
    leaf(spot, -2, 12, 28, 60)
    fallen(spot, 22, 3)


def fallen(spot, across, back):
    """The tower that gave way: what still stands of it, and the slide."""
    x, y = np.meshgrid(np.linspace(-15, 24, 150), np.linspace(-20, 15, 140))
    r, t = np.hypot(x, y), np.arctan2(y, x)
    lump = rough(x, y, 7, 53)
    wall = (6 + 15 * smooth(-0.35, 0.8, np.cos(t - 2.3)) + 2.2 * rough(t * 9 + 40, 0 * t, 4, 51)) * smooth(11.2, 9.6, r + 0.5 * lump)
    wall = wall * (1 - 0.35 * smooth(7.5, 5.5, r))
    slide = 11.5 * np.exp(-(((x - 5) / 10.5) ** 2 + ((y + 5) / 8.0) ** 2)) * (1 + 0.16 * lump)
    up = np.maximum(wall, slide) - 0.9
    dry = np.clip(up / 20 + 0.22 * lump, 0, 1)
    colour = mix(rgb(P.MOLDED), rgb(P.DRIED), smooth(0.15, 0.8, dry)) * (1 + 0.06 * rough(x, y, 2.5, 57))[..., None]
    sunny(spot.skin("fallen", across + x, back + y, up, colour))
    s = Built("crumbs", 4)
    s.use(kit.hue("#d9bd88", mottle=0.10, vary=0))
    for x, y, size in ((15, -9, 3.2), (9, -14, 2.3), (20, -3, 2.1), (17, -15, 1.5), (2, -15, 1.6)):
        s.ball(spot.point(across + x * 0.8, back + y * 0.8, size * 0.5), size / 100, (1.2, 1, 0.8), 2, 0.35)
    s.done()


def bucket(spot):
    """On its side where it was dropped, the last of the sand run out of it."""
    heap(spot, "spill", 17, -7, 15, 10, 5, 8)
    t, v = np.meshgrid(np.linspace(0, math.tau, 80, endpoint=False), np.linspace(0, 1, 60))
    # Its skin from the middle of the bottom, up the side, round the lip, in.
    far = np.interp(v, (0, 0.12, 0.16, 0.62, 0.66, 0.70, 0.74, 1), (0, 8.2, 8.8, 11.6, 13.0, 12.8, 10.8, 8.0))
    along = np.interp(v, (0, 0.12, 0.16, 0.62, 0.66, 0.70, 0.74, 1), (0, 0, 0.8, 21, 21, 23.4, 23.4, 3))
    colour = np.broadcast_to(rgb("#4f93d6"), (*t.shape, 3)).copy()
    colour = mix(colour, rgb(C.CORK_BAND), smooth(0.02, 0.01, np.abs(v - 0.47) - 0.035) * 0.95)
    colour = mix(colour, rgb("#2d5f97"), 0.55 * smooth(0.75, 0.85, v))
    lie, turn = 0.16, -0.62
    x, y, z = along * math.cos(lie) - far * np.sin(t) * math.sin(lie), far * np.cos(t), along * math.sin(lie) * -1 + far * np.sin(t) * math.cos(lie) + 12.2
    cos, sin = math.cos(turn), math.sin(turn)
    place = lambda a, b: (-3 + a * cos - b * sin, 6 + a * sin + b * cos)
    spot.skin("bucket", *place(x, y), z, colour, around=True)
    s = Built("handle")
    s.use(P.toy("#f0e4cd"))
    arc = [(21.5 + 9 * math.sin(a), 13 * math.cos(a), 3.0) for a in np.linspace(0, math.pi, 21)]
    s.tube([spot.point(*place(a, b), c) for a, b, c in arc], 0.011, 8)
    s.done()


# How much deeper than its tip the spade went in (px).
SUNK = 3.0


def spade(spot, across, back):
    """Pushed into the sand, a good third of its blade in it, as it was left."""
    lean = lambda up, side=0.0: spot.point(across + side + 0.20 * up, back, up - SUNK)
    s = Built("spade")
    s.use(P.wood("#c9a06c"))
    s.tube([lean(9), lean(34)], 0.0165, 10)
    s.use(P.toy())
    s.tube([lean(35, -5.5), lean(36, 5.5)], 0.021, 10)
    s.tube([lean(12), lean(16)], 0.024, 10)
    s.done()
    v, w = np.meshgrid(np.linspace(0, 1, 20), np.linspace(-1, 1, 15), indexing="ij")
    half, up = 7.0 * smooth(1.25, 0.6, v) ** 0.5, 13 - 16 * v
    spot.skin("blade", across + 0.20 * up + w * half, back - 1.6 * w * w - 0.5, up - SUNK, np.broadcast_to(rgb("#4f93d6"), (*v.shape, 3)) * (1 + 0.10 * smooth(0.5, 0.9, np.abs(w)))[..., None])
    heap(spot, "spade-foot", across, back - 3, 13, 7, 7.0, 15)
