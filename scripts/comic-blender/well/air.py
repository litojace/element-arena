"""The air over the well: close to, so hardly any haze but at the picture's
top, where a caption reads."""
from dataclasses import replace

from trails_end.air import AIR as VALE
from trails_end.air import SKY  # noqa: F401
from arena.air import AIR as ARENA
from kinds import THING, WATER

_day = replace(VALE["mid"], near=3.2, far=11.0, least=0.0, most=0.62)
_night = replace(ARENA["night"], near=3.2, far=12.0, least=0.0, most=0.5)
AIR = {"dry": _day, "full": _day, "night": _night}
SETTLE = {}
# The well by itself, in front of whoever leans over it: of which layer, and
# what in it is the well.
PART = {f"{name}-lip": (name, (THING, WATER)) for name in AIR}
