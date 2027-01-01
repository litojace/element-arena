"""The breaker's drawings: when each is shown, in ms from the moment the lip
comes down, and which of them a phone on Low graphics gets.

It rises slowly and breaks fast, so the drawings stand close together where
the water is quick. Between two of them the game moves the whole drawing
along the wave's way (`glide`), so few are needed while it runs in."""
from dataclasses import dataclass


@dataclass(frozen=True)
class Clip:
    """`at`: its drawings' moments. `glides`: each is carried along till the
    next. `melts_from`: from here on each fades into the next."""
    at: tuple
    glides: bool = False
    melts_from: float = float("inf")


CLIPS = {
    "wave": Clip((-2200, -2020, -1850, -1690, -1540, -1400, -1270, -1140, -1020, -910, -800, -700, -600, -510, -420, -340, -260, -180, -90), glides=True),
    "splash": Clip((0, 60, 120, 180, 250, 320, 390, 460, 540, 620, 700, 780, 870, 960, 1060, 1180, 1340, 1540, 1800, 2200), melts_from=960),
}
# Every other one, and always the moment it stands over you and the moment it lands.
LOW = {name: tuple(t for i, t in enumerate(clip.at) if i % 2 == (1 if name == "wave" else 0) or t == clip.at[-1]) for name, clip in CLIPS.items()}
# With Reduce motion the water is this one drawing: about to come down.
STILL = -180


def every():
    return [(name, t) for name, clip in CLIPS.items() for t in clip.at]
