"""The air on deck at dusk: clear, all of it is near."""
from dataclasses import replace

from heights_hours import AT_DUSK, EVENING

AIR = {name: replace(EVENING.near, near=24.0, far=120.0) for name in ("deck", "corner")}
SKY = EVENING.sky
SETTLE = {}
HALOS = {"deck": AT_DUSK}
