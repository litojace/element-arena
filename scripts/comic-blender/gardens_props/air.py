"""The props' air: the Gardens' night, and nothing between them and us."""
from dataclasses import replace

from gardens_moon import NEAR_AIR, sky

from .views import WINDOWS

SKY = sky((1800, 100), 440)  # no picture here shows it
AIR = {name: replace(NEAR_AIR, least=0.0, most=0.0) for name in WINDOWS}
SETTLE = {}
