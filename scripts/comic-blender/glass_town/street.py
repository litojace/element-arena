"""The whole avenue, as either end sees it: paving, lawns, roof, houses, and
what lines the road. `lit(d)` says whether what stands so far off is lit."""
import trailkit  # noqa: F401
import kit
from kinds import LAMP, THING
from promenade.props import crystal_bird, gilt_lamp

import promenade_plan as plan

from . import fountain, green, houses, stone, vault

LAMP_TALL = 530 / plan.UNIT / 1.56


def lamps(lit, spots=plan.LAMPS):
    for i, (x, d) in enumerate(spots):
        px, py, _ = plan.at(x, d)
        on = lit(d)
        o = kit.stand(lamp(on, i), (px, py, 0), LAMP_TALL, index=LAMP if on else THING)
        o.visible_shadow = not on  # its own light comes from inside it


def lamp(on, seed, bright=1.0, warm="#ffe6b2"):
    """The map's gilt lamp; out, its globe is only pale glass."""
    from promenade import props
    globe = dict(col=warm, second="#fff8e2", glow=bright) if on else dict(col="#e9e4ee", second="#ffffff")
    kept, props.glow = props.glow, lambda *_: kit.hue(rough=0.15, mottle=0.08, worn=0, vary=0, **globe)
    try:
        return gilt_lamp(False, seed)
    finally:
        props.glow = kept


def stand(lit=lambda d: False, home=None, how="drawn", panes=None, skip=()):
    stone.pavement()
    stone.avenue()
    green.lawns()
    green.hedges()
    green.cypresses()
    for i, (x, d, tall) in enumerate(plan.PALMS):
        green.palm(x, d, tall, i)
    vault.stand(**(panes or {}))
    houses.row(home or lit, how)
    lamps(lit)
    for i, (x, d) in enumerate(plan.FOUNTAINS):
        fountain.stand((*plan.at(x, d)[:2], 0), i)
    for i, (x, d) in enumerate(plan.STATUES):
        kit.stand(crystal_bird(i), (*plan.at(x, d)[:2], 0), 1.0, 0, THING, mirror=x > 0)
