"""What a joiner makes for a house: windows, shutters, doors, a lantern. All on
the wall's face (y = 0), in units; `x, z` their middle or foot."""
import math

import plazakit  # noqa: F401
import kit

from .. import palette as P

PAINT = "#fbf5e8"


def paint(color=PAINT, **how):
    """Lifted a little: noon leaves a wall that looks at us in the shade."""
    return kit.hue(color, **{"glow": 0.12, "mottle": 0.03, "bump": 0.03, "worn": 0, "vary": 0, **how})


def frame(s, x, z, w, h, thick=0.032, deep=0.030):
    """Four boards round an opening (its middle, its size)."""
    for side in (-1, 1):
        s.box((x + side * (w + thick) / 2, -deep / 2, z), (thick, deep, h + 2 * thick), 0.006)
        s.box((x, -deep / 2, z + side * (h + thick) / 2), (w, deep, thick), 0.006)


def window(s, x, z, w, h, curtain):
    """Panes set back in the wall, curtains tied aside, a cross of bars, a sill."""
    s.use(kit.hue("#7ba5cf", second="#9dc3e2", rough=0.25, mottle=0.12, grain=3, bump=0, worn=0, vary=0, glow=0.10)).box((x, 0.022, z), (w, 0.02, h), 0.001)
    s.use(kit.hue(curtain, mottle=0.05, bump=0.1, worn=0, vary=0, glow=0.15))
    for side in (-1, 1):
        # Full at the rail, drawn in at the tie, falling free under it.
        rows = []
        for t, k in ((0, 0.46), (0.25, 0.40), (0.55, 0.20), (0.62, 0.17), (0.8, 0.22), (1, 0.25)):
            rows.append([(x + side * (w / 2 - w * k * u), 0.004 - 0.008 * math.cos(u * 19), z + h / 2 - h * t) for u in [i / 12 for i in range(13)]][::-side])
        s.sheet(rows[::-1])
    s.use(paint())
    s.box((x, -0.004, z), (0.022, 0.022, h), 0.004)
    s.box((x, -0.004, z + h * 0.06), (w, 0.022, 0.022), 0.004)
    frame(s, x, z, w, h)
    s.box((x, -0.030, z - h / 2 - 0.040), (w + 0.11, 0.075, 0.026), 0.008)


def shutter(s, x, z, w, h, color):
    """A frame with slats, hung in front of the wall's corner boards."""
    s.use(paint(color))
    for side in (-1, 1):
        s.box((x + side * (w / 2 - 0.011), -0.040, z), (0.022, 0.030, h), 0.005)
        s.box((x, -0.040, z + side * (h / 2 - 0.012)), (w, 0.030, 0.024), 0.005)
    n = 7
    for i in range(n):
        s.box((x, -0.036, z - h / 2 + 0.024 + (i + 0.5) * (h - 0.048) / n), (w - 0.04, 0.010, (h - 0.048) / n * 0.90), 0.003, (-0.14, 0, 0))


def arch(x, z, r, n=14):
    return [(x + r * math.cos(math.pi * i / n), z + r * math.sin(math.pi * i / n)) for i in range(n + 1)]


def door(s, x, w, h, foot, color):
    """A round-headed door of four panels, a fan of glass over it, a brass knob."""
    r = w / 2
    spring = foot + h - r
    s.use(paint())
    outer, inner = arch(x, spring, r + 0.045), arch(x, spring, r)
    s.slab([(x + r + 0.045, foot)] + outer + [(x - r - 0.045, foot), (x - r, foot)] + inner[::-1] + [(x + r, foot)], -0.064, 0.03)
    _panels(s, x, w, foot - 0.02, spring, color)
    s.use(kit.hue("#8fc0de", second="#c6e4f2", rough=0.25, mottle=0.1, grain=3, bump=0, worn=0, vary=0))
    s.slab(arch(x, spring + 0.012, r - 0.006), 0.012, 0.026)
    s.use(paint())
    s.box((x, 0.0, spring + 0.004), (w, 0.03, 0.026), 0.005)
    for a in (0.25, 0.5, 0.75):
        s.tube([(x, 0.004, spring), (x + r * math.cos(a * math.pi), 0.004, spring + r * math.sin(a * math.pi))], 0.0085, 6)
    s.use(kit.hue(P.BRASS, rough=0.35, mottle=0.05, worn=0.1, vary=0)).ball((x + w * 0.31, -0.026, foot + (spring - foot) * 0.52), 0.026, (1, 1, 1), 3)


def _panels(s, x, w, low, top, color):
    """The door's leaf: its boards round four sunk panels, the upper two taller."""
    wood = lambda c: s.use(kit.hue(c, second=P.between(c, "#3a2216", 0.25), wood=True, mottle=0.08, bump=0.15, worn=0, vary=0, glow=0.16))
    wood(P.between(color, "#3a2216", 0.22)).box((x, 0.020, (low + top) / 2), (w, 0.016, top - low), 0.001)
    wood(color)
    rail, post, tall = 0.050, 0.046, top - low
    middle = low + tall * 0.42
    for side, wide in ((-1, post), (0, post * 0.8), (1, post)):
        s.box((x + side * (w - post) / 2, 0.0, (low + top) / 2), (wide, 0.034, tall), 0.005)
    for z in (low + rail * 0.7, middle, top - rail / 2):
        s.box((x, 0.001, z), (w - post, 0.032, rail), 0.005)
    half = (w - post * 1.4) / 4
    for side in (-1, 1):
        for a, b in ((low + rail * 1.2, middle - rail / 2), (middle + rail / 2, top - rail)):
            wood(P.between(color, "#ffd9a8", 0.10)).box((x + side * (half + post * 0.2), 0.012, (a + b) / 2), (half * 2 - 0.040, 0.020, b - a - 0.026), 0.006)


def lantern(s, x, z):
    """A small iron lantern on the wall, its middle at (x, z)."""
    iron = kit.hue(P.IRON, second=P.IRON_LIT, rough=0.4, mottle=0.05, bump=0.05, worn=0.4, vary=0)
    s.use(kit.hue("#ffdf96", rough=0.3, mottle=0.04, bump=0, worn=0, vary=0, glow=0.4)).box((x, -0.048, z), (0.050, 0.046, 0.085), 0.006)
    s.use(iron)
    s.box((x, -0.048, z - 0.050), (0.070, 0.064, 0.016), 0.004)
    s.lathe([(0.048, 0), (0.030, 0.022), (0.010, 0.034)], 8, (x, -0.048, z + 0.042))
    s.tube([(x, 0.0, z + 0.09), (x, -0.030, z + 0.10), (x, -0.048, z + 0.076)], 0.007, 6)
