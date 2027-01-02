"""The bay's air by day."""
from dataclasses import replace

from shallows_light import FAR_AIR, SKY  # noqa: F401 (the sky is read from here)

# The clouds that drift over it: a soft blue lilac underneath, no pink, tops of
# cream white, as over Trail's End (the owner's middle step, 31 Dec), bluer here.
CLOUD = ("#b0bad8", "#ebebef", "#fffcf4")
AIR = {"far_wreck": FAR_AIR, "far_dock": FAR_AIR, "cumulus": replace(FAR_AIR, least=0.0, most=0.0, pen=0.0, sea=CLOUD)}
SETTLE = {}
SKIED = {"far_wreck": None, "far_dock": None}  # the sky behind all of it
UPRIGHT = ("cumulus",)  # clouds that stand facing us: all of one as far
SOFT_RIM = True
