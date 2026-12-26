#!/usr/bin/env python3
"""The pets Reel's sounds under its song: what we see happen is heard
(docs/instagram.md). Built like the New Year film's (new-year-reel/sounds.py:
layered noise and body, a short outdoor echo, no plain beeps); the
fountain is the sound session's recorded loop.

    python3 sounds.py <film.mp4> <song.wav> <song from> <sfx folder> <out.mp4> [sounds.wav]
"""
import importlib.util
import subprocess
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("ny", HERE.parent / "new-year-reel/sounds.py")
ny = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ny)
RATE, secs, env, noise, fft_band, lowpass, echo, crackle, place = (
    ny.RATE, ny.secs, ny.env, ny.noise, ny.fft_band, ny.lowpass, ny.echo, ny.crackle, ny.place)

# Gag 1's moments (story.ts G1).
BRAKE, STOP, BONK, BALL, ROLLED, SHAKE, LAUGH, END = 0.42, 0.62, 0.72, 0.8, 1.25, 2.38, 2.75, 3.3


def tick(lo=1500, hi=6000, n=0.05, decay=0.012):
    m = secs(n)
    return fft_band(noise(m), lo, hi) * env(m, 0.001, decay)


def thump(n=0.12):
    m = secs(n)
    t = np.arange(m) / RATE
    return (np.sin(2 * np.pi * (140 * np.exp(-t * 20) + 70) * t) * env(m, 0.002, 0.03) * 0.8
            + lowpass(noise(m), 900) * env(m, 0.001, 0.02) * 0.6)


def main():
    film, song_path, song_from, sfx, out = sys.argv[1], Path(sys.argv[2]), float(sys.argv[3]), Path(sys.argv[4]), Path(sys.argv[5])
    sounds_out = Path(sys.argv[6]) if len(sys.argv) > 6 else out.with_name(out.stem + "-sounds.wav")
    ny.SFX = sfx
    n = secs(END)
    fx = np.zeros((n, 2))
    table = []
    place(fx, ny.loop("new-year-fountain-loop", n), 0, 0.07)
    # Coilemur's soft steps and the Quillpup's quick patter, till the brake.
    t = 0.04
    while t < BRAKE:
        place(fx, thump(), t, 0.35, -0.1)
        t += 1 / 3.8
    t = 0.0
    while t < BONK - 0.02:
        place(fx, tick(2500, 8000, 0.035, 0.008), t, 0.25, 0.35)
        t += 0.085
    table.append(("steps and patter (made here: new)", 0.0, "to the brake"))
    # The skid: a scraping slide on the stones.
    m = secs(STOP - BRAKE + 0.12)
    sk = fft_band(noise(m), 1200, 7000) * np.minimum(1, np.arange(m) / secs(0.03)) * np.exp(-np.arange(m) / secs(0.2))
    place(fx, sk, BRAKE, 0.45, -0.1)
    table.append(("skid (made here: new)", BRAKE, "it brakes hard"))
    # The bonk: a soft round boing off its tail.
    m = secs(0.35)
    tt = np.arange(m) / RATE
    boing = np.sin(2 * np.pi * (330 + 140 * np.exp(-tt * 14) * np.sin(tt * 60)) * tt) * env(m, 0.003, 0.11)
    place(fx, echo(boing + 0.6 * thump(0.35)[:m], 0.4), BONK, 0.6, 0.2)
    table.append(("bonk boing (made here: new)", BONK, "it runs into the tail"))
    # The pop into the ball: quills snapping up all round, a crisp rattle.
    m = secs(0.4)
    place(fx, crackle(m, 260, 1.4, 3000, 11000) * env(m, 0.004, 0.11), BALL, 0.5, 0.3)
    table.append(("quill rattle (made here: new)", BALL, "it pops into its ball"))
    # The roll and the rock: a soft rolling rumble, two little knocks.
    m = secs(ROLLED - BALL)
    place(fx, lowpass(noise(m), 500) * np.sin(np.linspace(0, np.pi, m)) * 0.6, BALL + 0.05, 0.35, 0.35)
    for at in (ROLLED + 0.08, ROLLED + 0.4):
        place(fx, tick(600, 2500, 0.06, 0.02), at, 0.3, 0.35)
    table.append(("roll + rock knocks (made here: new)", BALL + 0.05, ""))
    # The shake-off: a rustling shiver, dying away.
    m = secs(0.85)
    sh = fft_band(noise(m), 1500, 9000) * (0.6 + 0.4 * np.sin(np.arange(m) / RATE * 2 * np.pi * 16)) * env(m, 0.02, 0.3)
    place(fx, sh, SHAKE, 0.32, 0.3)
    table.append(("shake-off rustle (made here: new)", SHAKE, ""))
    # The heart: a soft chime (made here: new).
    m = secs(0.6)
    tt = np.arange(m) / RATE
    chime = sum(np.sin(2 * np.pi * f * tt) / (i + 1) for i, f in enumerate((1318.5, 1975.5, 2637))) * env(m, 0.004, 0.18)
    place(fx, echo(chime, 0.5), LAUGH + 0.05, 0.16, 0.0)
    table.append(("heart chime (made here: new)", LAUGH + 0.05, "a heart rises"))

    song = ny.read_wav(song_path, song_from, END)
    if len(song) < n:
        song = np.vstack([song, np.zeros((n - len(song), 2))])
    mix = song[:n] * 0.85 + fx * 0.6
    mix *= min(1.0, 0.9 / np.abs(mix).max())
    work = out.with_suffix(".mix.wav")
    ny.write_wav(work, mix)
    ny.write_wav(sounds_out, fx * 0.6)
    fade = f"afade=t=in:d=0.04,afade=t=out:st={END - 0.35:.2f}:d=0.33,loudnorm=I=-14:TP=-2:LRA=11,aresample=48000,alimiter=limit=0.75:level=false:attack=1:release=60"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", film, "-i", str(work), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-af", fade, "-c:a", "aac", "-b:a", "192k", "-t", f"{END:.3f}", str(out)], check=True)
    work.unlink()
    for name, at, note in table:
        print(f"  {at:5.2f}  f{round(at * 30):3d}  {name}  {note}")


if __name__ == "__main__":
    main()
