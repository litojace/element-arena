"""What people stand on: a deck of long cedar boards in a frame of darker ones,
an ink circle brushed round its middle; then the raked gravel it stands in, and
the moss under the grove."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

import world_noise as wn
from game_view import place

from . import palette as P
from .leafshade import shade

F = np.float32
SQUASH = 0.65

BACK = 17           # where the hall's wall stands
EDGE = 26           # how far the deck goes on past the court at its sides
FRONT = 918         # where it ends toward us
GARDEN = -34        # how low the gravel lies (drawn px)
MIDDLE = 800, 450

BOARD = 36          # one board, from seam to seam (px); a seam runs clear of the middle
FRAME = 26, 3       # the frame round the field: one board's width, how many
# The line round the training field: half its width and depth from the middle
# (px), and how wide it is. All of the cover stands inside it.
FIELD = 500, 322, 13
# The gravel round the deck: how far it reaches at the sides and toward us.
RAKED, RAKED_FRONT = 92, 178
FURROW = 9.0


def noise(x, y, wide, seed, octaves=4):
    return wn.at(x, y / SQUASH, wide, 1300 + seed, octaves)


def roll(i, j, k):
    """A number of its own for each board, 0 to 1."""
    return np.modf(np.abs(np.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453))[0]


def off_deck(x, y):
    """How far a point lies outside the deck: below 0 on it."""
    return np.maximum.reduce([-EDGE - x, x - 1600 - EDGE, y - FRONT])


def level(x, y):
    """The lie of the land in drawn px: the deck, and the garden below it."""
    on_deck = (off_deck(x, y) < -8) & (y > BACK - 30)
    far = 26 * smooth(-160, -420, y)
    return np.where(on_deck, 0, GARDEN + far).astype(F)


def on(x, y, up=0.0):
    a, b = np.array([[x]], F), np.array([[y]], F)
    return tuple(float(v) for v in place(x, y, up + float(level(a, b)[0, 0])))


def boards(along, across, wide, seed, lengths=(330, 190)):
    """Boards laid `along`, `wide` px each: their tone, their grain, and how
    near each point is to a seam (px)."""
    row = np.floor(across / wide)
    v = across - row * wide
    # Each row's joints stand a board's length apart, shifted from its neighbors.
    long = lengths[0] + lengths[1] * roll(row, 0, seed)
    u = along / long + roll(row, 1, seed) * 7 + 50
    k = np.floor(u)
    end = (u - k) * long
    tone = roll(row, k, seed + 2)
    seam = np.minimum(v, wide - v)
    joint = np.minimum(end, long - end)
    return tone, row * 17.3 + k * 5.1, v, seam, joint, end, long


def row_of(across, wide):
    return np.floor(across / wide)


def board_colour(x, y, along, across, wide, seed, tones, grain):
    """Worked wood: each board its own, its grain long and quiet, its edges
    eased so they catch the light on one side."""
    tone, own, v, seam, joint, end, long = boards(along, across, wide, seed)
    at = tone * (len(tones) - 1)
    colour = np.zeros((*x.shape, 3), F)
    for i, c in enumerate(tones):
        colour += rgb(c) * np.clip(1 - np.abs(at - i), 0, 1)[..., None]
    # Growth rings cut lengthwise: long streaks that bend a little.
    bend = wn.at(along / 9 + own * 31, across + own * 53, 26, 1340 + seed, 2) * 16
    streak = wn.at(along / 26 + own * 91, across + bend, 5.2, 1341 + seed, 3)
    fine = wn.at(along / 14 + own * 47, across, 2.2, 1342 + seed, 2)
    colour = mix(colour, rgb(grain[0]), 0.40 * smooth(0.55, 0.80, streak))
    colour = mix(colour, rgb(grain[1]), 0.34 * smooth(0.45, 0.22, streak))
    colour = colour * (1 + 0.05 * (fine - 0.5))[..., None]
    gap = np.maximum(smooth(1.5, 0.6, seam), smooth(1.4, 0.5, joint))
    lit = smooth(1.2, 2.0, v) * smooth(4.2, 2.4, v)
    colour = mix(colour, rgb(P.LIP), 0.30 * lit * (1 - gap))
    # A knot here and there, the grain flowing round it.
    knot = (roll(row_of(across, wide), own, seed + 5) > 0.72) * smooth(7.5, 2.0, np.hypot((end - long * (0.3 + 0.4 * tone)) / 1.9, v - wide * (0.35 + 0.3 * tone)))
    colour = mix(colour, rgb(P.KNOT), 0.45 * knot)
    # Two pegs hold each board's end.
    peg = np.zeros_like(seam)
    for side in (0.28, 0.72):
        peg = np.maximum(peg, smooth(2.1, 1.2, np.hypot(joint - 9, v - side * wide)))
    colour = mix(colour, rgb(P.PEG), 0.50 * peg)
    return mix(colour, rgb(P.SEAM), 0.72 * gap), -1.1 * gap


def enso(x, y):
    """One brush stroke round the middle: heavy where the brush lands, dry and
    parting into its bristles where it lifts. 0 to 1."""
    dx, dy = x - MIDDLE[0], (y - MIDDLE[1]) / SQUASH
    start, sweep = np.radians(-128), np.radians(326)
    turn = np.mod(np.arctan2(dy, dx) - start, 2 * np.pi)
    t = turn / sweep
    r = np.hypot(dx, dy)
    wide = 10 + 21 * np.power(np.clip(1 - t, 0, 1), 0.75) * np.minimum(1, 0.45 + t * 9)
    off = (r - 152) / (wide / 2)
    edge = (wn.at(turn * 150, r, 9, 1361, 3) - 0.5) * 0.35
    body = smooth(1.08, 0.86, np.abs(off) + edge)
    # Bristles: fine tracks along the stroke, more of them open toward its end.
    track = wn.at(turn * 9 + 300, r * 1.0, 3.0, 1362, 2)
    dry = smooth(0.35, 1.0, t) * 0.75 + 0.10
    body = body * (1 - smooth(1 - dry * 0.75, 1.05 - dry * 0.55, track))
    return body * smooth(1.0, 0.985, t) * smooth(0, 0.012, t)


def deck(x, y):
    """The field of boards in its frame, mitred at the corners."""
    wide, many = FRAME
    band = wide * many
    left, right, front = x + EDGE, 1600 + EDGE - x, (FRONT - y)
    side = np.minimum(left, right)
    field, up = board_colour(x, y, x, y - MIDDLE[1] - BOARD / 2 + 50 * BOARD, BOARD, 3, P.BOARDS, (P.GRAIN, P.GRAIN_LIT))
    tones = (P.EDGE_BOARD, "#946849", "#9d7050")
    grain = (P.EDGE_GRAIN, "#a97c58")
    across, along = (side, y), (front, x)
    frame_side, up_side = board_colour(x, y, along[0] * 0 + y, side, wide, 11, tones, grain)
    frame_front, up_front = board_colour(x, y, x, front, wide * SQUASH, 12, tones, grain)
    deep = front / SQUASH
    is_front = deep < side
    inside = np.minimum(side, deep)
    framed = inside < band
    frame = np.where(is_front[..., None], frame_front, frame_side)
    colour = np.where(framed[..., None], frame, field)
    up = np.where(framed, np.where(is_front, up_front, up_side), up)
    # The mitre, and the seam where frame and field meet.
    line = np.maximum(smooth(1.6, 0.6, np.abs(inside - band)), smooth(1.5, 0.6, np.abs(side - deep) * 0.7) * framed)
    return inlay(x, y, mix(colour, rgb(P.SEAM), 0.72 * line), np.minimum(up, -1.1 * line))


def inlay(x, y, colour, up):
    """A strip of dark wood let into the boards round the training field,
    mitred, its two edges cut clean."""
    half_x, half_y, wide = FIELD
    ax, ay = np.abs(x - MIDDLE[0]) - half_x, (np.abs(y - MIDDLE[1]) - half_y) / SQUASH
    d = np.maximum(ax, ay)
    body = smooth(wide / 2 + 0.4, wide / 2 - 0.4, np.abs(d))
    along = np.where(ax > ay, y / SQUASH, x)
    streak = wn.at(along / 26, d + np.where(ax > ay, 900, 0), 4.2, 1371, 3)
    wood = mix(rgb(P.INLAY), rgb(P.INLAY_GRAIN), 0.7 * smooth(0.42, 0.66, streak))
    edge = np.maximum(smooth(1.3, 0.5, np.abs(np.abs(d) - wide / 2)), body * smooth(1.2, 0.5, np.abs(ax - ay) * 0.7))
    colour = mix(colour, wood, 0.80 * body)
    return mix(colour, rgb(P.SEAM), 0.60 * edge), np.where(body > 0.5, 0, up) - 0.9 * edge


def polished(x, y, colour):
    """Years of feet and wax: paler where people train, deeper by the walls,
    and the bright paper of the hall mirrored softly at its foot."""
    broad, mid = noise(x, y, 520, 20), noise(x, y, 150, 21)
    out = np.hypot((x - 800) / 900, (y - 450) / 560)
    colour = mix(colour, rgb(P.GRAIN_LIT), 0.26 * smooth(1.0, 0.2, out + (broad - 0.5) * 0.7))
    edge = np.minimum.reduce([x + EDGE, 1600 + EDGE - x, (y - BACK) * 1.3, (FRONT - y) * 1.3])
    colour = mix(colour, rgb(P.EDGE_GRAIN), 0.30 * smooth(90, 0, edge + (mid - 0.5) * 50))
    for bay in (100, 300, 500, 1100, 1300, 1500):
        there = np.exp(-(((x - bay) / 74) ** 4)) * np.exp(-np.maximum(y - BACK, 0) / 46)
        colour = mix(colour, rgb("#f6e3bd"), 0.34 * there)
    return colour


# Where the morning light falls between the stems: a band's place on the line
# y = 0 (px), half its width, and how bright. All lean the one way.
BANDS = (-210, 46, 0.7), (90, 74, 1.0), (262, 24, 0.6), (470, 60, 0.8), (760, 88, 1.0), (930, 26, 0.5), (1150, 66, 0.9), (1400, 48, 0.7), (1520, 20, 0.5)
LEAN = 0.34


def sunlight(x, y, colour):
    """Long soft bands of morning light across the boards."""
    along = x - LEAN * y
    lit = np.zeros_like(x)
    for middle, half, bright in BANDS:
        lit = np.maximum(lit, bright * smooth(half + 9, half - 9, np.abs(along - middle)))
    return mix(colour * (1 - 0.035 * (1 - lit))[..., None], rgb(P.SUNLIT), 0.15 * lit)


def leaves_over(x, y, colour):
    return mix(colour, colour * rgb(P.SHADE) * 1.42, 0.72 * shade(x, y))


def stones_by(x, y):
    """How far each point of the gravel lies from the nearest stone in it, which
    the rake went round."""
    from .garden import STONES
    return np.minimum.reduce([np.hypot(x - a, (y - b) / SQUASH) - r for a, b, r in STONES])


def gravel(x, y):
    """White gravel raked along the deck and round each stone."""
    d = np.maximum.reduce([-EDGE - x, x - 1600 - EDGE, (y - FRONT) / SQUASH])
    near = stones_by(x, y)
    along = np.where(near < 34, near, d)
    t = along / FURROW
    wave = 0.5 + 0.5 * np.cos(2 * np.pi * t)
    grain = noise(x, y, 3.2, 30, 2)
    colour = mix(rgb(P.GRAVEL), rgb(P.GRAVEL_LIT), 0.9 * smooth(0.35, 0.9, wave))
    colour = mix(colour, rgb(P.GRAVEL_DEEP), 0.55 * smooth(0.35, 0.0, wave))
    return colour * (1 + 0.14 * (grain - 0.5))[..., None], 1.3 * wave


def moss(x, y):
    broad, mid, fine = noise(x, y, 260, 31), noise(x, y, 64, 32), noise(x, y, 11, 33, 3)
    lit = broad * 0.5 + mid * 0.35 + fine * 0.15
    colour = mix(mix(rgb(P.MOSS_DEEP), rgb(P.MOSS), smooth(0.34, 0.50, lit)), rgb(P.MOSS_LIT), smooth(0.50, 0.68, lit))
    litter = smooth(0.58, 0.72, noise(x, y, 90, 34)) * smooth(0.42, 0.60, fine)
    return mix(colour, rgb(P.LITTER), 0.6 * litter), (7 * mid + 2.5 * fine) * smooth(44, 100, np.abs(x - MIDDLE[0]))


def kerb(x, y):
    """How far past the gravel's own edge each point lies: below 0 in it."""
    return np.maximum(np.maximum(-EDGE - RAKED - x, x - 1600 - EDGE - RAKED), y - FRONT - RAKED_FRONT)


def lie(x, y, layout, dressed):
    """Height and color of the whole land at these points."""
    x, y = x.astype(F), y.astype(F)
    up = level(x, y)
    floor, dip = deck(x, y)
    floor = polished(x, y, floor)
    floor = mix(floor, rgb(P.INK), 0.56 * enso(x, y))
    floor = leaves_over(x, y, sunlight(x, y, floor))
    stone, ridge = gravel(x, y)
    green, hump = moss(x, y)
    out = kerb(x, y)
    raked = (out < 0) & (y > BACK - 30)
    low = (off_deck(x, y) >= -8) | (y <= BACK - 30)
    colour = np.where(raked[..., None], stone, green)
    colour = np.where(low[..., None], colour, floor)
    up = up + np.where(low, np.where(raked, ridge, hump), dip)
    return up.astype(F), colour.astype(F)
