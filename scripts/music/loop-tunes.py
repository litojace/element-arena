"""Ships the story chapters' tunes: a chapter's calm and trouble loops, as
score_chapter_N.py renders them, stretched to whole AAC frames so that both
come back to their first bar without a gap and stay in step for good.

    python3 scripts/music/loop-tunes.py <chapter> <folder of the .wav files>

writes apps/client/src/music/tune-<name>-{calm,trouble}.m4a and prints what
music/chapter-tunes.ts needs: the length and each one's gain.
"""

import importlib.util
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent / "story-audio")]
from measure import SONG  # noqa: E402
from mix_kit import LEVEL, average, db, decoded  # noqa: E402

spec = importlib.util.spec_from_file_location("cut", HERE / "loop-generated.py")
cut = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cut)

MUSIC = HERE.parents[1] / "apps/client/src/music"
#: Each chapter's name in its files' (letters only: song-stand-in.ts).
NAMES = {"1": "one"}


#: The longest a tune may be as good as silent (s): a breath, not a hole.
BREATH = 0.3


def longest_hole(x):
    """Seconds the samples stay 45 dB under full scale, at the most."""
    hop = cut.RATE // 100
    level = np.abs(x[: len(x) // hop * hop]).reshape(-1, hop, 2).max((1, 2))
    longest = run = 0
    for quiet in level < 10 ** (-45 / 20):
        run = run + 1 if quiet else 0
        longest = max(longest, run)
    return longest * hop / cut.RATE


def main(chapter, folder):
    lengths = set()
    for mood in ("calm", "trouble"):
        loop = cut.decode(str(Path(folder) / f"chapter-{chapter}-{mood}.wav"))
        loop = cut.stretch(loop, round(len(loop) / cut.FRAME) * cut.FRAME)
        # As loud as the file holds without clipping; the gain sets the rest.
        loop *= 10 ** (-1.5 / 20) / np.abs(loop).max()
        hole = longest_hole(loop)
        assert hole < BREATH, f"{mood}: {hole:.2f} s of nothing"
        out = MUSIC / f"tune-{NAMES[chapter]}-{mood}.m4a"
        cut.ffmpeg_write(loop, out, "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart")
        played = decoded(out)
        gain = 10 ** ((LEVEL[mood] - db(SONG) - average(played)) / 20)
        step = np.abs(loop[0] - loop[-1]).max()
        lengths.add(len(loop))
        print(f"{out.name}: {len(loop) / cut.RATE:.4f} s, gain {gain:.3f}, step at the joint {step:.4f},"
              f" peak {db(np.abs(played).max()):.1f} dB, {out.stat().st_size / 1024:.0f} KB")
    assert len(lengths) == 1, "calm and trouble differ in length"


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    main(*sys.argv[1:])
