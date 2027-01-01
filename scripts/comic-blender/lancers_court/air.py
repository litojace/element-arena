"""The Glare over the court, brightest round the Atrium."""
from promenade_hours import COURT

SKY = COURT.sky
SKIED = {}
AIR = {"far": COURT.far, "court": COURT.near, "rim": COURT.near, "column": COURT.near}
BLAZE = {"far": (2455, 455, 260, 230, "#fff8e2", 1.0)}
SETTLE = {}
