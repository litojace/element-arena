"""The hall's air: the dark under the ground. Its far wall is the whole middle of
the picture, so its haze and its darks are a step lighter than in the burrows:
with theirs the hall came out darker than the drawn one it takes the place of."""
from dataclasses import replace

from roots_hours import DARK

NOW = replace(DARK.near, haze="#5a4a50", most=0.50, lift="#211a18")

SKY = DARK.sky
AIR = {"hall": NOW, "cast": NOW, "then": DARK.near}
SETTLE = {}
