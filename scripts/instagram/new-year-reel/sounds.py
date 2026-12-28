#!/usr/bin/env python3
"""The New Year film's own sounds, under its song (owner, 25 Dec: "reel new
year ko có âm thanh pháo bông nổ ra à"): what we see happen is heard.

    npx tsx scripts/instagram/new-year-reel/cues.ts > cues.json
    python3 scripts/instagram/new-year-reel/sounds.py cues.json song.wav film.mp4 out.mp4 [sounds.wav]

Every sound is built from layered noise and body (no plain beeps), with a
short outdoor echo, placed from the film's own moments (cues.ts):
the sparkler's crackle (close at the start, faint in the wide shots), the
fountain's faint water, the tail's flame catching the fuse, the fuse's hiss,
the rocket's whoosh and rising whistle, the big burst (a deep round boom
with a crackling golden tail, the song ducked 3.5 dB for half a second),
a smaller, softer, further pop for every other burst, each a little
different, Mystowl's party horn and Tidefin's splash. The song leads:
the mix is levelled to -14 LUFS with its true peak under -1 dB.
"""
import json
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

RATE = 48000
rng = np.random.default_rng(2027)


def secs(n: float) -> int:
    return int(round(n * RATE))


def env(n: int, attack: float, decay: float) -> np.ndarray:
    """A soft attack (never a click) and an exponential decay, in seconds."""
    t = np.arange(n) / RATE
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    return a * a * (3 - 2 * a) * np.exp(-np.maximum(0, t - attack) / decay)


def lowpass(x: np.ndarray, hz: float) -> np.ndarray:
    """A gentle one-pole-like low pass, done in the frequency domain."""
    f = np.fft.rfftfreq(len(x), 1 / RATE)
    return np.fft.irfft(np.fft.rfft(x) / np.sqrt(1 + (f / hz) ** 2), len(x))


def fft_band(x: np.ndarray, lo: float, hi: float) -> np.ndarray:
    """Keep lo..hi Hz, with soft edges (FFT, no ringing worth hearing)."""
    f = np.fft.rfftfreq(len(x), 1 / RATE)
    X = np.fft.rfft(x)
    g = np.clip((f - lo * 0.7) / (lo * 0.3 + 1), 0, 1) * np.clip((hi * 1.3 - f) / (hi * 0.3), 0, 1)
    return np.fft.irfft(X * g, len(x))


def noise(n: int) -> np.ndarray:
    return rng.standard_normal(n)


def echo(x: np.ndarray, far: float = 1.0) -> np.ndarray:
    """A short outdoor echo off the houses: a few soft, darker repeats."""
    out = np.copy(x)
    for delay, gain in ((0.085, 0.32), (0.17, 0.2), (0.29, 0.12), (0.43, 0.07)):
        d = secs(delay * far)
        tap = lowpass(x, 2600) * gain
        out[d:] += tap[: len(out) - d]
    return out


def crackle(n: int, rate: float, level: float, lo=2500, hi=11000, decay=None) -> np.ndarray:
    """Tiny sharp clicks at random, each a short burst of bright noise."""
    out = np.zeros(n)
    t = 0.0
    total = n / RATE
    while t < total:
        t += rng.exponential(1 / rate)
        i = secs(t)
        if i >= n:
            break
        m = secs(0.004 + 0.006 * rng.random())
        c = noise(m) * env(m, 0.0004, 0.0018) * (0.4 + rng.random())
        if decay:
            c *= np.exp(-t / decay)
        out[i : i + m] += c[: n - i]
    return fft_band(out, lo, hi) * level


def boom(big: bool, salt: int) -> np.ndarray:
    """A firework: body (a falling low thump), the bang's noise, then crackle."""
    n = secs(3.2 if big else 1.6)
    t = np.arange(n) / RATE
    r = np.random.default_rng(salt)
    if big:
        f0 = 58 * np.exp(-t * 2.2) + 34
        body = np.sin(2 * np.pi * np.cumsum(f0) / RATE) * env(n, 0.006, 0.42)
        bang = lowpass(noise(n), 900) * env(n, 0.003, 0.16) * 2.2
        air = fft_band(noise(n), 300, 5000) * env(n, 0.002, 0.07) * 0.8
        tail = crackle(n, 90, 0.55, decay=1.1)
        tail[: secs(0.25)] *= np.linspace(0, 1, secs(0.25)) ** 2
        x = 1.0 * body + bang + air + tail
    else:
        f0 = (95 + 30 * r.random()) * np.exp(-t * 4) + 60
        body = np.sin(2 * np.pi * np.cumsum(f0) / RATE) * env(n, 0.004, 0.12)
        bang = lowpass(noise(n), 1400 + 600 * r.random()) * env(n, 0.002, 0.07) * 1.2
        tail = crackle(n, 45 + 25 * r.random(), 0.28, decay=0.5)
        tail[: secs(0.12)] *= np.linspace(0, 1, secs(0.12)) ** 2
        x = 0.5 * body + bang + tail
    return echo(x, 1.3 if big else 1.0)


