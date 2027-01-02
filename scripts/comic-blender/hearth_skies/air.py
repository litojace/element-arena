"""Their hours (peaks_hours.py)."""
from dataclasses import replace

from peaks_hours import DAWN, DUSK, NIGHT

SKY = DUSK.sky
STORM = ("storm_back", "storm_front")
SKIES = {"up": replace(DUSK.sky, bottom=828, glow_at=(1700, 860, 760)), **dict.fromkeys(STORM, NIGHT.sky)}
SKIED = {"up": None, "dusk": None}
# The wall of cloud stands clear of the haze: it is dark before a paler sky.
AIR = {"up": DUSK.far, "dusk": DUSK.far, **dict.fromkeys(STORM, replace(NIGHT.far, least=0.0, most=0.10, pen=0.35, sea=("#151330", "#302b56", "#645c8e")))}
# The clouds that drift by: shade, half tone, light. By night their bodies are
# close to the sky's own color.
DRIFTING = {"dusk_clouds": (DUSK, ("#7a4684", "#cf6f86", "#ffc498")), "night_clouds": (NIGHT, ("#27244f", "#3c3668", "#6c6096")), "dawn_clouds": (DAWN, ("#aea4d2", "#eecbd2", "#fff0dc"))}
AIR |= {name: replace(hour.far, least=0.0, most=0.0, pen=0.0, sea=sea) for name, (hour, sea) in DRIFTING.items()}
SETTLE = {}
UPRIGHT = (*STORM, *DRIFTING)
SOFT_RIM = True
