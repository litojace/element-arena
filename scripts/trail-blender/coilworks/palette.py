"""Coilworks' colours: slate and brick under copper, steel, hazard yellow, and
the storm's two lights, blue in the west and gold in the east."""
from kit import hue, timber

WEST, WEST_CORE, EAST, EAST_CORE = "#5f9aff", "#d8ebff", "#ffbe3c", "#fff2c0"
BULB = "#ffc65e"
SETT, SETT_LIT, SETT_DARK, JOINT = "#84869c", "#a9aabb", "#696b84", "#3b3c54"
SLAB, SLAB_LIT, SLAB_DARK = "#8c909f", "#adb2bf", "#73778a"
CINDER, CINDER_LIT, CINDER_DARK, ROAD = "#5f5c70", "#7f7b8e", "#4a475a", "#97939f"
WALLS = {"slate": "#7a80aa", "plum": "#90698f", "teal": "#5f94a0", "rust": "#b06c5e"}
ROOFS = {"copper": ("#d0834c", "#8c4e30"), "patina": ("#6cb29e", "#437a72"), "iron": ("#66709a", "#464d74")}
GLASS_LIT, GLASS_DARK = "#ffc266", "#2c3560"
CREAM, TRAM = "#f1e4c8", "#cf5145"
PINK, CYAN, AMBER = "#ff5cae", "#4fe3f2", "#ffc94f"


def plain(col, **how):
    return hue(col, **{"mottle": 0.10, "worn": 0.2, "vary": 0, **how})


def steel(n=0):
    return hue(("#8e97ac", "#b2bccc", "#697086")[n], second=("#a3adc2", "#c6d0de", "#7d869e")[n], rough=0.42, metal=0.30, mottle=0.07, grain=30, bump=0.15, worn=0.45, vary=0.02)


def iron():
    return hue("#4e5474", second="#7a82a4", rough=0.5, metal=0.4, mottle=0.12, worn=0.4, vary=0)


def copper(dark=False):
    return hue("#a05c38" if dark else "#dc8c52", second="#eda86e", rough=0.34, metal=0.45, mottle=0.12, worn=0.45, vary=0.02)


def chrome():
    """Steel kept bright: it takes the light around it."""
    return hue("#c4cfdf", second="#dbe4ef", rough=0.24, metal=0.62, mottle=0.04, grain=30, bump=0.04, worn=0.10, vary=0)


def copper_wire():
    return hue("#e08a4c", second="#f2ab6c", rough=0.22, metal=0.55, mottle=0.06, bump=0.06, worn=0.15, vary=0)


def porcelain():
    return hue("#ece8f2", second="#c8c6dc", rough=0.2, mottle=0.06, worn=0.05, vary=0)


def lit(col, power=1.0):
    return hue(col, glow=power, mottle=0.05, worn=0, vary=0)


def dark_glass():
    return hue(GLASS_DARK, second="#51609a", rough=0.10, mottle=0.12, worn=0, vary=0)


def wood():
    return timber("#c08f62", "#7a5238")


def hazard(s, x0, x1, y, z, tall, step=0.15):
    """A band of yellow and black slants across a face at `y`, `z` its foot."""
    s.use(plain("#33324a")).box(((x0 + x1) / 2, y + 0.008, z + tall / 2), (x1 - x0, 0.016, tall), 0.003)
    s.use(plain("#f0bd3e", second="#c98f2c", worn=0.35))
    n = max(2, round((x1 - x0) / step))
    step = (x1 - x0) / n
    lean = tall * 0.8
    for i in range(-1, n):
        a = x0 + i * step + step * 0.25
        pts = [(a, z), (a + step * 0.5, z), (a + step * 0.5 + lean, z + tall), (a + lean, z + tall)]
        pts = [(min(max(u, x0), x1), v) for u, v in pts]
        if max(p[0] for p in pts) - min(p[0] for p in pts) > 0.012:
            s.slab(pts, y - 0.006, y + 0.004)