def whistle(n: int) -> np.ndarray:
    """The rocket: a whoosh of air and a whistle rising as it climbs."""
    t = np.arange(n) / RATE
    k = t / t[-1]
    f = 900 + 2100 * k**1.4 + 40 * np.sin(2 * np.pi * 7 * t)
    tone = np.sin(2 * np.pi * np.cumsum(f) / RATE)
    tone += 0.25 * np.sin(2 * np.pi * 2 * np.cumsum(f) / RATE)
    breath = fft_band(noise(n), 1500, 6000) * 0.5
    swell = np.clip(k / 0.15, 0, 1) * (1 - 0.35 * k)
    whoosh = fft_band(noise(n), 200, 2500) * env(n, 0.03, 0.5) * 1.4
    return (0.22 * tone + 0.2 * breath) * swell + whoosh


def hiss(n: int) -> np.ndarray:
    """The fuse: a steady fizz with sputters."""
    x = fft_band(noise(n), 3000, 9000) * (0.6 + 0.4 * np.abs(np.sin(np.arange(n) / RATE * 23)))
    x += crackle(n, 60, 1.2, 2000, 9000)
    fade = np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / secs(0.06))
    return x * fade * 0.35


def horn(n: int) -> np.ndarray:
    """A paper party horn: a buzzy reed note that bends up as it unrolls."""
    t = np.arange(n) / RATE
    f = 430 + 70 * np.clip(t / 0.25, 0, 1) + 6 * np.sin(2 * np.pi * 9 * t)
    ph = 2 * np.pi * np.cumsum(f) / RATE
    saw = sum(np.sin(k * ph) / k for k in range(1, 14))
    buzz = saw * (1 + 0.3 * fft_band(noise(n), 80, 400))
    shape = env(n, 0.04, 2.0) * np.clip((t[-1] - t) / 0.15, 0, 1)
    return fft_band(buzz, 300, 5000) * shape * 0.22


def splash(n: int) -> np.ndarray:
    """A paw slapping water: a wet slap and droplets falling back."""
    slap = fft_band(noise(n), 400, 3500) * env(n, 0.003, 0.08) * 1.3
    drops = np.zeros(n)
    for _ in range(14):
        i = secs(0.05 + 0.5 * rng.random())
        m = secs(0.03)
        f = 900 + 1800 * rng.random()
        tt = np.arange(m) / RATE
        d = np.sin(2 * np.pi * (f + 3000 * tt) * tt) * env(m, 0.001, 0.008)
        drops[i : i + m] += d[: n - i] * 0.35
    return echo(slap + drops, 0.6)


def water(n: int) -> np.ndarray:
    """The fountain: falling water, soft and far."""
    return fft_band(noise(n), 300, 3500) * (0.8 + 0.2 * np.sin(np.arange(n) / RATE * 1.3)) * 0.05


def place(track: np.ndarray, sound: np.ndarray, at: float, gain: float, pan: float = 0.0):
    i = secs(at)
    if i >= track.shape[0]:
        return
    s = sound[: track.shape[0] - i] * gain
    track[i : i + len(s), 0] += s * np.sqrt((1 - pan) / 2)
    track[i : i + len(s), 1] += s * np.sqrt((1 + pan) / 2)


def read_wav(path: Path, start: float, length: float) -> np.ndarray:
    with wave.open(str(path)) as w:
        assert w.getframerate() == RATE, w.getframerate()
        w.setpos(secs(start))
        x = np.frombuffer(w.readframes(secs(length)), np.int16).reshape(-1, w.getnchannels())
    x = x.astype(np.float64) / 32768
    return x if x.shape[1] == 2 else np.repeat(x, 2, 1)


def write_wav(path: Path, x: np.ndarray):
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())


SFX = None  # the sound session's recorded sounds, when given (SFX=<folder>)


