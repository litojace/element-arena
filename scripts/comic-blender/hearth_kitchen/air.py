"""The kitchen's air: clear inside, the sunset past its windows."""
from dataclasses import replace

from peaks_hours import DUSK

AIR = {"room": replace(DUSK.near, near=16.0, far=120.0, bloom=0.7)}
SKY = DUSK.sky
SKIES = {}
SKIED = {"room": None}
SETTLE = {}
