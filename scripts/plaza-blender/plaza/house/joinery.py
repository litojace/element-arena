"""What a joiner makes for a house: windows, shutters, doors, a lantern. All on
the wall's face (y = 0), in units; `x, z` their middle or foot."""
import math

import plazakit  # noqa: F401
import kit

from .. import palette as P

PAINT = "#fbf5e8"


def paint(color=PAINT, **how):
    """Lifted a little: noon leaves a wall that looks at us in the shade."""
    return kit.hue(color, **{"glow": 0.12, "mottle": 0.05, "bump": 0.05, "worn": 0.10, "vary": 0, **how})


def frame(s, x, z, w, h, thick=0.032, deep=0.030):
    """Four boards round an opening (its middle, its size)."""
    for side in (-1, 1):
        s.box((x + side * (w + thick) / 2, -deep / 2, z), (thick, deep, h + 2 * thick), 0.006)
        s.box((x, -deep / 2, z + side * (h + thick) / 2), (w, deep, thick), 0.006)


def window(s, x, z, w, h, curtain):
    """Panes set back in the wall, curtains tied aside, a cross of bars, a sill."""
    s.use(kit.hue("#5f86b4", second="#87aed2", rough=0.25, mottle=0.12, grain=3, bump=0, worn=0, vary=0)).box((x, 0.022, z), (w, 0.02, h), 0.001)
    s.use(kit.hue(curtain, mottle=0.05, bump=0.1, worn=0, vary=0))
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
    """A frame with slats that throw the rain off."""
    s.use(paint(color, worn=0.2))
    for side in (-1, 1):
        s.box((x + side * (w / 2 - 0.011), -0.018, z), (0.022, 0.026, h), 0.005)
        s.box((x, -0.018, z + side * (h / 2 - 0.012)), (w, 0.026, 0.024), 0.005)
    n = 7
    for i in range(n):
        s.box((x, -0.014, z - h / 2 + 0.024 + (i + 0.5) * (h - 0.048) / n), (w - 0.04, 0.010, (h - 0.048) / n * 1.15), 0.003, (-0.5, 0, 0))


def arch(x, z, r, n=14):
    return [(x + r * math.cos(math.pi * i / n), z + r * math.sin(math.pi * i / n)) for i in range(n + 1)]


def door(s, x, w, h, foot, color):
    """A round-headed door of planks, a fan of glass over it, a brass knob."""
    r = w / 2
    spring = foot + h - r
    s.use(paint())
    outer, inner = arch(x, spring, r + 0.045), arch(x, spring, r)
    s.slab([(x + r + 0.045, foot)] + outer + [(x - r - 0.045, foot), (x - r, foot)] + inner[::-1] + [(x + r, foot)], -0.042, 0.03)
    wood = [kit.timber(c, "#4a2f20", vary=0) for c in (color, "#86552f", "#75472a")]
    n = 5
    for i in range(n):
        s.use(wood[i % 3]).box((x - r + (i + 0.5) * w / n, 0.012, (foot + spring) / 2), (w / n - 0.004, 0.03, spring - foot), 0.005)
    s.use(wood[2])
    for z in (foot + 0.09, spring - 0.045):
        s.box((x, -0.008, z), (w - 0.02, 0.018, 0.055), 0.005)
    s.use(kit.hue("#8fc0de", second="#c6e4f2", rough=0.25, mottle=0.1, grain=3, bump=0, worn=0, vary=0))
    s.slab(arch(x, spring + 0.012, r - 0.006), 0.012, 0.026)
    s.use(paint())
    s.box((x, 0.0, spring + 0.004), (w, 0.03, 0.026), 0.005)
    for a in (0.25, 0.5, 0.75):
        s.tube([(x, 0.004, spring), (x + r * math.cos(a * math.pi), 0.004, spring + r * math.sin(a * math.pi))], 0.0085, 6)
    s.use(kit.hue(P.BRASS, rough=0.35, mottle=0.05, worn=0.1, vary=0)).ball((x + w * 0.31, -0.026, foot + (spring - foot) * 0.52), 0.022, (1, 1, 1), 3)


def lantern(s, x, z):
    """A small iron lantern on the wall, its middle at (x, z)."""
    iron = kit.hue(P.IRON, second=P.IRON_LIT, rough=0.4, mottle=0.05, bump=0.05, worn=0.4, vary=0)
    s.use(kit.hue("#fdf3d4", rough=0.3, mottle=0.04, bump=0, worn=0, vary=0)).box((x, -0.048, z), (0.050, 0.046, 0.085), 0.006)
    s.use(iron)
    s.box((x, -0.048, z - 0.050), (0.070, 0.064, 0.016), 0.004)
    s.lathe([(0.048, 0), (0.030, 0.022), (0.010, 0.034)], 8, (x, -0.048, z + 0.042))
    s.tube([(x, 0.0, z + 0.09), (x, -0.030, z + 0.10), (x, -0.048, z + 0.076)], 0.007, 6)
