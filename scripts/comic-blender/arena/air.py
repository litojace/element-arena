"""The arena's air in its three lights: the fight's dusty day, the late sun
after it, the night of the cliffhanger."""
from dataclasses import replace

from trails_end.air import AIR as VALE
from trails_end.air import SKY  # noqa: F401
from paint import Air, Sky

_day = replace(VALE["mid"], near=8.0, far=34.0, least=0.08, most=0.44)
AIR = {
    "day": _day,
    "crowd": replace(_day, least=0.12, pen=0.7),
    "late": Air(haze="#d9b0b4", near=8.0, far=34.0, least=0.08, most=0.42, lift="#0c0408", warm="#fff0dc", sun=(0.18, 0.11, 0.03), shade=(0.02, 0.0, 0.06), pen=0.85, rich=0.86),
    "night": Air(haze="#3d4b80", near=8.0, far=34.0, least=0.06, most=0.46, lift="#04040c", warm="#eef0ff", sun=(0.05, 0.07, 0.15), shade=(0.0, 0.0, 0.05), pen=0.85, rich=1.05, ink=(0.040, 0.030, 0.065)),
}
SETTLE = {}
SKIED = {"day": None, "late": None, "night": None}
SKIES = {
    "late": Sky(colours=("#7a6cae", "#a884b8", "#d698ae", "#f6b294", "#ffd49c"), bottom=300, glow="#ffe2a4", glow_at=(180, 230, 700), cloud=("#a47cb0", "#eeaeb0", "#ffe0b8"), veil="#ffc9b4"),
    "night": Sky(colours=("#0f1740", "#17235c", "#24357c", "#3a4f98", "#5468ae"), bottom=300, glow="#a9bcf4", glow_at=(200, 60, 380), cloud=("#27346c", "#43538f", "#7383c4"), veil="#5468b0", stars=330),
}
# The crowd sits behind the wall's top and the tall column of the day's picture.
BEHIND = {"crowd": "day"}
