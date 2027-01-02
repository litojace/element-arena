"""The village's materials."""
import trailkit  # noqa: F401
from kit import hue, timber
from peaks import palette as P

STONES = (("#a8968e", "#bcaaa0"), ("#978790", "#ab9ba0"), ("#b8a69a", "#cdbcae"), ("#88798a", "#9b8c98"), ("#a08a82", "#b59e92"))


def wall_stones():
    return [hue(a, second=b, mottle=0.18, grain=12, bump=0.55, worn=0.32, vary=0) for a, b in STONES]


def mortar():
    return hue("#8d7a7e", second="#776670", mottle=0.2, grain=26, bump=0.4, worn=0, vary=0)


def dressed():
    """Cut stone: round doors and windows, sills, steps."""
    return [hue(a, second=b, mottle=0.12, grain=16, bump=0.35, worn=0.42, vary=0) for a, b in ((P.STONE_LIT, "#e6d8c8"), ("#cdbaa8", "#dccbb9"))]


def tiles(roof):
    """A roof's tiles, and its older ones."""
    col, dark = P.ROOFS[roof]
    return hue(col, second=dark, mottle=0.16, worn=0.36, vary=0), hue(dark, second=col, mottle=0.18, worn=0.36, vary=0)


def wood(col=P.WOOD):
    return timber(col, P.WOOD_DARK, vary=0)


def iron():
    return hue("#4c4250", second="#71647a", rough=0.5, metal=0.4, worn=0.5, vary=0)


def clay():
    return hue("#c4603c", second="#dd8252", mottle=0.14, worn=0.35, vary=0)


def glass(lit):
    if lit:
        return hue("#ffb84a", second="#ffe09a", glow=0.85, mottle=0.14, worn=0, vary=0)
    return hue("#4f4668", second="#8a7390", rough=0.2, mottle=0.16, worn=0, vary=0)


def dark():
    return hue("#2b2030", worn=0, vary=0)
