"""The Chestnut Grove above the town (hearthhollow-grove): four old trunks
near us that hold one roof of leaves, the rows of trees behind them, the
ground under it all red with what has fallen. Places are the painter's own."""
import math

import trailkit  # noqa: F401
import kit
import land_sheet
import numpy as np
import world_noise as wn
from hearth_town import stuff
from kinds import LITTLE, THING
from kit import Shape, hue
from nature import leafy, leaves
from noise import mix, rgb, smooth
from peaks.props import chestnut_tree
from peaks_hours import DUSK

from .views import PANEL

LEAF = ("#93401f", "#c4692c", "#e09a45")      # calmer than the map's: so many of them
# The near trunks: across, the row of their foot, half their width, their lean,
# how high a knot sits (0: none).
TRUNKS = ((330, 720, 66, 0.05, 0.78), (1010, 702, 54, -0.03, 0), (2685, 711, 62, 0.05, 1.22), (3350, 702, 56, -0.05, 0))
# The trees behind: across, the row of their foot, how tall.
BEHIND = ((150, 612, 255), (390, 616, 330), (690, 610, 225), (840, 612, 285), (1310, 608, 210), (1470, 614, 285), (1880, 606, 180), (2030, 608, 215),
          (2330, 616, 330), (2520, 608, 230), (2960, 614, 290), (3130, 610, 225), (3440, 616, 330))
STONES = ((1240, 706, 26), (2470, 706, 40))
END = 60.0


def ground():
    away = np.geomspace(3.7, END, 260)[:, None]
    unit = np.linspace(-300, 3900, 1300)[None]
    x, y = (np.broadcast_to(q, (260, 1300)) for q in PANEL.spot(unit, away))
    lumps = (wn.at(x, y, 1.6, 651, 4) - 0.5) * 0.11 + (wn.at(x, y, 0.35, 652, 3) - 0.5) * 0.02
    col = mix(rgb("#6a4c40"), rgb("#8a6448"), smooth(0.32, 0.66, wn.at(x, y, 0.9, 653, 5)))
    col = mix(col, rgb("#a8623a"), smooth(0.48, 0.70, wn.at(x, y, 0.5, 654, 5)) * 0.60)   # where leaves lie thick
    col = mix(col, rgb("#57393c"), smooth(0.50, 0.70, wn.at(x / 2.4, y, 0.7, 655, 4)) * 0.5)
    land_sheet.stand("grove-floor", x, y, lumps, col)


def high(x, y):
    return float((wn.at(np.array([x]), np.array([y]), 1.6, 651, 4)[0] - 0.5) * 0.11)


def trunk(i, unit, row, half, lean, knot):
    """An old bole: ridged bark, feet that grip, a knot, two boughs that go up
    into the leaves."""
    x, y = PANEL.spot(unit, PANEL.away_at(row))
    k = PANEL.away_at(row) / PANEL.focal
    r, top = half * k, PANEL.eye + PANEL.horizon * k + 0.3
    s = Shape(f"old-chestnut-{i}", 60 + i)
    n, rows = 40, 26
    ridge = [s.rnd.uniform(0, math.tau) for _ in range(4)]
    grid = []
    for j in range(rows + 1):
        t = j / rows
        z = -0.06 + (top + 0.06) * t
        flare = 1 + 1.15 * math.exp(-z / 0.17) + 0.20 * max(0.0, t - 0.8) / 0.2
        ring = []
        for m in range(n + 1):
            a = math.tau * m / n
            foot = 1 + 0.30 * math.exp(-z / 0.22) * math.sin(5 * a + ridge[0])
            bark = 1 + 0.045 * math.sin(11 * a + ridge[1] + 1.4 * math.sin(z * 2.2)) + 0.03 * math.sin(17 * a + ridge[2] + z * 1.7)
            q = r * flare * foot * bark * (1 - 0.10 * t)
            ring.append((x + lean * z + 0.02 * math.sin(z * 3 + ridge[3]) + q * math.cos(a), y + q * math.sin(a), z))
        grid.append(ring)
    s.use(stuff.wood("#a07a5a")).sheet(grid)
    if knot:
        kx, kz = x + lean * knot - r * 0.25, knot
        s.use(hue("#4a3029", worn=0, vary=0)).ball((kx, y - r, kz), r * 0.26, (0.8, 0.30, 1.2), 2)
        s.use(stuff.wood("#7a5540")).tube([(kx + r * 0.28 * math.cos(a), y - r * 1.02, kz + r * 0.40 * math.sin(a)) for a in [math.tau * q / 16 for q in range(17)]], r * 0.07, 6)
    for side in (-1, 1):
        s.use(stuff.wood("#7f5943")).tube([(x + lean * top * 0.72, y, top * 0.72), (x + side * r * 2.4 + lean * top, y - 0.1, top * 0.90), (x + side * r * 5.5, y - 0.1, top * 1.02)], [r * 0.52, r * 0.36, r * 0.22], 12)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def roof():
    """The leaves overhead: cushions side by side, their lit tops out of
    sight, their shaded undersides hanging into the picture."""
    leaf = leaves(LEAF)
    r = np.random.default_rng(66)
    s = Shape("grove-roof", 66)
    unit = -120
    while unit < 3740:
        wide = float(r.uniform(150, 260))
        near = min(abs(unit + wide / 2 - t[0]) for t in TRUNKS)
        low = 52 + (46 if near < 260 else 0) + float(r.uniform(-26, 34))
        away = 8.6 + float(r.uniform(-0.5, 0.9))
        k = away / PANEL.focal
        size = wide * k * 0.80
        x, y = PANEL.spot(unit + wide / 2, away)
        z = PANEL.eye + (PANEL.horizon - low) * k + size * 0.72
        leafy(s, (x, y, z), size, leaf, (1.0, 0.9, 0.72), int(1500 * size), (0.050, 0.082), -0.98)
        unit += wide * 0.72
    # (It lets the low sun by: a whole roof's shade would put the trunks in the dark.)
    kit.stand(s.mesh(), (0, 0, 0), index=THING).visible_shadow = False


