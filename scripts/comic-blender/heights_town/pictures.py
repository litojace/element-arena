"""The town's pictures. From the Nest it is the same view, smaller about the
eye line and further right (TOWN, scenery/paint/heights-balcony.ts)."""
from .town import FIELD, STIRRER

STIR_BOX = (160, 110)  # the sheep cloud that turns in its sleep
AT = FIELD.seen(*STIRRER[:2])
PICTURES = {"heights-mid": ("mid", (2880, 720), 78), "heights-town-dawn": ("dawn", (2880, 720), 78),
            "heights-sheep": ("stirrer", (224, 154), 84)}
SIZE, FROM, TO, EYE_LINE = 0.74, 1840, 2050, 504
CUT = {"heights-town-dawn": (FROM - TO / SIZE, EYE_LINE - EYE_LINE / SIZE, 3600 / SIZE, 900 / SIZE),
       "heights-sheep": (AT[0] - STIR_BOX[0] / 2, AT[1] + 12 - STIR_BOX[1], *STIR_BOX)}
