"""The morning air high up: clear below, the horizon in haze."""
from dataclasses import replace

from trails_end.air import AIR as VALE
from trails_end.air import SKY as _SKY

AIR = {"far": replace(VALE["far"], near=11.0, far=58.0, least=0.15, most=0.80, pen=0.7)}
SKY = replace(_SKY, bottom=330)
SETTLE = {}
