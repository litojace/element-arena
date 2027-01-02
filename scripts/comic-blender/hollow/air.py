"""The cave's air: dim and cool, the far wall sunk in a slate-blue dusk."""
from paint import Air
from trails_end.air import SKY  # noqa: F401

_CAVE = dict(lift="#060510", warm="#f6f0ff", sun=(0.10, 0.09, 0.08), shade=(0.0, 0.0, 0.04), rich=1.02, ink=(0.050, 0.038, 0.075), bloom=0.5)
AIR = {"far": Air(haze="#5b6088", near=9.0, far=18.0, least=0.04, most=0.34, pen=0.7, **_CAVE),
       "mid": Air(haze="#5b6088", near=8.0, far=18.0, least=0.0, most=0.42, pen=0.85, **_CAVE)}
SETTLE = {}
# The daylight falling through the roof, from the picture's top to the floor:
# across at its top and its foot, the foot's row, half its width, its colour.
SHAFT = {"far": (1188, 1610, 640, 125, "#f3ead2", 0.40)}
