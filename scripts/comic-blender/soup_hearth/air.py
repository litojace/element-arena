"""The kitchen's air: warm, a little smoky toward the wall."""
from paint import Air
from trails_end.air import SKY  # noqa: F401

_ROOM = dict(haze="#d9a878", near=7.0, far=12.0, least=0.0, most=0.10, lift="#150a06", warm="#fff0da",
             sun=(0.14, 0.09, 0.02), shade=(0.02, 0.0, 0.03), rich=1.05, ink=(0.10, 0.05, 0.045), pen=0.9, wander=0.0)
AIR = {"mid": Air(bloom=0.35, **_ROOM), "fire": Air(bloom=0.5, **_ROOM)}
SETTLE = {}
