"""The bedspread people fight on: quilted in big diamonds, a round of its own in
the middle, a stitched border. All of it hardly raised and in nearly one tone, so
that nothing on it looks like an edge or a mark."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

import world_noise as wn

from . import palette as P
from . import plan

F = np.float32
SQUASH = 0.65
PUFF = 3.4      # how high the filling stands between two seams (drawn px)
BELOW = -480    # the ground under the clouds


def noise(x, y, wide, seed, octaves=3):
    return wn.at(x, y / SQUASH, wide, 3100 + seed, octaves)


def roll(i, j, k):
    return np.modf(np.abs(np.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453))[0]


def diamonds(x, y):
    """Px to the nearest seam, how far along it, and the patch's number."""
    u, v = (x - 800 + (y - 450) / SQUASH) / np.sqrt(2), (x - 800 - (y - 450) / SQUASH) / np.sqrt(2)
    d = plan.DIAMOND
    i, j = np.floor(u / d + 0.5), np.floor(v / d + 0.5)
    a, b = d / 2 - np.abs(u - i * d), d / 2 - np.abs(v - j * d)
    return np.minimum(a, b), np.where(a < b, v, u), roll(i, j, 1)


def middle(x, y):
    """The same for the round: rings and rays, its patches like a flower's."""
    dx, dy = x - plan.MIDDLE[0], y - plan.MIDDLE[1]
    r, turn = np.hypot(dx, dy), np.mod(np.arctan2(dy, dx) / (2 * np.pi), 1)
    edge, along, patch = np.full_like(x, 99), np.zeros_like(x), np.zeros_like(x)
    rims = (0, *plan.RINGS, plan.ROUND)
    for k, (low, high) in enumerate(zip(rims, rims[1:])):
        here = (r >= low) & (r < high)
        v = turn * plan.RAYS + 0.5 * (k % 2)
        side = (0.5 - np.abs(v - np.floor(v) - 0.5)) * 2 * np.pi * r / plan.RAYS if k else np.full_like(x, 99)
        ring = np.minimum(r - low if k else np.full_like(x, 99), high - r)
        edge = np.where(here, np.minimum(side, ring), edge)
        along = np.where(here, np.where(side < ring, r, turn * 2 * np.pi * r), along)
        patch = np.where(here, roll(np.floor(v) % plan.RAYS, k, 2), patch)
    return r, edge, along, patch


def sewn(edge, along, much):
    """Long stitches beside a seam, in a thread a little paler than the cloth."""
    t = np.mod(along / 15, 1)
    return much * smooth(1.5, 0.7, np.abs(edge - 4.2)) * smooth(0.10, 0.20, t) * smooth(0.72, 0.62, t)


def moons(x, y, inside):
    """Small moons and stars embroidered along the border, tone on tone."""
    long = np.abs(y - 450) / SQUASH - 450 / SQUASH > np.abs(x - 800) - 800
    along, across = np.where(long, x - 800, (y - 450) / SQUASH), inside - plan.BORDER / 2 + 2
    k = np.floor(along / 92 + 0.5)
    a = along - k * 92
    moon = smooth(8.6, 7.4, np.hypot(a, across)) * smooth(6.6, 7.8, np.hypot(a - 4.2, across + 1.6))
    star = smooth(1.15, 0.9, np.sqrt(np.abs(a) / 7) + np.sqrt(np.abs(across) / 7))
    return np.where(np.mod(k, 2) == 0, moon, star) * (inside > 4)


def bed(x, y):
    inside = np.minimum(np.minimum(x, 1600 - x), np.minimum(y, 900 - y) / SQUASH)
    wander = 3.0 * (noise(x, y, 120, 1) - 0.5)
    edge, along, patch = diamonds(x + wander, y + wander)
    colour = np.stack([rgb(c) for c in P.QUILT]).astype(F)[(patch * 2.999).astype(int)]
    r, e2, a2, p2 = middle(x, y)
    on = smooth(plan.ROUND + 0.8, plan.ROUND - 0.8, r)
    colour = mix(colour, np.stack([rgb(c) for c in P.ROUND]).astype(F)[(p2 * 1.999).astype(int)], on)
    edge, along = np.where(r < plan.ROUND, e2, np.minimum(edge, np.abs(r - plan.ROUND))), np.where(r < plan.ROUND, a2, along)
    # The border: a band of its own between two seams.
    band = smooth(plan.BORDER + 0.8, plan.BORDER - 0.8, inside)
    colour = mix(colour, rgb(P.BAND), band)
    rim = np.abs(inside - plan.BORDER)
    edge = np.where(inside < plan.BORDER, np.minimum(rim, np.maximum(inside - 5, 0)), np.minimum(edge, rim))
    along = np.where(rim < 9, np.where(np.abs(y - 450) / SQUASH - 450 / SQUASH > np.abs(x - 800) - 800, x, y / SQUASH), along)
    puff = np.sqrt(np.clip(edge / 42, 0, 1))
    broad, mid, fine = noise(x, y, 420, 2), noise(x, y, 90, 3), noise(x, y, 9, 4)
    shade = 1 + 0.07 * (broad - 0.5) + 0.06 * (mid - 0.5) + 0.05 * (fine - 0.5) + 0.03 * (puff - 0.6)
    colour = colour * shade[..., None]
    colour = mix(colour, rgb(P.SEAM), 0.42 * smooth(2.4, 0.6, edge))
    colour = mix(colour, rgb(P.THREAD), sewn(edge, along, 0.36))
    colour = mix(colour, rgb(P.STITCHED), 0.62 * moons(x, y, inside))
    # The bed's own edge turns down.
    colour = colour * (1 - 0.16 * smooth(12, 1, inside))[..., None]
    up = PUFF * puff + 1.6 * (mid - 0.5) + 2.2 * (broad - 0.5) * smooth(0, 60, inside) - 2.5 * smooth(9, 0, inside)
    # Behind the floor, and under the cushions, lies the sheet.
    sheet = smooth(2, 9, np.maximum(-y - 12, np.maximum(-x, x - 1600) - 12))
    return up, mix(colour, rgb(P.LINEN_LOW) * (0.96 + 0.08 * mid)[..., None], sheet)


def lie(x, y, layout, dressed):
    up, colour = bed(x, y)
    off = np.maximum.reduce([-58 - x, x - 1658, -130 - y, y - 901])
    far = smooth(0, 4, off)
    return (up * (1 - far) + BELOW * far).astype(F), mix(colour, rgb(P.DEEP), far).astype(F)
