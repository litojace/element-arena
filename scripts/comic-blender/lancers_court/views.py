"""From its south side. Its plan is the comic's (scenery/paint/
lancers-court-plan.ts and -stand.ts), in the Promenade's ground units."""
import promenade_plan as plan

PANEL = plan.looking(plan.MIDDLE)
VIEWS = {"panel": PANEL}
HALF, BACK, DEEP, STEPS, HEART, SUN = 1900, 2250, 150, 640, 1050, 400
NEAR, LIP = 480, 46
COLUMNS = tuple((i + 0.5) * 440 - 440 for i in range(-9, 4))
FRONT, REAR, TALL, ROUND = 2480, 2860, 760, 52
LANES, LANE_HALF = (-1.45, 1.45), 96
ATRIUM, ATRIUM_FOOT, SIZE = 2455, 534, 0.97     # across the picture, its foot's row

LAWN = DEEP / plan.UNIT                          # the gardens' ground, over the court's floor
ATRIUM_AWAY = (PANEL.eye - LAWN) * PANEL.focal / (ATRIUM_FOOT - PANEL.horizon)
