"""The bedspread people fight on: big soft diamonds, a flower sewn in the
middle, a stitched border. Cloth drawn in at its seams, in nearly one tone, so
that nothing on it looks like an edge or a mark."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

import world_noise as wn

from . import palette as P
from . import plan

F = np.float32
SQUASH = 0.65
PUFF = 6.5      # how high the filling stands between two seams (drawn px)
BELOW = -480    # the ground under the clouds


def noise(x, y, wide, seed, octaves=3):
    return wn.at(x, y / SQUASH, wide, 3100 + seed, octaves)


def roll(i, j, k):
    return np.modf(np.abs(np.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453))[0]


def diamonds(x, y):
    """Px to the nearest seam, how far along it, and the patch: its number and
    its middle (px)."""
    u, v = (x - 800 + (y - 450) / SQUASH) / np.sqrt(2), (x - 800 - (y - 450) / SQUASH) / np.sqrt(2)
    d = plan.DIAMOND
    # Cloth gives: a seam bows a little from crossing to crossing.
    u, v = u + 4.5 * np.sin(np.pi * v / d + 0.6), v + 4.5 * np.sin(np.pi * u / d + 2.1)
    i, j = np.floor(u / d + 0.5), np.floor(v / d + 0.5)
    a, b = d / 2 - np.abs(u - i * d), d / 2 - np.abs(v - j * d)
    mid = 800 + (i + j) * d / np.sqrt(2), 450 + (i - j) * d / np.sqrt(2) * SQUASH
    return np.minimum(a, b), np.where(a < b, v, u), roll(i, j, 1), mid


def medallion(x, y):
    """A flower sewn in the middle: a round heart and two rows of petals. Px
    inside it (under 0 beyond), px to the nearest seam, how far along it."""
    dx, dy = x - plan.MIDDLE[0], y - plan.MIDDLE[1]
    r, turn = np.hypot(dx, dy), np.arctan2(dy, dx)
    n = plan.PETALS
    def tip(high, low, half):
        """How far out the petals' round tips go at each turn."""
        return low + (high - low) * np.sqrt(np.abs(np.cos(n * turn / 2 + half)))
    outer, inner = tip(plan.ROUND, plan.ROUND - 44, 0), tip(plan.RINGS[1], plan.RINGS[1] - 30, np.pi / 2)
    between = lambda half: np.abs(np.cos(n * turn / 2 + half)) * 2 * r / n
    edge = np.where(r < plan.RINGS[0], plan.RINGS[0] - r, np.where(
        r < inner, np.minimum(np.minimum(r - plan.RINGS[0], inner - r), between(np.pi / 2)),
        np.minimum(np.minimum(np.abs(r - inner), np.abs(outer - r)), np.where(r < outer, between(0), 99))))
    return outer - r, edge, np.where(np.abs(np.where(r < inner, np.cos(n * turn / 2), np.sin(n * turn / 2))) > 0.9, r, turn * r)


def sewn(edge, along, much):
    """Long stitches beside a seam, in a thread a little paler than the cloth."""
    t = np.mod(along / 19, 1)
    return much * smooth(2.3, 1.0, np.abs(edge - 5.2)) * smooth(0.10, 0.20, t) * smooth(0.70, 0.60, t)


def figure(a, b, kind, size):
    """A crescent, a star or a small cloud round (0, 0): 1 on it."""
    a, b = a / size, b / size
    moon = smooth(1.0, 0.92, np.hypot(a, b)) * smooth(0.80, 0.88, np.hypot(a - 0.46, b + 0.16))
    star = smooth(1.06, 0.96, np.sqrt(np.abs(a)) + np.sqrt(np.abs(b)))
    puffs = np.minimum.reduce([np.hypot(a + 0.55, b - 0.10) / 0.42, np.hypot(a, b + 0.16) / 0.56, np.hypot(a - 0.58, b - 0.06) / 0.44])
    cloud = smooth(1.04, 0.94, puffs) * smooth(0.50, 0.42, b)
    return np.select([kind == 0, kind == 1], [moon, star], cloud)


def border(x, y, inside):
    """Small moons and stars embroidered along the border, tone on tone."""
    level = lengthwise(x, y)
    along, across = np.where(level, x - 800, (y - 450) / SQUASH), inside - plan.BORDER / 2 + 2
    k = np.floor(along / 92 + 0.5)
    along = along - k * 92
    return figure(np.where(level, along, across), np.where(level, across, along), np.mod(k, 2), 10.5) * (inside > 4)


