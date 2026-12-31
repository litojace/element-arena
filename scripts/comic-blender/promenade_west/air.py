"""Evening air: a real sunset over the west arch, what is left of it a little
later, and the night after."""
from promenade_hours import AFTERGLOW, NIGHT, SUNSET

SKY = SUNSET.sky
SKIES = {"afterglow": AFTERGLOW.sky, "late_far": NIGHT.sky}
SKIED = {"afterglow": None, "late_far": None}
SUN = (1740, 465, 46, "#fff0c0")
AIR = {"far": SUNSET.far, "afterglow": AFTERGLOW.far, "late_far": NIGHT.far, "late": NIGHT.near,
       **{name: SUNSET.near for name in ("dusk", "near", "middle", "last")}}
SETTLE = {}
