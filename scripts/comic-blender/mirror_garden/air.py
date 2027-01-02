"""The Glare in the garden, and the wall it makes of the gate."""
from promenade_hours import GARDEN, GARDEN_GATE

SKY = GARDEN.sky
AIR = {"far": GARDEN.far, "walk": GARDEN.near, "bank": GARDEN.near, "above": GARDEN.near, "pads": GARDEN.near, "gate": GARDEN_GATE.near, "lantern": GARDEN.near}
BLAZE = {"far": (2860, 330, 620, 330, "#fffdf2", 0.75)}
DAZZLE = {"gate": (2290, 470, 470, 330, "#fffdf2", 0.40)}
SETTLE = {}
