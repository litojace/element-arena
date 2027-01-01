"""Water that shoots straight up and falls back where it stood: what somebody
big comes out of, or drops into. It is thrown for half a second, weaker all
the while, so it stands full from the ground up, and then sinks from the top."""
import numpy as np

from . import splash, stage
from .thrown import Thrown, wandering

THROWS = 0.44  # seconds it is thrown for
ROUND = 0.72  # how far its foot reaches from the middle, in champions


def jet(r, threads, each, fast, lean, throws, near=0.25, big=1.0):
    """A round jet of so many threads of water side by side, each of so many
    parcels one over the other: what makes it run in long streaks. `fast`: its
    slowest and fastest as it begins; `lean`, from and to, how far out its
    edge goes for what it goes up."""
    turn = np.sort(r.uniform(-1, 1, threads))
    from_middle = ROUND * r.uniform(near, 1, threads) ** 0.6
    # the middle goes highest, its edge lower, in fingers
    most = wandering(r, turn, 11, 0.70, 1) * (0.60 + 0.40 * wandering(r, turn, 37, 0, 1) ** 1.3) * (1 - 0.48 * (from_middle / ROUND) ** 2)
    leans = lean[0] + (lean[1] - lean[0]) * wandering(r, turn, 19, 0, 1)
    white = wandering(r, turn, 48, -0.35, 0.95)
    way = np.stack([np.cos(np.pi * turn), np.sin(np.pi * turn)], -1)
    turn, from_middle, most, leans, white = (np.repeat(a, each) for a in (turn, from_middle, most, leans, white))
    way, many = np.repeat(way, each, axis=0), threads * each
    born = throws * r.random(many) ** 1.2
    weaker = 1 - 0.45 * born / throws
    share = r.random(many) ** 0.62
    up = (fast[0] + (fast[1] - fast[0]) * share * most) * weaker
    out = up * leans * from_middle / ROUND
    at = np.column_stack([way * from_middle[:, None] + r.normal(0, 0.012, (many, 2)), np.zeros(many)])
    speed = np.column_stack([way * out[:, None] + r.normal(0, 0.05, (many, 2)), up])
    size = (0.058 - 0.030 * share) * r.uniform(0.85, 1.15, many) * big
    # it whitens where it tears: toward its tips
    tone = np.clip(white + 0.45 * share ** 3 + r.normal(0, 0.06, many), 0, 1)
    return Thrown(born, at, speed, size, tone)


def build(ms):
    r = np.random.default_rng(81)
    t = ms / 1000
    thrown = (jet(r, 330, 85, (1.2, 15.6), (0.08, 0.34), THROWS)
              + jet(r, 220, 34, (0.8, 7.2), (0.40, 0.95), THROWS * 0.6, near=0.85))
    splash.sheets(thrown, t, stage.place)
    drops = jet(r, 300, 1, (6.0, 16.5), (0.05, 0.36), THROWS * 0.6)
    drops.size = 0.012 + 0.030 * r.random(len(drops.born)) ** 2.4
    splash.flying(drops, t, stage.place)
