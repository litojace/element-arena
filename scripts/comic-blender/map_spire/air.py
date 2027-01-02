"""The night map's air: clear, in the night Vale's colors."""
from dataclasses import replace

from vale_night.air import AIR as VALE
from vale_night.air import SKY  # noqa: F401

_clear = replace(VALE["near"], pen=0.7, wander=0.0)
AIR = {"night": _clear, "lit": replace(_clear, bloom=0.55)}
SETTLE = {}
BLOOM = ("lit",)
