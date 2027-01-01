"""No air between it and us but the Vale's own light."""
from dataclasses import replace

from trails_end.air import AIR as VALE
from trails_end.air import SKY  # noqa: F401

_CLEAR = replace(VALE["mid"], least=0.0, most=0.0, pen=1.0)
AIR = {name: _CLEAR for name in ("stone", "grass", "rubble")}
SETTLE = {}
