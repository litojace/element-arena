"""The drawings of each moving water, and the strips of water on the ground
that go with them: when each is shown, in ms from the water's own moment 0,
and which of them a phone on Low graphics gets.

The great breaker's moment 0 is when its lip comes down.

It rises slowly and breaks fast, so the drawings stand close together where
the water is quick. While it runs in, the game carries each drawing into the
next one's place (`glides`), so few are needed."""
from dataclasses import dataclass


@dataclass(frozen=True)
class Clip:
    """One stretch of it, all behind the figures or all in front of them.

    `at`: its drawings' moments; `low`: those of a phone on Low graphics.
    `until`: it is gone from then on. `glides`: each drawing is carried and
    stretched to where the next lies. `melts_from`: from then on each fades
    into the next. `loops_from`: at `until` it is as it was then, and goes on."""
    at: tuple
    low: tuple
    front: bool = False
    glides: bool = False
    until: int | None = None
    melts_from: int | None = None
    loops_from: int | None = None


_BREAKER_CLIPS = (
    # It rises behind whoever is in its way...
    Clip(at=(-2200, -1850, -1540, -1270, -1020, -800, -600, -420, -260, -195, -130, -65),
         low=(-2200, -1850, -1540, -1020, -600, -260, -130, -65), glides=True, until=0),
    # ...and comes down in front of them, a drawing every 60 ms; then it melts into the sheet of water it fell on.
    Clip(at=(0, 60, 120, 180, 240, 300, 360, 420, 480, 540, 620, 700, 780, 870, 960, 1060, 1180),
         low=(0, 120, 240, 360, 480, 620, 780, 960, 1180), front=True, melts_from=780, until=1500),
)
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
_BREAKER_STRIPS = (
    # The sand under the sheet; it stays where the sheet has been, and dries.
    Strip("wet", (*_RUNS_IN, (1500, FAR, 1), (2300, FAR, 0.45))),
    Strip("sheet", (*_RUNS_IN, (1500, FAR + 90, 0.72), (2000, FAR + 300, 0.12), (2200, FAR + 380, 0))),
    Strip("last_line", ((TURNS - 150, FAR, 0), (TURNS + 250, FAR, 1), (1700, FAR, 0.85), (2300, FAR, 0))),
)


@dataclass(frozen=True)
class Water:
    """A sheet: `window`, what of the picture a drawing may reach (columns,
    rows); `still`, the one drawing it is with Reduce motion; `scale`, px for
    each of the picture's units (900 to a panel's height), for the drawings
    and for the strips, whose foam is thin; `low_scale`, the same on Low;
    `origin`, the unit and row the game puts on its spot, if not where the
    breaker lands."""
    clips: tuple
    still: int
    window: tuple
    strips: tuple = ()
    scale: tuple = (0.55, 0.7)
    low_scale: tuple = (0.40, 0.42)
    origin: tuple | None = None

    def every(self):
        return [t for clip in self.clips for t in clip.at]


SWELL_FOOT = (2210, 668)  # under the middle of the swell, where it is lowest

WATERS = {
    "shallows-breaker": Water(_BREAKER_CLIPS, still=-195, window=(620, 3250, 30, 780), strips=_BREAKER_STRIPS),
    # It rises where it stands, then stands there, its water climbing (swell.py).
    "shallows-swell": Water(
        (Clip(at=(-1500, -1280, -1070, -870, -690, -520, -370, -230, -110, *range(0, 800, 100)),
              low=(-1500, -1070, -690, -370, -110, 0, 200, 400, 600), glides=True, until=800, loops_from=0),),
        still=0, window=(1150, 2950, 30, 720), origin=SWELL_FOOT),
    # It shoots up and falls back (fountain.py); its moment 0 is when it leaves the ground.
    "shallows-fountain": Water(
        (Clip(at=(40, 90, 140, 200, 260, 330, 400, 480, 560, 640, 720, 800, 880, 960, 1040, 1130, 1220),
              low=(40, 140, 260, 400, 560, 720, 880, 1040, 1220), melts_from=1040, until=1320),),
        still=560, window=(900, 2200, 0, 780), scale=(0.5, 0.7)),
    # One long wave, from side to side of the picture (tide.py).
    "shallows-tide": Water(
        (Clip(at=tuple(range(0, 800, 100)), low=(0, 200, 400, 600), until=800, loops_from=0),),
        still=0, window=(60, 3540, 440, 800), scale=(0.5, 0.7), origin=(1800, 900)),
}
