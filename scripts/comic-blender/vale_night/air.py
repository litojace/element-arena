"""The night Vale's air: the moon's blue haze, and a sky with the seven
Keepers' colors in it (packages/shared: the octave's notes, DO first)."""
from dataclasses import replace

from arena.air import AIR as ARENA
from keeper_bands import Band
from paint import Air, Sky

_night = replace(ARENA["night"], haze="#4a5791", near=11.0, far=85.0, least=0.04, most=0.50, rich=0.94)
AIR = {
    "mid": replace(_night, bloom=0.55, wander=0.0),
    "lit": replace(_night, bloom=0.55, wander=0.0),
    "far": Air(haze="#6772ab", near=16.0, far=58.0, least=0.26, most=0.74, lift="#04040c", warm="#eef0ff", sun=(0.05, 0.07, 0.15), shade=(0.0, 0.0, 0.05), pen=0.62, rich=1.05, ink=(0.040, 0.030, 0.065), bloom=0.8, wander=0.0),
    "cumulus": replace(_night, near=50.0, far=90.0, least=0.0, most=0.0, sea=("#303c7a", "#4c5a9c", "#8794cf"), bloom=0.0),
    "near": replace(_night, near=50.0, far=90.0, least=0.0, most=0.0),
    "hole": replace(_night, near=50.0, far=90.0, least=0.0, most=0.0),
    "earth": replace(_night, near=50.0, far=90.0, least=0.0, most=0.0),
}
SKY = Sky(colours=("#0f1740", "#152058", "#22316f", "#3b4a8c", "#6472ac"), bottom=500, glow="#a9bcf4", glow_at=(-60, 330, 420),
          cloud=("#27346c", "#43538f", "#7383c4"), veil="#5468b0", stars=260)
BANDS = (
    Band("#d9a35b", (0.02, 0.47), (262, 92), 20, 1.3, 0.2, 74),
    Band("#4fd6c8", (0.13, 0.495), (330, 168), 17, 1.6, 3.3, 58),
    Band("#9c7bff", (-0.02, 0.41), (150, 38), 18, 1.5, 1.7, 66),
    Band("#c9a3ff", (1.03, 0.65), (126, 26), 16, 1.4, 0.4, 60),
    Band("#ffe27a", (1.0, 0.585), (228, 66), 22, 1.2, 2.6, 78),
    Band("#ff8a4f", (0.93, 0.56), (318, 142), 19, 1.5, 4.4, 64),
    Band("#ffd65b", (0.27, 0.5), (352, 236), 12, 1.2, 5.2, 46),
)
BLOOM = ("far", "mid", "lit")
SETTLE = {"hole": 16.0, "earth": 10.0}
UPRIGHT = ("cumulus",)
BACKED = {"far": "cumulus"}  # the bank of cloud behind the ranges
