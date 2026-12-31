"""The boulevard in the Glare (promenade-wide): the cast's road."""
import trailkit  # noqa: F401
import kit
from glass_town import street
from glass_town.vault import sheen
from kinds import GLASS
from kit import Shape

import promenade_plan as plan

from promenade_hours import GLARE


RUN = (900, plan.END)                # from where to where along the road
STEPS = 90


def lane():
    """The light of the doors pouring down the road toward us, strongest at
    their foot, its sides soft."""
    s = Shape("lane", 1)
    d0, d1 = RUN
    at = [d0 * (d1 / d0) ** (i / STEPS) for i in range(STEPS + 1)]
    for i, (a, b) in enumerate(zip(at, at[1:])):
        for j, half in enumerate((230, 330, 420)):
            s.use(sheen("#fffbea", 1.15, 0.36 * ((i + 1) / STEPS) ** 1.6))
            up = 0.006 + 0.003 * j
            s.add([(*plan.at(x, d)[:2], up) for x, d in ((-half, a), (half, a), (half, b), (-half, b))], [(0, 1, 2, 3)])
    o = kit.stand(s.mesh(), (0, 0, 0), index=GLASS)
    o.visible_shadow = o.visible_diffuse = o.visible_glossy = False


def build(camera, look_only=False):
    street.stand(lit=lambda d: True, home=lambda d: False)
    lane()
    GLARE.light()
    return camera
