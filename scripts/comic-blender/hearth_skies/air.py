"""Their hours (peaks_hours.py)."""
from dataclasses import replace

from peaks_hours import DUSK, NIGHT

SKY = DUSK.sky
SKIES = {"up": replace(DUSK.sky, bottom=828, glow_at=(1700, 860, 760)), "storm": NIGHT.sky}
SKIED = {"up": None, "dusk": None}
# The wall of cloud stands clear of the haze: it is dark before a paler sky.
AIR = {"up": DUSK.far, "dusk": DUSK.far, "storm": replace(NIGHT.far, least=0.0, most=0.10, pen=0.35, sea=("#1d1a3a", "#48426f", "#8d86b4"))}
SETTLE = {}
UPRIGHT = ("storm",)
SOFT_RIM = True
