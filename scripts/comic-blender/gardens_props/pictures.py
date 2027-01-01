"""The comic's pictures of these props (trails_end/pictures.py says how to read
this). The two rocks stay the game's drawing: one of them is Shadopus."""
from .halo import halo
from .lapping import laps

PICTURES = {
    "gardens-roof": ("roof", (3600, 420), 78), "gardens-rail": ("rail", (3600, 190), 78),
    "gardens-hedge": ("hedge", (1840, 520), 78), "gardens-hedge-lit": ("hedge_light", (1840, 520), 78),
    "gardens-topiary": ("topiary", (760, 820), 80), "gardens-topiary-lit": ("topiary_light", (760, 820), 80),
    "gardens-lantern": ("lantern", (1000, 720), 80), "gardens-lantern-lit": ("lantern_light", (1000, 720), 80),
    "gardens-table": ("table", (560, 260), 86), "gardens-table-plum": ("table_plum", (420, 210), 86), "gardens-spout": ("spout", (760, 560), 82),
    "gardens-boat-far": ("boat_far", (520, 190), 86), "gardens-boat-near": ("boat_near", (520, 190), 86),
}
LIT = {"hedge_light": ("hedge_lit", "hedge"), "topiary_light": ("topiary_lit", "topiary"), "lantern_light": ("lantern_lit", "lantern")}
GOLDEN = 0.85
SOFT = {}
SHADOW = {"gardens-boat-far": (0.462, 0.66, 0.40, 0.13), "gardens-hedge": (0.48, 0.885, 0.46, 0.045), "gardens-topiary": (0.53, 0.955, 0.42, 0.030)}
BENEATH = {"gardens-boat-near": laps, "gardens-lantern-lit": halo}
SMOOTH = ("gardens-lantern-lit",)
OPAQUE = ()