def load(name: str, speed: float = 1.0) -> np.ndarray:
    """One of the sound session's WAVs, mono, at 48 kHz; `speed` > 1 plays it
    faster and higher (a semitone is 2 ** (1 / 12))."""
    with wave.open(str(SFX / f"{name}.wav")) as w:
        rate = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels())
    x = x.mean(1) / 32768
    n = int(len(x) * RATE / rate / speed)
    return np.interp(np.arange(n) * rate * speed / RATE, np.arange(len(x)), x)


def loop(name: str, n: int) -> np.ndarray:
    x = load(name)
    return np.tile(x, n // len(x) + 1)[:n]


SONG_LEVEL = 0.42  # song.py writes near full scale; here the big burst is as strong as the chorus
FADE = 0.75  # the last chord rings, then fades under the end card


def loudness(path: Path, filters: str) -> float:
    """The integrated loudness (LUFS) of a file once `filters` are on it."""
    said = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(path), "-af", f"{filters},ebur128=framelog=quiet", "-f", "null", "-"],
                          check=True, capture_output=True, text=True).stderr
    return float(said.rsplit("I:", 1)[1].split("LUFS")[0])


def main():
    global SFX
    import os
    SFX = Path(os.environ["SFX"]) if os.environ.get("SFX") else None
    cues = json.loads(Path(sys.argv[1]).read_text())
    song_path, film, out = Path(sys.argv[2]), Path(sys.argv[3]), Path(sys.argv[4])
    sounds_out = Path(sys.argv[5]) if len(sys.argv) > 5 else out.with_name(out.stem + "-sounds.wav")
    L = cues["LENGTH"]
    n = secs(L)
    fx = np.zeros((n, 2))
    table = []

    if SFX:
        t_all = np.arange(n) / RATE
        place(fx, loop("new-year-fountain-loop", n), 0, 0.05)
        near = np.interp(t_all, [0, cues["PULL"], cues["WIDE"], L], [1, 1, 0.3, 0.3])
        place(fx, loop("new-year-sparkler-loop", n) * near, 0, 0.32, -0.3)
        table.append(("sparkler (recorded loop)", 0.0, "close till %.1f s, faint after" % cues["WIDE"]))
        m = secs(0.5)
        catch = lowpass(noise(m), 700) * env(m, 0.02, 0.12) * 0.9 + crackle(m, 120, 0.8)
        place(fx, catch, cues["TOUCH"], 0.6, 0.2)
        table.append(("flame catches the fuse (made here)", cues["TOUCH"], "the flame rests on the fuse's end"))
        hiss_n = secs(cues["LAUNCH"] - cues["FUSE"] + 0.05)
        h = loop("new-year-fuse-hiss-loop", hiss_n)
        h *= np.minimum(1, np.minimum(np.arange(hiss_n), hiss_n - np.arange(hiss_n)) / secs(0.05))
        place(fx, h, cues["FUSE"], 0.22, 0.1)
        table.append(("fuse hiss (recorded loop)", cues["FUSE"], "to %.2f s" % cues["LAUNCH"]))
        # The rise lasts 2.55 s with its boom due at 2.5 s; the climb here is
        # LAUNCH to BURST, so it plays that much faster.
        climb = cues["BURST"] - cues["LAUNCH"]
        place(fx, load("new-year-rocket-rise", 2.5 / climb), cues["LAUNCH"], 0.6)
        table.append(("rocket rise (recorded, x%.2f)" % (2.5 / climb), cues["LAUNCH"], "to the burst"))
        pops = ["new-year-far-pop-1", "new-year-far-pop-2", "new-year-far-pop-3", "new-year-far-pop-4"]
        shifts = [2, -1, 3, -2, 1, -3, 2, -1, 1]
        k = 0
        for i, b in enumerate(cues["bursts"]):
            if b["big"]:
                place(fx, load("new-year-boom-gold-2"), b["t"], 1.0)
                table.append(("BIG BURST: boom-gold-2", b["t"], "first frame of its light"))
            else:
                lag = 0.1 + 0.08 * ((i * 0.37) % 1)
                pan = ((i * 0.61) % 1 - 0.5) * 0.9
                st = shifts[k % len(shifts)]
                place(fx, load(pops[k % 4], 2 ** (st / 12)), b["t"] + lag, 0.34 + 0.12 * ((i * 0.53) % 1), pan)
                table.append((f"{pops[k % 4]} {st:+d} st", round(b["t"] + lag, 2), "burst at %.2f s, far" % b["t"]))
                k += 1
        place(fx, load("new-year-party-horn-2"), cues["horn"] - 0.03, 0.42, -0.5)
        table.append(("Mystowl's party horn (horn-2)", cues["horn"], "it blows"))
        place(fx, load("new-year-splash-small"), cues["splash"] - 0.01, 0.5, 0.45)
        table.append(("Tidefin's splash (splash-small)", cues["splash"], "paw in the water"))
    else:
        # The fountain's water, all through, faint.
        place(fx, water(n), 0, 1.0)
        # The sparkler: close at the start, faint once the camera is back.
        spark = crackle(n, 70, 1.0, 3000, 12000)
        near = np.interp(np.arange(n) / RATE, [0, cues["PULL"], cues["WIDE"], L], [0.5, 0.5, 0.12, 0.12])
        place(fx, spark * near, 0, 0.6, -0.3)
        table.append(("sparkler crackle", 0.0, "close till %.1f s, faint after" % cues["WIDE"]))
        # The flame catching the fuse: a soft whump with a fizz.
        m = secs(0.5)
        catch = lowpass(noise(m), 700) * env(m, 0.02, 0.12) * 0.9 + crackle(m, 120, 0.8)
        place(fx, catch, cues["TOUCH"], 0.7, 0.2)
        table.append(("flame catches the fuse", cues["TOUCH"], "the flame rests on the fuse's end"))
        # The fuse's hiss, as the spark runs.
        place(fx, hiss(secs(cues["LAUNCH"] - cues["FUSE"] + 0.05)), cues["FUSE"], 1.0, 0.1)
        table.append(("fuse hiss", cues["FUSE"], "to %.2f s" % cues["LAUNCH"]))
        # Lift-off and the climb.
        place(fx, whistle(secs(cues["BURST"] - cues["LAUNCH"])), cues["LAUNCH"], 0.9, 0.0)
        table.append(("rocket whoosh + rising whistle", cues["LAUNCH"], "to the burst"))
        # The bursts: the big one at its first frame, the others a touch late (far).
        for i, b in enumerate(cues["bursts"]):
            if b["big"]:
                place(fx, boom(True, i), b["t"], 1.0)
                table.append(("BIG BURST boom + crackle tail", b["t"], "first frame of its light"))
            else:
                lag = 0.1 + 0.08 * ((i * 0.37) % 1)
                pan = ((i * 0.61) % 1 - 0.5) * 0.8
                place(fx, boom(False, i), b["t"] + lag, 0.38 + 0.12 * ((i * 0.53) % 1), pan)
                table.append(("pop", round(b["t"] + lag, 2), "burst at %.2f s, far" % b["t"]))
        place(fx, horn(secs(1.6)), cues["horn"], 0.55, -0.5)
        table.append(("Mystowl's party horn", cues["horn"], "it blows"))
        place(fx, splash(secs(0.8)), cues["splash"], 0.5, 0.45)
        table.append(("Tidefin's splash", cues["splash"], "paw in the water"))

    song = read_wav(song_path, cues["SONG_FROM"], L)
    if len(song) < n:
        song = np.vstack([song, np.zeros((n - len(song), 2))])
    # The song ducks 3.5 dB for half a second under the big boom.
    t = np.arange(n) / RATE
    B = cues["BURST"]
    duck = 10 ** (-3.5 / 20 * np.interp(t, [B - 0.04, B, B + 0.5, B + 0.75], [0, 1, 1, 0]))
    mix = SONG_LEVEL * song[:n] * duck[:, None] + fx * 0.55
    # Never clipped on the way: scaled under full scale before levelling.
    mix *= min(1.0, 0.9 / np.abs(mix).max())
    work = out.with_suffix(".mix.wav")
    write_wav(work, mix)
    write_wav(sounds_out, fx * 0.55)
    # One steady gain to -14 LUFS, measured first: a levelling filter that rides
    # the gain would lift the quiet first line and press the chorus down.
    ends = f"afade=t=in:d=0.04,afade=t=out:st={L - FADE:.2f}:d={FADE - 0.05:.2f}"
    limit = "aresample=192000,alimiter=limit=0.76:level=false:attack=2:release=80,aresample=48000"
    gain = 0.0
    for _ in range(3):
        gain += -14 - loudness(work, f"{ends},volume={gain:.2f}dB,{limit}")
    fade = f"{ends},volume={gain:.2f}dB,{limit}"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(film), "-i", str(work), "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-af", fade, "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-t", f"{L:.3f}",
                    str(out)], check=True)
    work.unlink()
    print("onset table (s, frame at 30/s):")
    for name, at, note in table:
        print(f"  {at:6.2f}  f{round(at * 30):3d}  {name}  ({note})")


if __name__ == "__main__":
    main()
