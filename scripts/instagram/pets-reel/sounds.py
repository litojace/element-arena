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

import re

# The gags' moments, read from story.ts so the sounds follow the picture.
_STORY = (HERE / "story.ts").read_text()
G = {
    name: {k: float(v) for k, v in re.findall(r"(\w+): ([\d.]+)", body)}
    for name, body in re.findall(r"export const (G\d) = \{([^}]*)\}", _STORY)
}
END_CARD = float(re.search(r"export const END_CARD = ([\d.]+)", _STORY).group(1))
ORDER = re.findall(r'"(G\d)"', re.search(r"export const ORDER = \[([^\]]*)\]", _STORY).group(1))
START = {}
_t = 0.0
for _k in ORDER:
    START[_k] = _t
    _t += G[_k]["end"]
LENGTH = _t + END_CARD
g1 = G["G1"]
BRAKE, STOP, BONK, BALL, ROLLED, SHAKE, LAUGH, END = (
    g1["brake"], g1["stop"], g1["bonk"], g1["ball"], g1["rolled"], g1["shake"], g1["laugh"], g1["end"])


def tick(lo=1500, hi=6000, n=0.05, decay=0.012):
    m = secs(n)
    return fft_band(noise(m), lo, hi) * env(m, 0.001, decay)


def thump(n=0.12):
    m = secs(n)
    t = np.arange(m) / RATE
    return (np.sin(2 * np.pi * (140 * np.exp(-t * 20) + 70) * t) * env(m, 0.002, 0.03) * 0.8
            + lowpass(noise(m), 900) * env(m, 0.001, 0.02) * 0.6)


def boing(f0=330, n=0.35, wob=140):
    m = secs(n)
    tt = np.arange(m) / RATE
    return np.sin(2 * np.pi * (f0 + wob * np.exp(-tt * 14) * np.sin(tt * 60)) * tt) * env(m, 0.003, n / 3)


def chime(notes=(1318.5, 1975.5, 2637), n=0.6, decay=0.18):
    m = secs(n)
    tt = np.arange(m) / RATE
    return sum(np.sin(2 * np.pi * f * tt) / (i + 1) for i, f in enumerate(notes)) * env(m, 0.004, decay)


def whoosh(n=0.4, lo=400, hi=3000, up=True):
    m = secs(n)
    shape = np.sin(np.linspace(0, np.pi, m)) ** 2
    return fft_band(noise(m), lo, hi) * shape * (np.linspace(0.6, 1, m) if up else np.linspace(1, 0.6, m))


def boop(f0=500, f1=1100, n=0.14):
    """A little pop as something pokes out: a quick upward glide."""
    m = secs(n)
    tt = np.arange(m) / RATE
    f = f0 + (f1 - f0) * (tt / tt[-1]) ** 0.6
    return np.sin(2 * np.pi * np.cumsum(f) / RATE) * env(m, 0.004, n / 2.5)


def quack(n=0.13, f0=380):
    """A duck's quack: a nasal buzz falling a little, through a duck's formants."""
    m = secs(n)
    tt = np.arange(m) / RATE
    f = f0 * (1.15 - 0.3 * tt / tt[-1])
    ph = np.cumsum(f) / RATE
    saw = 2 * (ph % 1) - 1
    return (fft_band(saw, 900, 1700) * 1.4 + fft_band(saw, 2200, 3200) * 0.6) * env(m, 0.008, n / 2.2)


def sniff():
    m = secs(0.09)
    return fft_band(noise(m), 1800, 5500) * np.sin(np.linspace(0, np.pi, m)) ** 2


def shutter():
    """A camera's shutter: two quick clicks and a soft spring between."""
    out = np.zeros(secs(0.12))
    for at, k in ((0, 1.0), (0.045, 0.7)):
        c = tick(1500, 9000, 0.03, 0.006) * k
        i = secs(at)
        out[i:i + len(c)] += c[: len(out) - i]
    return out


def giggle(n=4, gap=0.08, f=1500):
    """The Sproutling's giggle: little rising chirps."""
    out = np.zeros(secs(n * gap + 0.1))
    for i in range(n):
        c = boop(f + 120 * i, f + 400 + 120 * i, 0.06) * (1 - 0.12 * i)
        j = secs(i * gap)
        out[j:j + len(c)] += c
    return out


def rattle():
    m = secs(0.4)
    return crackle(m, 260, 1.4, 3000, 11000) * env(m, 0.004, 0.11)


def rustle(n=0.85):
    m = secs(n)
    return fft_band(noise(m), 1500, 9000) * (0.6 + 0.4 * np.sin(np.arange(m) / RATE * 2 * np.pi * 16)) * env(m, 0.02, 0.3)


