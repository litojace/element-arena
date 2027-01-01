"""The last of the sunset, as everywhere in the Peaks at that hour."""
from peaks_hours import DUSK

SKY = DUSK.sky
AIR = {"far": DUSK.far} | {name: DUSK.near for name in ("ring", "stair", "climb", "plug", "shut", "running")}
SETTLE = {}
