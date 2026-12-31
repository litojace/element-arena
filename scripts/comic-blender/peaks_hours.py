"""Candlewax Peaks' hours (chapter 6): the last of the sunset, the festival's
night, the next dawn. The colors are the trail map's (trail-blender/peaks) and
the comic's (scenery/paint/peaks-light.ts)."""
from dataclasses import replace

from hour import HORIZON, Hour, airs
from paint import Sky

_NEAR, _FAR = airs("#d98a80", 0.42, lift="#0c0510", warm="#fff0de", sun=(0.13, 0.07, 0.01), shade=(0.02, 0.0, 0.06), rich=1.04, ink=(0.095, 0.045, 0.070), bloom=0.75)
DUSK = Hour(
    sky=Sky(colours=("#3f2a6c", "#7d3a7a", "#c04e70", "#ee7a58", "#ffa756", "#ffd688"), bottom=HORIZON - 60, glow="#ffd890", glow_at=(420, 480, 480),
            cloud=("#8e4878", "#e07a68", "#ffbe8c"), veil="#d8708a", stars=110),
    near=_NEAR, far=replace(_FAR, most=0.66), fill=("#b4a8e0", 0.74), sun=((0.80, 0.42, -0.50), 3.3, "#ffcf96", 0.06))

_NEAR, _FAR = airs("#4a3d78", 0.46, lift="#080718", warm="#f4ecff", sun=(0.05, 0.04, 0.09), shade=(0.01, 0.0, 0.05), rich=1.0, ink=(0.050, 0.030, 0.080), bloom=0.9)
NIGHT = Hour(
    sky=Sky(colours=("#181742", "#242052", "#352a62", "#4d3568", "#74466e", "#9a5a6c"), bottom=HORIZON + 10, glow="#b46a6c", glow_at=(1800, 520, 700),
            cloud=("#2e2a5c", "#483a70", "#6e4c78"), veil="#4a3a70", stars=330),
    near=_NEAR, far=replace(_FAR, most=0.70), fill=("#8078cc", 0.42), sun=((0.62, 0.45, -0.72), 0.75, "#c4c4ff", 0.05), lit=True)

_NEAR, _FAR = airs("#e6b4a8", 0.40, lift="#0a0814", warm="#fff4ea", sun=(0.12, 0.07, 0.02), shade=(0.02, 0.01, 0.07), rich=1.03, ink=(0.080, 0.050, 0.085), bloom=0.6)
DAWN = Hour(
    sky=Sky(colours=("#5a7cc4", "#8290d2", "#b49cd0", "#e6aebc", "#ffc4a0", "#ffdca4"), bottom=HORIZON - 10, glow="#ffe6b4", glow_at=(500, 500, 560),
            cloud=("#a894c8", "#f0b4b4", "#ffe4c4"), veil="#e6b0bc", stars=14),
    near=_NEAR, far=replace(_FAR, most=0.66), fill=("#c0c0ee", 0.86), sun=((0.78, 0.46, -0.52), 3.2, "#ffdcb0", 0.06))