def gag2(fx, table, s, g):
    """The stage: the pose, the copy, her spin, its too-fast spin, dizzy, the topple, the laugh, the finish."""
    place(fx, whoosh(0.22, 1500, 6000), s + g["pose"] - 0.05, 0.2, -0.25)
    place(fx, chime((1568,), 0.25, 0.08), s + g["pose"] + 0.08, 0.12, -0.25)
    place(fx, chime((1760,), 0.25, 0.08), s + g["copy"] + 0.08, 0.12, 0.3)
    table.append(("pose ping, copied a note higher (made here: new)", s + g["pose"], f"copy at {s + g['copy']:.2f}"))
    place(fx, whoosh(0.5, 800, 5000), s + g["spin"], 0.25, -0.25)
    table.append(("her spin swish (made here: new)", s + g["spin"], ""))
    m = secs(g["dizzy"] - g["petSpin"])
    tt = np.arange(m) / RATE
    whirl = fft_band(noise(m), 1200, 6000) * (0.5 + 0.5 * np.sin(2 * np.pi * (6 + 10 * tt) * tt)) * np.minimum(1, tt / 0.1)
    place(fx, whirl, s + g["petSpin"], 0.25, 0.3)
    table.append(("pet's whirring spin, speeding up (made here: new)", s + g["petSpin"], ""))
    m = secs(0.5)
    tt = np.arange(m) / RATE
    wobble = np.sin(2 * np.pi * (700 + 120 * np.sin(2 * np.pi * 5 * tt)) * tt) * env(m, 0.02, 0.2)
    place(fx, wobble, s + g["dizzy"], 0.18, 0.3)
    table.append(("dizzy wobble tone (made here: new)", s + g["dizzy"], ""))
    place(fx, thump(0.14), s + g["topple"] + 0.16, 0.5, 0.3)
    place(fx, tick(600, 2500, 0.06, 0.02), s + g["topple"] + 0.38, 0.3, 0.3)
    table.append(("topple: bump on the boards + little bounce (made here: new)", s + g["topple"] + 0.16, ""))
    place(fx, boop(500, 1000, 0.14), s + g["up"], 0.3, 0.3)
    place(fx, echo(chime((1046.5, 1318.5, 1568, 2093), 0.9, 0.3), 0.4), s + g["finish"], 0.2, 0)
    place(fx, thump(), s + g["finish"] + 0.41, 0.3, -0.2)
    table.append(("bob up boop, ta-da chime + landing (made here: new)", s + g["finish"], ""))


def gag3(fx, table, s, g):
    """The pond: plod, sniffs, quack, flinch, Terradon's jump, the peek, the second quack and tuck."""
    m = secs(g["end"])
    lap = lowpass(noise(m), 700) * (0.55 + 0.45 * np.sin(np.arange(m) / RATE * 2 * np.pi * 0.7))
    place(fx, lap, s, 0.12, 0.2)
    table.append(("pond water lapping (made here: new)", s, "under the whole gag"))
    t = 0.05
    while t < g["sniff"]:
        place(fx, tick(500, 2000, 0.05, 0.015), s + t, 0.25, 0.1)
        t += 0.2
    for i in range(3):
        place(fx, sniff(), s + g["sniff"] + 0.05 + 0.13 * i, 0.3, 0.1)
    table.append(("plod + three sniffs (made here: new)", s + g["sniff"], ""))
    for at in (g["quack"], g["quack2"]):
        place(fx, echo(quack(), 0.3), s + at, 0.55, 0.35)
    table.append(("duck quack (made here: new)", s + g["quack"], f"again at {s + g['quack2']:.2f}"))
    place(fx, tick(400, 1800, 0.09, 0.03), s + g["tuck"], 0.6, 0.1)
    place(fx, thump(0.1), s + g["tuck"] + 0.26, 0.35, 0.1)
    table.append(("shell flinch: hollow knock + hop landing (made here: new)", s + g["tuck"], ""))
    place(fx, boop(800, 1400, 0.12), s + g["tuck"] + 0.03, 0.2, -0.3)
    place(fx, thump(), s + g["tuck"] + 0.37, 0.35, -0.3)
    table.append(("Terradon's jump: boop + landing (made here: new)", s + g["tuck"] + 0.03, ""))
    place(fx, ny.load("new-year-splash-small"), s + g["tuck"] + 0.2, 0.22, 0.4)
    table.append(("small splash as the duck turns away (recorded, sound session)", s + g["tuck"] + 0.2, ""))
    place(fx, boop(450, 950, 0.15), s + g["peek"] - 0.05, 0.35, 0.1)
    table.append(("peek-out boop (made here: new)", s + g["peek"] - 0.05, ""))
    place(fx, tick(400, 1800, 0.09, 0.03), s + g["tuck2"], 0.5, 0.1)
    table.append(("second tuck knock (made here: new)", s + g["tuck2"], ""))
    place(fx, echo(chime(), 0.5), s + g["laugh"] + 0.05, 0.14, 0)
    table.append(("laugh chime (gag 1's heart chime)", s + g["laugh"] + 0.05, ""))


