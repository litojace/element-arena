"""The breaker's drawings: when each is shown, in ms from the moment the lip
comes down, and which of them a phone on Low graphics gets.

It rises slowly and breaks fast, so the drawings stand close together where
the water is quick. While it runs in, the game carries each drawing into the
next one's place (`glides`), so few are needed."""
from dataclasses import dataclass


@dataclass(frozen=True)
class Clip:
    """One stretch of it, all behind the figures or all in front of them.

    `at`: its drawings' moments; `low`: those of a phone on Low graphics.
    `until`: it is gone from then on. `glides`: each drawing is carried and
    stretched to where the next lies. `melts_from`: from then on each fades into the next."""
    at: tuple
    low: tuple
    front: bool = False
    glides: bool = False
    until: int | None = None
    melts_from: int | None = None


CLIPS = (
    # It rises behind whoever is in its way...
    Clip(at=(-2200, -2020, -1850, -1690, -1540, -1400, -1270, -1140, -1020, -910, -800, -700, -600, -510, -420, -340, -260, -180, -90),
         low=(-2200, -1850, -1540, -1270, -1020, -800, -600, -420, -260, -180, -90), glides=True, until=0),
    # ...and comes down in front of them.
    Clip(at=(0, 60, 120, 180, 250, 320, 390, 460, 540, 620, 700, 780, 870, 960, 1060, 1180, 1340, 1540, 1800, 2200),
         low=(0, 120, 250, 390, 540, 700, 870, 1060, 1340, 1800), front=True, melts_from=960),
)
# With Reduce motion the water is this one drawing: about to come down.
STILL = -180


def every():
    return [t for clip in CLIPS for t in clip.at]
