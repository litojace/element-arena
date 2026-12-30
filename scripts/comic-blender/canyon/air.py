"""The canyon's air: warm dust that thickens toward the light at its end."""
from paint import Air

from trails_end.air import AIR as VALE, SKY  # noqa: F401

# (The near layer is built walls.SMALL as large, and so are its distances.)
AIR = {"far": VALE["far"],
       "mid": Air(haze="#efd8c8", near=1.6, far=16.0, least=0.14, most=0.68, lift="#120700", warm="#fff0d6", pen=0.8, rich=0.74, sun=(0.24, 0.14, 0.03))}
SETTLE = {}
