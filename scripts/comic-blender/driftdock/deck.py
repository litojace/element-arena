"""Driftdock's boardwalk seen from on it: planks laid away from us, a beam
along its near edge, the posts that carry it, and bollards with a slack rope
along its far side."""
import math

import trailkit  # noqa: F401
import kit
from decking import plank, weathered
from kinds import PAVING, THING
from kit import TAU, hue
from things import rope

from .views import PANEL

NEAR, FAR = PANEL.away_at(815), PANEL.away_at(666)
SAND = -0.42        # how far below the planks the Flats lie
PLANK, THICK = 0.155, 0.045
BEAMS = (NEAR + 0.07, NEAR + 1.45, NEAR + 2.85, NEAR + 4.2, FAR - 0.07)
JOINTS = (BEAMS[1:3], BEAMS[2:4])  # where a plank's two lengths meet, by turns


class Deck:
    """The planks as a `ground` for standing.py: level, at the cast's feet."""

    @staticmethod
    def heights(x, y, lie=None):
        import numpy as np
        return np.zeros(np.shape(x), np.float32)


def at(unit, away):
    return PANEL.spot(unit, away)


def lay(until=None, foot=-0.95):
    """The planks from past the picture's left to `until` (a place across the
    near edge), or past its right; `foot`: how low its posts go."""
    s = kit.Shape("dock")
    x0, x1 = at(-420, FAR)[0], at(4020, FAR)[0] if until is None else at(until, NEAR)[0]
    n = round((x1 - x0) / PLANK)
    wide = (x1 - x0) / n
    for i in range(n):
        x = x0 + (i + 0.5) * wide
        meet = JOINTS[i % 2][s.rnd.randrange(2)]
        ends = (NEAR - s.rnd.uniform(0, 0.03), meet, FAR + s.rnd.uniform(0, 0.03))
        for a, b in zip(ends, ends[1:]):
            s.use(plank(s.rnd.randrange(4)))
            s.box((x, (a + b) / 2, -THICK / 2 + s.rnd.uniform(-0.005, 0)), (wide - 0.011, b - a - 0.008, THICK), 0.006,
                  (s.rnd.uniform(-0.0006, 0.0006), s.rnd.uniform(-0.016, 0.016), 0))
        s.use(hue("#4a3a33", rough=0.6, metal=0.4, worn=0))
        for y in (*BEAMS[:1], *BEAMS[1:-1], BEAMS[-1]):
            for dx in (-0.036, 0.036):
                for dy in ((-0.035, 0.035) if y == meet else (0,)):
                    s.ball((x + dx, y + dy, 0.001), 0.0085, (1, 1, 0.45), 1)
    s.use(weathered(2))
    for y in BEAMS:
        long = 2.2
        for k in range(math.ceil((x1 - x0) / long)):
            a, b = x0 + k * long, min(x1, x0 + (k + 1) * long)
            s.box(((a + b) / 2, y, -THICK - 0.032), (b - a - 0.006, 0.10, 0.064), 0.010)
    s.use(hue("#33262a", worn=0, vary=0)).box(((x0 + x1) / 2, (NEAR + FAR) / 2, -THICK - 0.012), (x1 - x0, FAR - NEAR - 0.10, 0.006), 0.001)  # no light between them
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    posts(x0, x1, foot)


def posts(x0, x1, foot, apart=0.96):
    """What carries it, under both edges; shells grow where the tide reaches."""
    s = kit.Shape("dock-posts")
    x = x1 - 0.12
    while x > x0:
        for y in (NEAR + 0.10, FAR - 0.10):
            s.use(weathered(s.rnd.choice((0, 2)))).tube([(x + s.rnd.uniform(-0.02, 0.02), y, foot), (x, y, -THICK)], [0.066, 0.060], 14)
        short = foot > -0.3  # on the sand: only a few, low, so the post still shows
        for _ in range(5 if short else 16):
            a = s.rnd.uniform(math.pi, TAU)
            z = s.rnd.uniform(foot, foot + 0.018) if short else s.rnd.uniform(-0.30, -0.19)
            s.use(hue("#efe6d6", second="#cdbfae", worn=0.3, vary=0))
            s.ball((x + 0.061 * math.cos(a), NEAR + 0.10 + 0.061 * math.sin(a), z), s.rnd.uniform(0.004, 0.007) if short else s.rnd.uniform(0.006, 0.013), n=1)
        x -= apart
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def corner_post(until, foot, tall=0.235):
    """The stout post at the near corner where the planks stop, down to the
    sand: nearer to us than they are."""
    s = kit.Shape("corner-post")
    x, y = at(until, NEAR)[0] + 0.062, NEAR - 0.02
    s.use(weathered(2)).tube([(x, y, foot - 0.05), (x, y, tall - 0.02)], [0.062, 0.056], 18)
    s.lathe([(0.056, tall - 0.03), (0.050, tall - 0.006), (0.020, tall)], 18, (x, y, 0))
    s.use(rope())
    for z in (0.120, 0.150, 0.180):
        s.lathe([(0.055, z - 0.015), (0.072, z), (0.055, z + 0.015)], 18, (x, y, 0), close=False)
    s.use(hue("#efe6d6", second="#cdbfae", worn=0.3, vary=0))
    for _ in range(22):
        a = s.rnd.uniform(math.pi, TAU)
        s.ball((x + 0.061 * math.cos(a), y + 0.061 * math.sin(a), foot + abs(s.rnd.gauss(0.03, 0.03))), s.rnd.uniform(0.005, 0.011), n=1)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def moorings(runs, away, tall=0.27):
    """Bollards along the far side at these places across; those of one run
    are joined by a slack rope, tied round each."""
    s = kit.Shape("moorings")
    for run in runs:
        spots = [at(u, away) for u in run]
        for x, y in spots:
            s.use(weathered(2)).tube([(x, y, -0.10), (x, y, tall - 0.03)], [0.056, 0.052], 14)
            s.lathe([(0.056, tall - 0.06), (0.066, tall - 0.045), (0.060, tall - 0.012), (0.034, tall)], 16, (x, y, 0))
            s.use(rope())
            for z in (0.155, 0.185):
                s.lathe([(0.052, z - 0.015), (0.068, z), (0.052, z + 0.015)], 16, (x, y, 0), close=False)
        for (ax, ay), (bx, by) in zip(spots, spots[1:]):
            s.tube([(ax + 0.05 + (bx - ax - 0.10) * u, ay - 0.045, 0.17 - 0.095 * math.sin(math.pi * u)) for u in [i / 20 for i in range(21)]], 0.015, 8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
