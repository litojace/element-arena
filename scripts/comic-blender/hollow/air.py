"""The cave's air: dim and warm, the far wall sunk in a violet dusk."""
from paint import Air
from trails_end.air import SKY  # noqa: F401

_CAVE = dict(lift="#0c0408", warm="#ffeeda", sun=(0.16, 0.09, 0.02), shade=(0.02, 0.0, 0.03), rich=1.02, ink=(0.075, 0.035, 0.045), bloom=0.5)
AIR = {"far": Air(haze="#6d465c", near=9.0, far=18.0, least=0.04, most=0.34, pen=0.7, **_CAVE),
       "mid": Air(haze="#6d465c", near=8.0, far=18.0, least=0.0, most=0.42, pen=0.85, **_CAVE)}
SETTLE = {}
# The daylight falling through the roof, from the picture's top to the floor:
# across at its top and its foot, the foot's row, half its width, its colour.
SHAFT = {"far": (1188, 1610, 640, 125, "#ffdca8", 0.42)}
