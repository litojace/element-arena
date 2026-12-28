#!/usr/bin/env python3
"""The sound with the opening in front (owner, 28 Dec: "Thêm intro Năm mới"):
the approved track plays untouched from the film's own first moment on; what
is before it is only added.

    python3 opening-sound.py <approved film.mp4> <song.wav> <effects.wav> <before.wav> <sfx folder> <out.wav>

song.wav and before.wav: song.py orchestra and before. The effects: sounds.py's
last file. Before the film's 0 the tune's last words play (their last notes
ring on over the film's first second), and the sparkler and the fountain are
heard at the film's own level, on the end of the very loops it starts with.
"""
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np

import sounds as ny

R = ny.RATE
OPENS = 73 / 30


def main():
    film, song, effects, before, sfx, out = map(Path, sys.argv[1:7])
    ny.SFX = sfx
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "approved.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(film), "-ar", str(R), "-ac", "2", str(wav)], check=True)
        approved = ny.read_wav(wav, 0, 12.3)
    # How much the last levelling raised everything, from the first line, where
    # nothing is limited; and how late the codec is.
    mix = ny.read_wav(song, 0, 4) * ny.SONG_LEVEL + ny.read_wav(effects, 0, 4)
    a, n = ny.secs(1), ny.secs(2)
    fit = lambda k: float((approved[a : a + n] * mix[a - k : a - k + n]).sum())
    late = max(range(-600, 601), key=fit)
    was = mix[a - late : a - late + n]
    gain = fit(late) / (was * was).sum()
    match = np.corrcoef(approved[a : a + n, 0], was[:, 0])[0, 1]
    print(f"gain {gain:.3f}, {late} samples late, match {match:.4f}")
    if match < 0.98:
        raise SystemExit("opening-sound: these are not the approved film's song and effects")
    o = ny.secs(OPENS)
    whole = np.vstack([np.zeros((o, 2)), approved])
    tune = ny.read_wav(before, 0, OPENS + 2.4) * ny.SONG_LEVEL * gain
    whole[: len(tune)] += tune
    # The film's sound fades in over 0.04 s: the loops fade out under it.
    f, live = ny.secs(0.04), np.zeros((o + ny.secs(0.04), 2))
    for name, level, pan in (("new-year-sparkler-loop", 0.32, -0.3), ("new-year-fountain-loop", 0.05, 0)):
        x = ny.load(name)
        ny.place(live, np.concatenate([np.tile(x, o // len(x) + 2)[-o:], x[:f]]), 0, level * 0.55 * gain, pan)
    live[-f:] *= np.linspace(1, 0, f)[:, None]
    up = ny.secs(0.25)
    live[:up] *= np.linspace(0, 1, up)[:, None] ** 2
    whole[: len(live)] += live
    print("peak", round(float(np.abs(whole).max()), 3))
    ny.write_wav(out, whole)


if __name__ == "__main__":
    main()
