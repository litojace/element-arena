"""The Sky Terrace's cliff, far up over the old ring, and the stair up its
face: open (in the ring's own picture), or shut by the last old wax."""
import trailkit  # noqa: F401
import kit
from hearth_town import basalt
from kinds import THING
from kit import Shape

AWAY, WIDE, TOP, FOOT = 30.0, 9.9, 3.54, -0.6
STAIR, TREAD, TREADS = 0.95, 0.06, 26


def far_up():
    basalt.lantern_terrace(0, AWAY, FOOT, WIDE, TOP, 52, STAIR, TREAD)


def shut():
    s = Shape("last-wax", 53)
    basalt.wax_fall(s, 0, AWAY - 0.22, -0.30, TOP + 0.10, STAIR, TREAD * TREADS, 3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
