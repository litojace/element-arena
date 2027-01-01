"""Coilworks' hours (chapter 7): the night of the storm that is two storms,
blue in the west and gold in the east; and the same night once it is over. The
colors are the trail map's (trail-blender/coilworks) and the comic's
(scenery/paint/coilworks-sky.ts)."""
from dataclasses import replace

import hour
from hour import HORIZON, Hour
from paint import Sky


def airs(haze, most, **tint):
    """An hour's airs (hour.py) for a town of rails, plates and walls: the
    brush keeps to their lines."""
    return hour.airs(haze, most, wander=0.0, **tint)


# The ground's own light: cool, from high on the left, as in every place here.
_MOON = ((0.52, 0.52, -0.72), 1.60, "#dfe2ee", 0.05)

# The same moon on the clouds, from further to the left: it shows their rounds.
ABOVE = ((0.74, 0.14, -0.66), 2.6, "#d4daf4", 0.05)

_NEAR, _FAR = airs("#444c70", 0.46, lift="#080a14", warm="#fbf6ee", sun=(0.03, 0.03, 0.04), shade=(0.0, 0.01, 0.03), rich=1.10, ink=(0.045, 0.035, 0.085), bloom=0.9)
STORM = Hour(
    sky=Sky(colours=("#0f1128", "#191c3c", "#262a50", "#383a66", "#4c4a74"), bottom=HORIZON + 10, glow="#5a5a8c", glow_at=(1800, 500, 500),
            cloud=("#1f2244", "#2c2f58", "#45477a"), veil="#2c2f58", stars=0),
    near=_NEAR, far=replace(_FAR, most=0.60), fill=("#a8adc2", 0.50), sun=_MOON, lit=True)

_NEAR, _FAR = airs("#565c8a", 0.44, lift="#080a16", warm="#fbf6ee", sun=(0.03, 0.03, 0.05), shade=(0.0, 0.01, 0.03), rich=1.08, ink=(0.045, 0.035, 0.085), bloom=0.9)
CLEAR = Hour(
    sky=Sky(colours=("#141a44", "#1f2758", "#2e3872", "#4b4f8c", "#7a6f9e"), bottom=HORIZON, glow="#8a80b0", glow_at=(1800, 500, 700),
            cloud=("#2a3062", "#3c4278", "#6a6c9e"), veil="#4a5086", stars=420),
    near=_NEAR, far=replace(_FAR, most=0.62), fill=("#a8adc8", 0.56), sun=_MOON, lit=True)

# An evening long before the storm: the sun low behind the town, ahead of us.
EVENING_SUN = (1610, 432)
_NEAR, _FAR = airs("#e8a884", 0.40, lift="#1a0c18", warm="#fff0dc", sun=(0.14, 0.07, 0.0), shade=(0.04, 0.0, 0.05), rich=1.03, ink=(0.090, 0.050, 0.075), bloom=0.6)
EVENING = Hour(
    sky=Sky(colours=("#5d6fae", "#8f82b6", "#cf929e", "#f2ac80", "#ffcf7c", "#ffe6a4"), bottom=HORIZON + 10, glow="#ffeab2", glow_at=(*EVENING_SUN, 560),
            cloud=("#a883a8", "#e3a196", "#ffe6bd"), veil="#e8b094", stars=0),
    near=_NEAR, far=replace(_FAR, most=0.55), fill=("#c4a4c0", 0.66), sun=((0.066, -0.92, -0.34), 7.5, "#ffb868", 0.04), lit=True)

# The morning after, looking south: the sun low on the right, every shade
# falls to the left.
_NEAR, _FAR = airs("#e9b9ae", 0.34, lift="#150a18", warm="#fff2e2", sun=(0.12, 0.06, 0.0), shade=(0.02, 0.01, 0.03), rich=1.06, ink=(0.095, 0.055, 0.090), bloom=0.3)
DAWN = Hour(
    sky=Sky(colours=("#aba3d6", "#c3aed6", "#dfb8cb", "#f2c0b6", "#ffd0a4"), bottom=HORIZON + 10, glow="#ffe6b4", glow_at=(3500, 470, 1100),
            cloud=("#a892ba", "#cfa3b8", "#ffe2b8"), veil="#f0b99c", stars=0),
    near=_NEAR, far=replace(_FAR, near=9.0, far=40.0, least=0.0, most=0.52, wander=1.0, sea=("#a78cc0", "#dba6bb", "#fff0cf")), fill=("#b6b6d0", 0.66), sun=((-0.86, 0.10, -0.40), 3.4, "#ffcf98", 0.05))

WEST_LIGHT, EAST_LIGHT = "#6f9cff", "#ffc04e"
