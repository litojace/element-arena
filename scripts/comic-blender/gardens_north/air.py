"""The bank by night: its body close to the sky's color, only its top takes a
little of the moon."""
from dataclasses import replace

from gardens_moon import FAR_AIR
from gardens_wide.garden import SKY  # noqa: F401

AIR = {"bank": replace(FAR_AIR, least=0.0, most=0.0, pen=0.0, sea=("#28235c", "#443c88", "#8f84cf"))}
SETTLE = {}
UPRIGHT = ("bank",)
SOFT_RIM = True
