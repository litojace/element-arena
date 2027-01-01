"""A cord that hangs between two pins, as the Lobby's own drawing has it
(modeled/<den>.json: its two ends, their row, how far it sags)."""
import comickit  # noqa: F401
import kit
import materials as M
import numpy as np
from kinds import THING
from room import on_wall, pin


def cord_at(cord, u):
    """The row the cord hangs at."""
    t = (u - cord["x0"]) / (cord["x1"] - cord["x0"])
    return cord["y"] + 4 * cord["sag"] * t * (1 - t)


def cord(cord, colour, out=5):
    x0, x1, row = cord["x0"], cord["x1"], cord["y"]
    s = on_wall("cord", 0, 0, out=out)
    s.use(M.cloth(colour)).tube([(u, 0, -cord_at(cord, u)) for u in np.linspace(x0, x1, 60)], 0.9, 6)
    for u in (x0, x1):
        pin(s, u, row).use(M.brass())
        s.tube([(0, 0, 0), (0, -6, 0)], 1.4, 8)
        s.ball((0, -7, 0), 3.8, (1, 0.7, 1), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
