"""The avenue at evening, its lamps caught as far as `reach` along the
road. Every curtain is open again: there is a night to look at."""
import trailkit  # noqa: F401
from glass_town import lamplight, street

import promenade_plan as plan

NEAR, MIDDLE, LAST = 2000, 4000, plan.END   # its lamps catch in this order


def build(hour, reach=0):
    lit = lambda d: d < reach
    street.stand(lit=lit, home=lit, how="open", panes=dict(colour=hour.near.haze, strong=0.7, cover=0.10))
    lamplight.burn(lit)
    hour.light()
