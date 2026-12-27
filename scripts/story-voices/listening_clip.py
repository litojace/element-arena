"""A clip to listen to: takes one after another, all as loud as each other, a
card (card-page.mjs) up while each is said, nothing behind them."""

import subprocess
import tempfile
from pathlib import Path
from typing import NamedTuple

import numpy as np

from sound import RATE, faded, loudness

FPS = 30
#: No peak over this. The take with the sharpest peaks sets how loud all are.
CEILING = 0.85


class Said(NamedTuple):
    card: Path
    sound: np.ndarray
    #: Seconds of quiet before it, with its card already up.
    rest: float


def shared_level(sounds: list[np.ndarray]) -> float:
    """The loudest level every take can have with no peak over the ceiling."""
    return min(loudness(s) + 20 * np.log10(CEILING / np.abs(s).max()) for s in sounds)


def at_level(sound: np.ndarray, level: float) -> np.ndarray:
    return faded(sound * 10 ** ((level - loudness(sound)) / 20))


def film(said: list[Said], out: Path) -> None:
    """Writes the clip, with a second of quiet at its end."""
    level = shared_level([s.sound for s in said])
    pieces, shown = [], []
    for card, sound, rest in said:
        frames = round((rest + len(sound) / RATE) * FPS)
        piece = np.zeros(frames * RATE // FPS)
        piece[-len(sound) :] = at_level(sound, level)[-len(piece) :]
        pieces.append(piece)
        shown.append((card, frames / FPS))
    pieces.append(np.zeros(RATE))
    shown[-1] = (shown[-1][0], shown[-1][1] + 1)
    with tempfile.NamedTemporaryFile("w", suffix=".txt") as order:
        for card, seconds in [*shown, shown[-1]]:
            order.write(f"file '{card.resolve()}'\nduration {seconds:.5f}\n")
        order.flush()
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", order.name]
            + ["-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-"]
            + ["-r", str(FPS), "-c:v", "libx264", "-preset", "slow", "-crf", "20"]
            + ["-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-ac", "2"]
            + ["-shortest", "-movflags", "+faststart", out],
            input=np.concatenate(pieces).astype(np.float32).tobytes(),
            check=True,
        )
