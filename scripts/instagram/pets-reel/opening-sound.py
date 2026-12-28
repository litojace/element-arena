#!/usr/bin/env python3
"""The sound with the opening in front (owner, 28 Dec: the Reel needs the
others' opening): the song starts 73 frames earlier, so the approved track
goes on under the film untouched, on the same beats.

    python3 opening-sound.py <approved film.mp4> <song.wav> <song from its opening.wav> <effects.wav> <sfx folder> <out.wav>

The songs: music.spec.ts, MUSIC_SONG=lobby, and the second with
MUSIC_FROM = SONG_AT - OPENS (story.ts). The effects: sounds.py's last file.
Before the film's 0: the song at the approved track's own level there, their
steps and the fountain coming up. The two cross within 60 ms just after 0,
where both play the very same sound, so there is no join to hear.
"""
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np

import sounds as pets

ny, R = pets.ny, pets.RATE
OPENS = 73 / 30
#: Coilemur's pace in the gag and its trot before it (gag1.ts SPEED, TROT).
SPEED, TROT = 586.54, 270


def smooth(t, a, b):
    k = min(1, max(0, (t - a) / (b - a)))
    return k * k * (3 - 2 * k)


def pace(s):
    return (SPEED + (TROT - SPEED) * smooth(s, 0.4, 0.95)) / SPEED


def steps(n):
    """Thumps each 1/3.8 s and patter each .085 s, as in the gag; slower and softer while they trot."""
    out = np.zeros((n, 2))
    for sound, every, first, gain, pan in (
        (pets.thump, 1 / 3.8, 0.04, 0.35, -0.1),
        (lambda: pets.tick(2500, 8000, 0.035, 0.008), 0.085, 0, 0.25, 0.35),
    ):
        run, s, count = 0.0, 0.0, 0
        while s < OPENS - 0.05:
            s += 1 / 480
            run += pace(s) / 480
            if run >= every - first + every * count:
                count += 1
                ny.place(out, sound(), OPENS - s, gain * 0.6 * (0.35 + 0.65 * smooth(-s, -1.6, -0.3)), pan)
    out[pets.secs(OPENS):] = 0
    return out


def main():
    film, song, early, effects, sfx, out = map(Path, sys.argv[1:7])
    ny.SFX = sfx
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "approved.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(film), "-ar", str(R), "-ac", "2", str(wav)], check=True)
        approved = ny.read_wav(wav, 0, 19)
    o, fx = pets.secs(OPENS), ny.read_wav(effects, 0, 18.9)
    n = o + pets.secs(0.2)
    new = ny.read_wav(early, 0, n / R) * 0.85
    new[o:] += fx[: n - o]
    # The fountain's loop ends where the film's begins it.
    loop = ny.load("new-year-fountain-loop")
    new[:o] += (np.tile(loop, o // len(loop) + 2)[-o:] * np.linspace(0, 1, o) ** 2 * 0.07 * np.sqrt(0.5) * 0.6)[:, None]
    new += steps(n)
    # The approved track's level just after its start, and its codec's delay.
    late, i, k = 47, pets.secs(0.12), pets.secs(0.4)
    was = (ny.read_wav(song, 0, 1) * 0.85 + fx[: R])[i - late : i - late + k]
    gain = (approved[i : i + k] * was).sum() / (was * was).sum()
    new = np.vstack([np.zeros((late, 2)), new])[:n] * gain
    f = pets.secs(0.04)
    new[:f] *= (np.sin(np.linspace(0, np.pi / 2, f)) ** 2)[:, None]
    whole = np.vstack([np.zeros((o, 2)), approved])
    a, b = o + pets.secs(0.045), o + pets.secs(0.105)
    w = np.sin(np.linspace(0, np.pi / 2, b - a))[:, None] ** 2
    whole[:a] = new[:a]
    whole[a:b] = new[a:b] * (1 - w) + approved[a - o : b - o] * w
    ny.write_wav(out, whole)


if __name__ == "__main__":
    main()
