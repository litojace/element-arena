"""Deep night on the terrace."""
from dataclasses import replace

from promenade_hours import TERRACE
from star_river import River

SKY = TERRACE.sky
AIR = {"far": replace(TERRACE.far, near=60, far=420, most=0.34), "night": TERRACE.near}
RIVER = River((-200, 330), (3800, -30), 105, "#6d6cb4")
SETTLE = {}
