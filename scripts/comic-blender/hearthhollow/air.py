"""The square's air, at sunset and by night."""
from peaks_hours import DUSK, NIGHT
from halos import Halo
from kinds import LITTLE
from smoke import Smoke

BY_NIGHT = ("night", "hung", "festival", "festival_coals")
SKY = DUSK.sky
SKIES = {name: NIGHT.sky for name in ("night_far", *BY_NIGHT)}
SKIED = {"night_far": None}
AIR = {"far": DUSK.far, "night_far": NIGHT.far, "mid": DUSK.near, "caught": DUSK.near, "coals": DUSK.near, "woodpile": DUSK.near, "grove": DUSK.near, "roofs": DUSK.near} | {name: NIGHT.near for name in BY_NIGHT}
CHANGED = {"hung": "night"}
SMOKE = {"festival": (  # out of every pot, the wind from the left
    Smoke(233, 163), Smoke(737, 87), Smoke(1262, 95), Smoke(2417, 45, 120), Smoke(2940, 117), Smoke(3597, 158),
    Smoke(1528, 284, 80, 6, strong=0.5), Smoke(2175, 268, 80, 6, strong=0.5))}
SMOKE["festival_coals"] = SMOKE["festival"]
LANTERNS = Halo("#ffb460", 2.2, 0.42, moon=None, kinds=(LITTLE,), shining=0.86, spots=((1078, 606, 34),))
HALOS = {"festival": LANTERNS, "festival_coals": LANTERNS}
SETTLE = {}
