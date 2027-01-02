"""The air there: the dark under the ground, and gold deep in the tunnel, where
the lamps they carry fill it."""
from dataclasses import replace

from roots_hours import DARK

SKY = DARK.sky
AIR = {"ridge": replace(DARK.near, haze="#ffcd86", near=10.5, far=18.5, most=0.97)}
SETTLE = {}
