"""The water under the breaker, painted in the picture itself: the thin sheet
that runs up the sand before its foot and lies behind it to the sea, the wet
sand it leaves, and the line of foam that stays a moment where it got to.

Each is one picture that travels whole (drawings.py, STRIPS). Lengths are the
picture's units: `u` from the sheet's foremost tip, `r` from the row the lip
comes down on."""
import numpy as np

import trailkit  # noqa: F401
import world_noise as wn
from noise import mix, rgb, smooth

F = np.float32
WIDE = 2560  # from its tip to past the panel's right edge
ROWS = (-74, 90)
TIP = -18  # the row its tip runs on
SEA = -66  # the row the sea begins on
CLEAR, BODY, SKY = "#a9dcd0", "#62bfc0", "#dff3ee"
WHITE, UNDER = "#fbfffa", "#2f8296"
WET, GLEAM = "#7c5a34", "#cfe3e0"


def grid(scale):
    u = (np.arange(round(WIDE * scale), dtype=F) + 0.5) / scale
    r = (np.arange(round((ROWS[1] - ROWS[0]) * scale), dtype=F) + 0.5) / scale + ROWS[0]
    return np.meshgrid(u, r)


# The sheet's front on flat sand: round tongues, each (how far behind the
# foremost its end lies, its middle row, half its width in rows, how far back
# it rounds out to that width).
TONGUES = ((0, -10, 25, 150), (95, 32, 24, 210), (190, -46, 19, 170))


def inside(u, r):
    """How far within the sheet's edge a point lies, in units up and down the
    picture (lengths there look six times as long side to side). Its front is
    a few round tongues, no two as long; far off it runs into the sea."""
    lobes = (wn.at(u, u * 0, 170, 811, 2) - 0.5) * 22 + (wn.at(u, u * 0, 52, 812, 2) - 0.5) * 8
    grown = smooth(160, 520, u)
    back = np.clip(u - 190, 0, None)
    spread = np.where(u > 190, 1 - np.exp(-back / 300), -1)
    near = TIP + 9 + 74 * spread + lobes * grown
    far = TIP - 9 - 62 * spread - lobes * 0.3 * grown
    parts = [np.minimum(near - r, r - far)]
    for tip, row, half, round_ in TONGUES:
        ahead = np.clip((tip + round_ - u) / round_, 0, None)
        sway = (wn.at(u, u * 0 + row, 120, 813, 2) - 0.5) * 7
        parts.append(half * (1 - np.hypot(ahead, (r - row - sway) / half)))
    return rounded_together(parts, 3.0)


def rounded_together(parts, soft):
    """The most of `parts`, the corners between them rounded off."""
    most = np.maximum.reduce(parts)
    return most + soft * np.log(sum(np.exp((part - most) / soft) for part in parts))


def toward_sea(r):
    """0 on the open sand, 1 where the sea begins: there it has no edge."""
    return smooth(SEA + 14, SEA, r)


def foam_edge(u, r, deep, thick):
    """A white edge so many rows thick, ragged."""
    rag = wn.at(u / 5, r, 4.5, 821, 3) - 0.5
    return smooth(-0.6, 0.8, deep) * smooth(thick + 2.2, thick - 1.2, deep + rag * 7)


def foam_line(u, r, deep, wide):
    """The sheet's own. (Seen so flat, its front is wide by itself.)"""
    thick = wide * (1 + 0.5 * smooth(900, 500, u) * smooth(200, 450, u)) * (1 - 0.45 * smooth(450, 250, u)) * (0.45 + 1.1 * wn.at(u, u * 0, 70, 822, 2))
    return foam_edge(u, r, deep, thick) * (1 - toward_sea(r))


def lace(u, r, deep):
    """Threads of foam left on the water behind its edge, flat as it lies."""
    a = np.abs(wn.at(u / 5.5, r + 300, 11, 831, 3) - 0.5)
    b = np.abs(wn.at(u / 7, r + 700, 6, 832, 2) - 0.5)
    threads = np.maximum(smooth(0.050, 0.012, a), 0.7 * smooth(0.040, 0.010, b))
    return threads * smooth(2, 7, deep) * smooth(46, 12, deep) * smooth(0.30, 0.62, wn.at(u / 4, r, 30, 833, 2))


def thin_water(u, r, deep, body, white):
    """Clear water lying thin: what is under it shows at its edge, the sea's
    colour where there is more of it (`body`), foam where it is `white`. Its
    colour, and how much it hides."""
    streak = wn.at(u / 13, r, 4.2, 841, 3)
    col = mix(rgb(CLEAR), rgb(BODY), body)
    col = mix(col, rgb(SKY), smooth(0.60, 0.72, streak) * 0.75)
    col = mix(col, rgb(UNDER), smooth(0.38, 0.26, streak) * 0.22 * body)
    hides = smooth(-0.3, 1.6, deep) * (0.34 + 0.52 * body + 0.10 * smooth(0.60, 0.72, streak))
    return mix(col, rgb(WHITE), white), np.maximum(hides, white * 0.97)


def sheet(scale):
    """What runs up the sand."""
    u, r = grid(scale)
    deep = inside(u, r)
    body = smooth(0, 30, deep) * (0.35 + 0.65 * smooth(60, 700, u))
    white = np.maximum(foam_line(u, r, deep, 3.4), lace(u, r, deep) * 0.85)
    col, hides = thin_water(u, r, deep, body, white)
    # the edge's own small shade on the sand before it
    shade = smooth(-2.6, -0.6, deep) * smooth(0.6, -0.4, deep) * (r > TIP) * smooth(350, 550, u) * 0.30
    col = np.where((shade > hides)[..., None], rgb("#5c4526"), col)
    return finished(u, r, col, np.maximum(hides, shade))


def wet(scale):
    """Dark, shiny sand, as far as the sheet got."""
    u, r = grid(scale)
    deep = inside(u, r)
    shine = smooth(0.52, 0.70, wn.at(u / 15, r, 5, 851, 3)) * smooth(3, 14, deep)
    col = mix(rgb(WET), rgb(GLEAM), shine * 0.85)
    return finished(u, r, col, smooth(0, 6, deep) * (0.40 + 0.18 * shine))


def last_line(scale):
    """The foam left lying where it turned, broken already."""
    u, r = grid(scale)
    deep = inside(u, r)
    broken = smooth(0.34, 0.56, wn.at(u / 3, r, 17, 861, 2))
    white = np.maximum(foam_line(u, r, deep, 1.9) * broken, lace(u, r, deep) * 0.5 * smooth(26, 8, deep) * broken)
    return finished(u, r, np.broadcast_to(rgb(WHITE), (*u.shape, 3)), white * 0.9 * smooth(1500, 900, u))


def finished(u, r, col, hides):
    ends = smooth(WIDE, WIDE - 160, u) * smooth(SEA - 7, SEA + 2, r)
    return np.dstack([col, hides * ends]).astype(F)


PAINTED = {"wet": wet, "sheet": sheet, "last_line": last_line}
