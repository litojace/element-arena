"""The Shade's air: the bright garden outside, and its evening."""
from promenade_hours import AFTERGLOW, GLARE, SHADE, SHADE_DUSK

SKY = GLARE.sky
SKIES = {"dusk_far": SHADE_DUSK.sky}
SKIED = {"dusk_far": None}
AIR = {"far": GLARE.near, "dusk_far": AFTERGLOW.near, "under": SHADE.near, "evening": SHADE_DUSK.near, "hammock_front": SHADE_DUSK.near}
BLAZE = {"far": (2480, 440, 640, 240, "#fffaea", 0.62)}
SETTLE = {}
