"""The dash track: a rubber lane with its lines, its start and its lane
numbers painted on, in a concrete edging."""
import os

import plazakit  # noqa: F401
import bpy
import kit
import numpy as np
from game_view import place
from kinds import LITTLE

from . import palette as P
from .ovals import band

NUMBERS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../apps/client/public/assets/fonts/anton-latin-400-normal.woff2")
NUMBER = 0.38   # how high a lane's number stands, in the game's 100 px
WEAR = 6   # steps from the rubber's own tone to its palest


def lay(track):
    at, ro, ri = (track["cx"], track["cy"]), track["ro"], track["ri"]
    s = kit.Shape("track", 9)
    grown = lambda r, by: (r[0] + by, r[1] + by)
    across = lambda k: tuple(ri[i] + (ro[i] - ri[i]) * k for i in (0, 1))
    s.use(kit.hue(P.RUBBER, second=P.RUBBER_DEEP, mottle=0.06, grain=60, bump=0.35, worn=0, vary=0))
    band(s, at, ri, ro, 2.4)
    # Paler toward the middle of each lane, where feet run, lane 1 most.
    for k in range(3):
        for j in range(1, WEAR + 1):
            half, tone = 0.40 * (1 - (j - 0.5) / WEAR), P.between(P.RUBBER, P.RUBBER_RUN, j / WEAR * (1 - 0.25 * k))
            s.use(kit.hue(tone, second=P.RUBBER_DEEP, mottle=0.06, grain=60, bump=0.35, worn=0, vary=0))
            band(s, at, across((k + 0.5 - half) / 3), across((k + 0.5 + half) / 3), 2.4 + 0.02 * j)
    edge = kit.hue(P.CONCRETE, mottle=0.03, grain=20, bump=0.08, worn=0, vary=0)
    for inner, outer in ((ro, grown(ro, 8)), (grown(ri, -8), ri)):
        s.use(edge)
        band(s, at, inner, outer, 3.2)
    for color, half, height, middles in ((P.LINE, 2, 3.4, (ro, ri)), (P.LANE, 1.25, 2.7, (across(1 / 3), across(2 / 3)))):
        s.use(kit.hue(color, mottle=0.04, bump=0.1, worn=0, vary=0))
        for middle in middles:
            band(s, at, grown(middle, -half), grown(middle, half), height)
    start(s, track)
    for k in range(3):
        number(k + 1, track["cx"] + 42, middle_of(track, k))
    return kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def middle_of(track, k):
    """The row lane k + 1 runs along, at the top of the oval."""
    return track["cy"] - track["ri"][1] - (track["ro"][1] - track["ri"][1]) / 3 * (k + 0.5)


def flat(s, x0, x1, y0, y1, up):
    ring = np.array([(x0, y1), (x1, y1), (x1, y0), (x0, y0)], float)
    s.add(list(zip(*place(ring[:, 0], ring[:, 1], np.full(4, up)))), [(0, 1, 2, 3)])


def start(s, track):
    """The start line's squares, three across, and an arrow in each lane."""
    top, foot, cx = track["cy"] - track["ro"][1] + 2, track["cy"] - track["ri"][1] - 2, track["cx"]
    paint = [kit.hue(c, mottle=0.08, grain=40, bump=0.15, worn=0, vary=0) for c in (P.LINE, P.START_DARK)]
    rows = round((foot - top) / 12)
    tall = (foot - top) / rows
    for i in range(rows):
        for k in range(3):
            flat(s.use(paint[(i + k) % 2]), cx - 18 + k * 12, cx - 6 + k * 12, top + i * tall, top + (i + 1) * tall, 3.5)
    s.use(marking())
    for k in range(3):
        y = middle_of(track, k)
        s.add(list(zip(*place(np.array([cx + 66.0, cx + 78, cx + 66]), np.array([y + 5.0, y, y - 5]), np.full(3, 3.0)))), [(0, 1, 2)])


def marking():
    """The paint of what runners read: lane numbers and arrows."""
    return kit.hue(P.MARK, mottle=0.03, bump=0.05, worn=0, vary=0, glow=0.10)


def number(n, x, y):
    """A lane's number in the game's own capitals, painted on the rubber."""
    curve = bpy.data.curves.new(f"lane {n}", "FONT")
    curve.body, curve.font = str(n), bpy.data.fonts.load(NUMBERS, check_existing=True)
    curve.align_x, curve.align_y, curve.size = "CENTER", "CENTER", NUMBER
    me = bpy.data.meshes.new_from_object(bpy.data.objects.new("lane number", curve))
    me.materials.clear()
    me.materials.append(marking())
    kit.stand(me, [float(v) for v in place(x, y, 3.0)], (1, 1 / 0.65, 1), index=LITTLE)
