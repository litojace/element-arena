"""The breaker's drawings, and the strips of water on the ground that go with
them: when each is shown, in ms from the moment the lip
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
    Clip(at=(-2200, -1850, -1540, -1270, -1020, -800, -600, -420, -260, -195, -130, -65),
         low=(-2200, -1850, -1540, -1020, -600, -260, -130, -65), glides=True, until=0),
    # ...and comes down in front of them, a drawing every 60 ms; then it melts into the sheet of water it fell on.
    Clip(at=(0, 60, 120, 180, 240, 300, 360, 420, 480, 540, 620, 700, 780, 870, 960, 1060, 1180),
         low=(0, 120, 240, 360, 480, 620, 780, 960, 1180), front=True, melts_from=780, until=1500),
)
# With Reduce motion the water is this one drawing: about to come down.
STILL = -195



@dataclass(frozen=True)
class Strip:
    """One picture of ground.py and its way: (ms, where its tip is, how much
    of it shows). Tips are in the picture's units from where the lip comes
    down; between two moments it speeds up and slows down by itself."""
    name: str
    way: tuple


TURNS = 950  # the sheet has run as far up the sand as it gets, and drains
FAR = -700
_RUNS_IN = ((-2900, 1500, 1), (-2200, 640, 1), (-1500, 400, 1), (-900, 190, 1), (-380, 0, 1),
            (0, -170, 1), (350, -430, 1), (TURNS, FAR, 1))
STRIPS = (
    # The sand under the sheet; it stays where the sheet has been, and dries.
    Strip("wet", (*_RUNS_IN, (1500, FAR, 1), (2300, FAR, 0.45))),
    Strip("sheet", (*_RUNS_IN, (1500, FAR + 90, 0.72), (2000, FAR + 300, 0.12), (2200, FAR + 380, 0))),
    Strip("last_line", ((TURNS - 150, FAR, 0), (TURNS + 250, FAR, 1), (1700, FAR, 0.85), (2300, FAR, 0))),
)


def every():
    return [t for clip in CLIPS for t in clip.at]
