"""The Wall of basalt columns, the cords pegged across it, a wish in every
lantern, and the path at its foot. Places are the painter's own."""
import random

import trailkit  # noqa: F401
import kit
import land_sheet
import numpy as np
import world_noise as wn
from hearth_town import festival, wax
from kinds import THING
from kit import Shape, hue
from noise import mix, rgb, smooth
from peaks import palette as P
from peaks.props import obsidian
from peaks.steps import basalt, caps
from rocks import columns

from .views import PANEL

FOOT = 694
AWAY = PANEL.away_at(FOOT)
K = AWAY / PANEL.focal
EDGE = ((330, 470), (520, 330), (900, 214), (1500, 176), (2100, 190), (2700, 226), (3080, 344), (3290, 480))
SHELVES = (((-160, 560), (260, 548), (470, 566), (560, 604)), ((3050, 610), (3180, 572), (3400, 556), (3780, 566)))
ROWS, FIRST, DOWN, SPAN, EACH = 6, 236, 64, 262, 5   # the cords: rows, the first's row, how far apart, how wide, how many wishes on each
OLDEST = (1524, 562, 604, 76)                          # Granny Maple's: across, its peg, its hook, how tall
PAPERS = 9
CANDLES = ((700, 746, 210, 861), (2960, 752, 236, 862), (2470, 716, 96, 863))
CRYSTALS = ((3260, 770, 120, 3), (430, 780, 96, 5))


def at(unit, row, out=0.0):
    """The point of the Wall that shows there, `out` toward us from its face."""
    return PANEL.spot(unit, AWAY - out)[0], AWAY - out, PANEL.eye + (PANEL.horizon - row) * (AWAY - out) / PANEL.focal


def rock():
    def under(edge, front, deep, r, seed, name):
        xs, zs = zip(*((at(u, row)[0], at(u, row)[2]) for u, row in edge))
        inside = lambda x, y: float(np.interp(x, xs, zs)) if xs[0] < x < xs[-1] and y > front else None
        columns(name, inside, (xs[0], xs[-1], front - 0.1, front + deep), basalt(), caps(), r, seed)
    under(EDGE, AWAY + 0.06, 1.7, 0.088, 811, "wish-wall")
    for i, edge in enumerate(SHELVES):
        under(edge, AWAY - 0.38, 1.3, 0.070, 812 + i, f"wish-shelf-{i}")


def path():
    """Packed ash, paler where feet go."""
    y, u = np.geomspace(3.9, AWAY + 2.2, 700), np.linspace(-1, 1, 1400)
    x, y = (u[None] * y[:, None] * 0.68).astype(np.float32), (y[:, None] * np.ones_like(u)[None]).astype(np.float32)
    n = lambda size, s, o=4: wn.at(x, y, size, 821 + s, o)
    broad, mid, fine = n(1.9, 0), n(0.45, 1), n(0.09, 2)
    trod = np.exp(-(((y - 6.7) / 1.3) ** 2)) * (0.5 + 0.5 * broad)
    z = (broad - 0.5) * 0.05 + (mid - 0.5) * 0.030 * (1 - 0.6 * trod) + (fine - 0.5) * 0.010
    colour = mix(rgb(P.ASH_DARK), rgb(P.ASH), smooth(0.30, 0.62, mid * 0.6 + broad * 0.4))
    colour = mix(colour, rgb(P.ASH_LIT), np.clip(trod * 0.75, 0, 1)) * (0.92 + 0.16 * fine)[..., None]
    land_sheet.stand("ash-path", x, y, z, colour)


def edge_row(unit):
    return float(np.interp(unit, *zip(*EDGE)))


def lines():
    """Cords from peg to peg, row under row, the brick way, only where rock is
    behind both pegs: (peg, peg, sag, how tall its lanterns are)."""
    r, out = random.Random(831), []
    for row in range(ROWS):
        pegs = [(330 + i * SPAN + (row % 2) * SPAN / 2, FIRST + row * DOWN + r.uniform(-10, 10)) for i in range(13)]
        for a, b in zip(pegs, pegs[1:]):
            if any(y < edge_row(x) + 40 for x, y in (a, b)) or a[0] < 390 or b[0] > 3230:
                continue
            out.append((a, b, r.uniform(13, 22), 50 + row * 3))
    return out


def cords(hung=True):
    r, papers = random.Random(840), [festival.paper(i, shades=("#f6e6bf", "#f0bd7c", "#eaa392")) for i in range(PAPERS)] if hung else []
    s = Shape("wish-cords", 84)
    line, iron = hue("#8e3a30", second="#b8604a", worn=0, vary=0), hue("#6a5a66", second="#a8949a", rough=0.5, metal=0.4, worn=0.4, vary=0)
    for a, b, sag, tall in lines():
        p, q = at(*a, 0.06), at(*b, 0.06)
        s.use(line).tube([festival.hung(p, q, sag * K, i / 14) for i in range(15)], 0.0052, 5)
        for x, y, z in (p, q):
            s.use(iron).tube([(x, y - 0.02, z), (x, y + 0.14, z)], 0.013, 8)
        for i in range(EACH if hung else 0):
            x, y, z = festival.hung(p, q, sag * K, (i + 0.5 + r.uniform(-0.15, 0.15)) / EACH)
            kit.stand(papers[r.randrange(PAPERS)][0], (x, y - 0.03, z), tall * K * r.uniform(0.86, 1.16), r.uniform(0, 6), THING)
    unit, peg, hook, tall = OLDEST
    x, y, z = at(unit, peg, 0.10)
    s.use(iron).tube([(x, y - 0.02, z), (x, y + 0.18, z)], 0.014, 8)
    if hung:
        low = at(unit, hook, 0.10)
        s.use(line).tube([(x, y, z), low], 0.0055, 5)
        kit.stand(festival.paper(90, shades=("#c08a5a",))[0], low, tall * K, 1.0, THING)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def on_the_path():
    for unit, row, tall, seed in CANDLES:
        away = PANEL.away_at(row)
        wax.group(PANEL.spot(unit, away)[0], away, tall * away / PANEL.focal, seed, crowd=True)
    for unit, row, tall, seed in CRYSTALS:
        away = PANEL.away_at(row)
        kit.stand(obsidian(seed), (*PANEL.spot(unit, away), 0), tall * away / PANEL.focal / 0.50, 0, THING)
    r, s = random.Random(850), Shape("wish-stones", 85)
    stone = [hue(c, second=P.BASALT_LIT, mottle=0.2, bump=0.4, worn=0.4, vary=0) for c in (P.BASALT, "#746482", "#5a4c6c")]
    spots = [(r.uniform(330, 3290), r.uniform(700, 718), 6 + 20 * r.random() ** 2) for _ in range(40)]
    spots += [(r.uniform(0, 3600), r.uniform(745, 880), 4 + 9 * r.random() ** 2) for _ in range(18)]
    for unit, row, size in spots:
        away = PANEL.away_at(row)
        q = size * away / PANEL.focal
        s.use(r.choice(stone)).ball((*PANEL.spot(unit, away), q * 0.3), q, (1.3, 1.0, 0.78), 2, 0.36)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def stand(hung=True):
    rock()
    path()
    cords(hung)
    on_the_path()