def rows_behind():
    made = [chestnut_tree(80 + i) for i in range(4)]
    for i, (unit, row, tall) in enumerate(BEHIND):
        away = PANEL.away_at(row)
        x, y = PANEL.spot(unit, away)
        kit.stand(made[i % 4], (x, y, 0), tall * away / PANEL.focal / 1.42, i * 0.9, THING)
    r = np.random.default_rng(81)
    for away, step, tall in ((27.0, 62, 128), (36.0, 50, 98), (48.0, 40, 76)):
        unit = -40.0
        while unit < 3640:
            x, y = PANEL.spot(unit, away)
            kit.stand(made[int(r.integers(4))], (x, y + float(r.uniform(-1, 1)), 0), tall * float(r.uniform(0.82, 1.15)) * away / PANEL.focal / 1.42, float(r.uniform(0, 6)), THING)
            unit += step * 2 * float(r.uniform(0.75, 1.25))


def fallen():
    """Leaves flat on the ground, chestnuts, and the burrs they came in."""
    r = np.random.default_rng(67)
    s = Shape("fallen-leaves", 67)
    tones = [hue(c, second=d, mottle=0.2, worn=0, vary=0) for c, d in (("#c4692c", "#93401f"), ("#cf8a40", "#b8622c"), ("#9a4a28", "#7a3a26"), ("#a85a30", "#8a4428"))]
    for _ in range(2300):
        unit, away = float(r.uniform(-60, 3660)), float(4.4 + 11 * r.random() ** 1.5)
        x, y = PANEL.spot(unit, away)
        a, q = float(r.uniform(0, math.tau)), float(r.uniform(0.018, 0.036))
        c, d = math.cos(a), math.sin(a)
        z = high(x, y) + 0.016
        tip = lambda u, v, up: (x + (u * c - v * d) * q, y + (u * d + v * c) * q, z + up)
        s.use(tones[int(r.integers(4))]).add([tip(-1.3, 0, 0.012), tip(0, -0.55, 0), tip(1.3, 0, 0.020), tip(0, 0.60, 0.024)], [(0, 1, 2, 3)])
    nut, burr = hue("#5e2c1c", second="#7d3f24", rough=0.3, worn=0.2, vary=0), hue("#a8a452", second="#c4bf6a", mottle=0.2, worn=0, vary=0)
    for i in range(26):
        unit, row = float(r.uniform(30, 3570)), float(r.uniform(716, 880))
        x, y = PANEL.spot(unit, PANEL.away_at(row))
        z = high(x, y)
        if i % 2:
            s.use(nut).ball((x, y, z + 0.026), 0.032, (1, 0.9, 0.85), 2)
            continue
        s.use(burr).ball((x, y, z + 0.034), 0.042, (1, 1, 0.85), 2)
        for _ in range(38):
            a, up = float(r.uniform(0, math.tau)), float(r.uniform(-0.1, 1))
            flat = math.sqrt(1 - up * up)
            s.tube([(x + 0.036 * flat * math.cos(a), y + 0.036 * flat * math.sin(a), z + 0.034 + 0.032 * up), (x + 0.066 * flat * math.cos(a), y + 0.066 * flat * math.sin(a), z + 0.034 + 0.058 * up)], [0.004, 0.001], 4)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def build(camera, look_only=False):
    ground()
    for i, t in enumerate(TRUNKS):
        trunk(i, *t)
    roof()
    rows_behind()
    fallen()
    s = Shape("grove-stones", 68).use(hue("#7a7084", second="#9a8f9c", mottle=0.2, worn=0.3, vary=0))
    for unit, row, half in STONES:
        x, y = PANEL.spot(unit, PANEL.away_at(row))
        s.ball((x, y, high(x, y) + 0.02), half * PANEL.away_at(row) / PANEL.focal, (1, 0.7, 0.42), 2, 0.25)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    DUSK.light()
    return camera
