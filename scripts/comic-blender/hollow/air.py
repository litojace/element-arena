"""The cave's air: dim and warm, the far wall sunk in a violet dusk."""
from paint import Air
from trails_end.air import SKY  # noqa: F401

_CAVE = dict(lift="#0c0408", warm="#ffeeda", sun=(0.16, 0.09, 0.02), shade=(0.02, 0.0, 0.03), rich=1.02, ink=(0.075, 0.035, 0.045), bloom=0.5)
AIR = {"far": Air(haze="#6d465c", near=9.0, far=18.0, least=0.18, most=0.55, pen=0.6, **_CAVE),
       "mid": Air(haze="#6d465c", near=8.0, far=18.0, least=0.0, most=0.42, pen=0.85, **_CAVE)}
SETTLE = {}
