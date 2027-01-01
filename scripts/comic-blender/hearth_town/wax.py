"""Candle-wax: a hundred years of candles burnt down on every ledge."""
import math

import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape
from peaks.props import candle, wax


def stub(s, at, r, h):
    """One candle on a ledge or a ridge, a pool of its wax round it."""
    s.move(at)
    s.use(wax(0)).ball((0, 0, 0.0), 1, (r * 1.9, r * 1.5, 0.022), 2)
    candle(s, 0, 0, r, h)
    s.move()


def runs(s, points, r):
    """Wax run down along points, thinner and thinner to the bead it ends in."""
    n = len(points)
    s.use(wax(1)).tube(points, [r * (1 - 0.55 * i / (n - 1)) for i in range(n)], 7)
    s.ball(points[-1], r * 0.72, (1, 0.8, 1.25), 1)


def down_the_slope(s, x, on, long, r=0.026, spread=0.055):
    """Runs from a candle on a ridge down the tiles; `on(v)` is the roof's
    (y, z), v of the way down it."""
    for k in range(3):
        end = long * (1.0, 0.45, 0.65)[(k + round(x * 10)) % 3]
        px = x + (k - 1) * spread
        runs(s, [(px + 0.006 * math.sin(i + k), *on(end * i / 7)) for i in range(8)], r * (1.0, 0.8, 0.9)[k])


def group(x, y, tall, seed, k=1.0, crowd=False, z=0.0):
    """Two great candles melted together on the paving, their wax round them;
    `crowd`: two small ones more."""
    s = Shape("great-candles", seed)
    side = 1 if seed % 2 else -1
    r = 0.105 * tall / 0.62 * (0.74 if crowd else 1)
    s.use(wax(0)).ball((0.02 * side, -0.01, 0.0), 1, (r * 2.2, r * 1.5, 0.026), 3, 0.18)
    candle(s, -side * r * 0.72, 0.02, r, tall)
    candle(s, side * r * 0.98, -0.02, r * 0.74, tall * 0.62)
    if crowd:
        s.use(wax(0)).ball((0, -0.02, 0.0), 1, (r * 3.6, r * 1.9, 0.024), 3, 0.18)
        candle(s, -side * r * 2.35, -0.03, r * 0.66, tall * 0.44)
        candle(s, side * r * 2.45, 0.03, r * 0.70, tall * 0.34)
    kit.stand(s.mesh(), (x, y, z), k, index=THING)
