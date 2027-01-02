"""The Observatory's air: clear inside, and the sky its slit opens on, where
only the top of the evening shows."""
from dataclasses import replace

from heights_hours import AFTER_DARK, EVENING

AIR = {"room": replace(EVENING.near, near=9.0, far=60.0, bloom=0.7), "slit_sky": EVENING.near}
_top, _high, _mid = EVENING.sky.colours[:3]
SKY = EVENING.sky
SKIES = {"slit_sky": replace(EVENING.sky, colours=("#221e5a", _top, "#433a84", _high, "#6b5299", _mid), bottom=900, glow="#7a6cc4", glow_at=(1012, 172, 420), stars=420)}
SKIED = {"slit_sky": None}
SETTLE = {}
HALOS = {"slit_sky": AFTER_DARK}
