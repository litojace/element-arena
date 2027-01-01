"""Looking east down the Promenade to the Sun Atrium, its Glare in our faces."""
import promenade_plan as plan

PANEL = plan.looking(plan.EAST)
VIEWS = {"panel": PANEL}
DOORS = plan.at(0, plan.END + 150)       # where the light comes from