def embroidered(x, y, patch, mid):
    """Here and there, in the outer courses only, a patch with a figure on it."""
    mx, my = mid
    out = np.minimum(np.minimum(mx, 1600 - mx), np.minimum(my, 900 - my) / SQUASH)
    clear = np.hypot(np.abs(mx - 800) - 300, (np.abs(my - 450) - 180) / SQUASH) > 130
    here = (out > 110) & (out < 250) & clear & (patch > 0.52)
    return figure(x - mx, (y - my) / SQUASH, np.floor(patch * 97) % 3, 27) * here


def lengthwise(x, y):
    """Where the nearest side of the bed is its head or its foot."""
    return np.abs(y - 450) / SQUASH - 450 / SQUASH > np.abs(x - 800) - 800


def seams(x, y, inside):
    """All the seams as one: px to the nearest, how far along it, how much of
    its strength it has, and the figures sewn on the patches."""
    edge, along, patch, mid = diamonds(x, y)
    figures = embroidered(x, y, patch, mid)
    flower, e2, a2 = medallion(x, y)
    edge, along = np.where(flower > 0, e2, np.minimum(edge, -flower)), np.where(flower > 0, a2, along)
    strong = 1 - 0.35 * smooth(-30, 30, flower)
    # The border: a band of its own between two seams.
    rim = np.abs(inside - plan.BORDER)
    edge = np.where(inside < plan.BORDER, np.minimum(rim, np.maximum(inside - 5, 0)), np.minimum(edge, rim))
    along = np.where(rim < 9, np.where(lengthwise(x, y), x, y / SQUASH), along)
    return edge, along, patch, strong, np.maximum(figures * (flower < -10), border(x, y, inside))


def puffed(edge, along, x, y):
    """The filling between the seams, 0 to 1, and the little pulls where a
    thread draws the cloth together."""
    soft = np.sin(np.pi / 2 * np.clip(edge / 44, 0, 1)) ** 0.75
    pull = np.sin(along / 4.2 + 5 * noise(x, y, 40, 7)) * np.exp(-((edge - 7) / 7) ** 2)
    return soft, pull


def bed(x, y):
    inside = np.minimum(np.minimum(x, 1600 - x), np.minimum(y, 900 - y) / SQUASH)
    wander = 5.0 * (noise(x, y, 120, 1) - 0.5)
    edge, along, patch, strong, figures = seams(x + wander, y + wander, inside)
    colour = np.stack([rgb(c) for c in P.TINT["quilt"]]).astype(F)[(patch * 2.999).astype(int)]
    colour = mix(colour, rgb(P.TINT["band"]), smooth(plan.BORDER + 0.8, plan.BORDER - 0.8, inside))
    soft, pull = puffed(edge, along, x, y)
    broad, mid, fine = noise(x, y, 420, 2), noise(x, y, 90, 3), noise(x, y, 9, 4)
    up = PUFF * soft * strong + 0.35 * pull * strong + 1.6 * (mid - 0.5) + 2.2 * (broad - 0.5) * smooth(0, 60, inside) - 2.5 * smooth(9, 0, inside)
    # Light from above lies on each puff's upper side; its lower side turns away.
    lean = np.gradient(up, float(y[1, 0] - y[0, 0]) / SQUASH, axis=0) if y.shape[0] > 2 else 0 * up
    shade = 1 + 0.07 * (broad - 0.5) + 0.06 * (mid - 0.5) + 0.05 * (fine - 0.5) + 0.05 * (soft - 0.7) * strong + 0.62 * np.clip(lean, -0.30, 0.30)
    colour = colour * shade[..., None]
    colour = mix(colour, rgb(P.TINT["seam"]), 0.46 * strong * smooth(3.4, 0.6, edge))
    colour = mix(colour, rgb(P.TINT["thread"]), sewn(edge, along, 0.42) * strong)
    colour = mix(colour, rgb(P.TINT["stitched"]), (0.42 + 0.14 * np.sin((x + y) / 1.5)) * figures)
    # The bed's own edge turns down.
    colour = colour * (1 - 0.16 * smooth(12, 1, inside))[..., None]
    # Behind the floor, and under the bolsters, lies the sheet.
    sheet = smooth(2, 9, np.maximum(-y - 12, np.maximum(-x, x - 1600) - 12))
    return up, mix(colour, rgb(P.LINEN_LOW) * (0.96 + 0.08 * mid)[..., None], sheet)


def lie(x, y, layout, dressed):
    up, colour = bed(x, y)
    off = np.maximum.reduce([-66 - x, x - 1666, -130 - y, y - 901])
    far = smooth(0, 4, off)
    return (up * (1 - far) + BELOW * far).astype(F), mix(colour, rgb(P.DEEP), far).astype(F)
