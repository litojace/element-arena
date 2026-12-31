"""A great fire of coals: broad tongues in the picture's plane, red at their
edge, gold within, palest at the root."""
import trailkit  # noqa: F401
from kit import Shape, hue
from peaks.fires import tongue

EDGE, FLAME, GOLD, HEART = ("#d8401c", "#ee6424", 0.42), ("#ee6c20", "#ff8c30", 0.40), ("#ffa032", "#ffb844", 0.46), ("#ffcc60", "#ffe49a", 0.52)
# Each depth: its color, and its tongues: across, half as wide, how tall, lean, bend.
DEPTHS = (
    (0.06, EDGE, ((-0.19, 0.150, 0.70, -0.10, 0.7), (0.19, 0.145, 0.82, 0.10, -0.7), (0.0, 0.205, 1.00, 0.05, 0.7), (-0.23, 0.075, 0.44, -0.22, 0.6), (0.24, 0.070, 0.50, 0.20, -0.6))),
    (0.02, FLAME, ((-0.15, 0.115, 0.55, -0.08, 0.7), (0.16, 0.110, 0.66, 0.08, -0.7), (0.0, 0.165, 0.84, 0.05, 0.7))),
    (-0.03, GOLD, ((-0.10, 0.085, 0.40, -0.06, 0.6), (0.11, 0.085, 0.48, 0.05, -0.6), (0.01, 0.120, 0.62, 0.04, 0.6))),
    (-0.07, HEART, ((-0.04, 0.060, 0.26, -0.04, 0.4), (0.05, 0.070, 0.36, 0.02, 0.4))),
)
SPARKS = ((0.16, 0.98, 0.016), (-0.20, 0.88, 0.013), (0.03, 1.09, 0.011), (-0.10, 1.03, 0.008))


def blaze(seed):
    """A brazier's fire, a unit tall from its coals."""
    s, side = Shape("blaze", seed), 1 if seed % 2 else -1
    burn = lambda c: hue(c[0], second=c[1], glow=c[2], mottle=0.10, worn=0, vary=0)
    grow = lambda i: 1 + 0.10 * ((seed * 7 + i * 3) % 5 - 2) / 2
    for y, colour, tongues in DEPTHS:
        s.use(burn(colour))
        for i, (x, wide, tall, lean, bend) in enumerate(tongues):
            tongue(s, side * x, y, wide, tall * grow(i), side * lean, side * bend)
    s.use(burn(FLAME))
    for x, z, r in SPARKS:
        s.ball((side * x, 0, z), r, (0.8, 0.5, 1.6), 2)
    return s.mesh()
