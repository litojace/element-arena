"""What stands in the camp that the trail map's kit has no model of: its tents
in the camp's two colours, the rope round the practice ring."""
import math
from types import SimpleNamespace

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from vale import props

CAMP_RED, CAMP_BLUE = "#c9604a", "#5672a6"


def tent(colour):
    """The map's striped tent in a color of ours: the map's own two are the
    ones its palette names, so one is lent to it while it sews."""
    def sewn(seed):
        own = props.P
        props.P = SimpleNamespace(**{**vars(own), "RED_CLOTH": colour})
        try:
            return props.tent(seed * 2 + 1)
        finally:
            props.P = own
    sewn.__name__ = "tent-" + colour
    return sewn


def rope_fence(p, spots, tall=0.32, seed=4):
    """Posts at `spots` (across, away) and two ropes that sag from one to the
    next, wound once round each."""
    s = kit.Shape("rope-fence", seed)
    feet = [p.at(u, a) for u, a in spots]
    heads = []
    for x, y, z in feet:
        h, lean = tall * s.rnd.uniform(0.95, 1.06), s.rnd.uniform(-0.018, 0.018)
        s.use(props.wood()).tube([(x, y, z - 0.08), (x + lean, y, z + h)], [0.036, 0.029], 9)
        s.use(props.wood(1)).lathe([(0.029, 0), (0.020, 0.018), (0.002, 0.026)], 9, (x + lean, y, z + h))
        heads.append(lambda up, x=x, y=y, z=z, h=h, lean=lean: (x + lean * up, y, z + h * up))
    s.use(props.rope())
    for up in (0.46, 0.84):
        for a, b in zip(heads, heads[1:]):
            (x0, y0, z0), (x1, y1, z1) = a(up), b(up)
            sag = 0.040 * s.rnd.uniform(0.7, 1.3)
            s.tube([(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - 0.03, z0 + (z1 - z0) * t - sag * 4 * t * (1 - t)) for t in np.linspace(0, 1, 11)], 0.011, 6)
        for head in heads:
            x, y, z = head(up)
            for k in (-0.5, 0.5):
                s.tube([(x + 0.040 * math.cos(t), y + 0.040 * math.sin(t), z + k * 0.02) for t in np.linspace(0, math.tau, 13)], 0.010, 5)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
