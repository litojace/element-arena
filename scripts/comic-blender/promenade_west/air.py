"""Evening air: a real sunset over the west arch, what is left of it a little
later, and the night after."""
from dataclasses import replace

from halos import Halo
from promenade_hours import AFTERGLOW, NIGHT, SUNSET

SKY = SUNSET.sky
SKIES = {"afterglow": AFTERGLOW.sky, "late_far": replace(NIGHT.sky, glow="#7484c4", glow_at=(1740, 430, 300))}  # brightest behind the gate
SKIED = {"afterglow": None, "late_far": None}
SUN = (1740, 465, 46, "#fff0c0")
AIR = {"far": SUNSET.far, "afterglow": AFTERGLOW.far, "late_far": replace(NIGHT.far, most=0.18),  # the gate dark, so the sky shows through it
       "late": NIGHT.near,
       **{name: SUNSET.near for name in ("dusk", "near", "middle", "last")}}
SETTLE = {}
HALOS = {name: Halo("#ffcf88", 2.6, 0.5, moon=None) for name in ('near', 'middle', 'last', 'late')}
