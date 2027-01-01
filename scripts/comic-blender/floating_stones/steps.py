"""The way up to the Nest: rounds of marble that float, each on its own rock."""
import trailkit  # noqa: F401
import kit
from heights.props import marble
from kinds import THING
from kit import Shape
from things import gold

from . import stone


def marble_step(camera, unit, row, wide, away, seed):
    """Its top there in the picture, `wide` across, so far away."""
    k = away / camera.focal
    x, y = camera.spot(unit, away)
    z, r = camera.eye + (camera.horizon - row) * k, wide / 2 * k
    s = Shape("marble-step", seed)
    s.use(marble(seed)).lathe([(0.90 * r, -0.17 * r), (0.98 * r, -0.13 * r), (r, -0.03 * r), (0.975 * r, 0), (0.01, 0)], 56)
    s.use(gold()).lathe([(0.99 * r, -0.075 * r), (1.02 * r, -0.05 * r), (0.99 * r, -0.025 * r)], 56, close=False)
    kit.stand(s.mesh(), (x, y, z), index=THING)
    stone.hang(f"step-rock-{seed}", seed, lambda u, v: (x + 0.9 * r * u, y + 0.9 * r * v), 1.05 * r, drop=0.16 * r, up=z)
