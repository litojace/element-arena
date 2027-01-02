"""The air over the Lantern Yard."""
from gardens_moon import FAR_AIR, sky

from .far import NIGHT

AIR = {"far": FAR_AIR}
SKY = sky(NIGHT.moon[:2], 455)
SETTLE = {}
