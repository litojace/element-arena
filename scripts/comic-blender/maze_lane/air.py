"""Deep in the maze: dark, a slot of sky."""
from dataclasses import replace

from gardens_moon import NEAR_AIR, sky

AIR = {"far": NEAR_AIR}
SKY = replace(sky((1500, -300), 420), colours=("#0d0b26", "#131034", "#1c1846", "#262052", "#2e2660"), stars=60)
SETTLE = {}
