"""The skies' air (coil_hours.py): the clouds keep the hue of the light in
them."""
from dataclasses import replace

from coil_hours import CLEAR, STORM

SKY = STORM.sky
SKIES = {"clear": CLEAR.sky}
_UNDER = replace(STORM.far, least=0.0, most=0.42, pen=0.35, sea=("#141530", "#34365f", "#8f94c4"), hued=0.75)
_AFTER = replace(CLEAR.far, least=0.0, most=0.42, pen=0.35, sea=("#2b3164", "#535a92", "#a3a6d2"), hued=0.4)
AIR = {"storm": _UNDER, "town": _UNDER, "town_out": _UNDER, "clear": _AFTER}
SKIED = {name: None for name in AIR}
SETTLE = {}