def gag4(fx, table, s, g):
    """The Photo Spot: the pop-up at the flash, the turn, the giggle, the second picture."""
    for at in (g["flash"], g["flash2"]):
        place(fx, shutter(), s + at - 0.02, 0.55, -0.35)
        place(fx, whoosh(0.3, 3000, 9000, up=False), s + at, 0.08, -0.35)
    table.append(("camera shutter + flash (made here: new)", s + g["flash"], f"and again at {s + g['flash2']:.2f}"))
    place(fx, boop(600, 1500, 0.16), s + g["flash"] - 0.1, 0.35, -0.2)
    table.append(("pop-up boop (made here: new)", s + g["flash"] - 0.1, ""))
    place(fx, boop(900, 500, 0.12) * 0.7 + np.pad(thump(0.1), (0, max(0, secs(0.12) - secs(0.1))))[: secs(0.12)], s + g["flash"] + 0.35, 0.35, -0.1)
    table.append(("it lands on her head: soft plop (made here: new)", s + g["flash"] + 0.35, ""))
    place(fx, thump(), s + g["turns"] + 0.3, 0.3, 0)
    table.append(("surprise hop landing (made here: new)", s + g["turns"] + 0.3, ""))
    place(fx, giggle(), s + g["giggle"], 0.22, -0.2)
    table.append(("Sproutling giggle chirps (made here: new)", s + g["giggle"], ""))


def gag5(fx, table, s, g):
    """The bounce pad: the throw, the search, the landing, the curl, the shake, the pup's bounce."""
    place(fx, echo(boing(220, 0.5, 180), 0.35), s + g["launch"], 0.55, -0.1)
    place(fx, whoosh(0.6, 500, 4000), s + g["launch"] + 0.05, 0.3, -0.1)
    table.append(("pad spring boing + whoosh up (made here: new)", s + g["launch"], ""))
    for i in range(3):
        place(fx, sniff(), s + g["sniff"] + 0.1 + 0.15 * i, 0.25, 0.4)
    place(fx, whoosh(0.4, 500, 3000, up=False), s + g["land"] - 0.35, 0.2, -0.2)
    place(fx, thump(0.16), s + g["land"], 0.6, -0.2)
    table.append(("whoosh down + landing thump (made here: new)", s + g["land"], ""))
    place(fx, rattle(), s + g["land"] + 0.05, 0.45, 0.4)
    table.append(("quill rattle (gag 1's)", s + g["land"] + 0.05, "it curls up"))
    place(fx, rustle(0.6), s + g["shake"], 0.3, 0.3)
    t = g["trot"]
    while t < g["bounce"]:
        place(fx, tick(2500, 8000, 0.035, 0.008), s + t, 0.25, 0.2)
        t += 0.085
    place(fx, echo(boing(420, 0.35, 160), 0.3), s + g["bounce"] + 0.05, 0.45, 0.1)
    place(fx, tick(600, 2500, 0.06, 0.02), s + g["bounce"] + 0.9, 0.3, 0.1)
    table.append(("pup's little boing + landing (made here: new)", s + g["bounce"] + 0.05, ""))


def main():
    film, song_path, song_from, sfx, out = sys.argv[1], Path(sys.argv[2]), float(sys.argv[3]), Path(sys.argv[4]), Path(sys.argv[5])
    sounds_out = Path(sys.argv[6]) if len(sys.argv) > 6 else out.with_name(out.stem + "-sounds.wav")
    ny.SFX = sfx
    n = secs(LENGTH)
    fx = np.zeros((n, 2))
    table = []
    place(fx, ny.loop("new-year-fountain-loop", secs(END)), 0, 0.07)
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
    heart = sum(np.sin(2 * np.pi * f * tt) / (i + 1) for i, f in enumerate((1318.5, 1975.5, 2637))) * env(m, 0.004, 0.18)
    place(fx, echo(heart, 0.5), LAUGH + 0.05, 0.16, 0.0)
    table.append(("heart chime (made here: new)", LAUGH + 0.05, "a heart rises"))
    gag2(fx, table, START["G2"], G["G2"])
    gag3(fx, table, START["G3"], G["G3"])
    gag4(fx, table, START["G4"], G["G4"])
    gag5(fx, table, START["G5"], G["G5"])
    place(fx, echo(chime((1046.5, 1568, 2093), 0.9, 0.3), 0.5), LENGTH - END_CARD + 0.45, 0.16, 0)
    table.append(("end card chime as PLAY FREE comes in (made here: new)", LENGTH - END_CARD + 0.45, ""))

    song = ny.read_wav(song_path, song_from, LENGTH)
    if len(song) < n:
        song = np.vstack([song, np.zeros((n - len(song), 2))])
    mix = song[:n] * 0.85 + fx * 0.6
    mix *= min(1.0, 0.9 / np.abs(mix).max())
    work = out.with_suffix(".mix.wav")
    ny.write_wav(work, mix)
    ny.write_wav(sounds_out, fx * 0.6)
    fade = f"afade=t=in:d=0.04,afade=t=out:st={LENGTH - 1.1:.2f}:d=1.05,loudnorm=I=-14:TP=-2:LRA=11,aresample=48000,alimiter=limit=0.75:level=false:attack=1:release=60"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", film, "-i", str(work), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-af", fade, "-c:a", "aac", "-b:a", "192k", "-t", f"{LENGTH:.3f}", str(out)], check=True)
    work.unlink()
    for name, at, note in table:
        print(f"  {at:5.2f}  f{round(at * 30):3d}  {name}  {note}")


if __name__ == "__main__":
    main()
