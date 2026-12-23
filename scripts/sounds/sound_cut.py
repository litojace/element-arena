"""Cutting a recording into a game sound: what every cutting script shares.

Each saved sound is mono 44.1 kHz, peak -1 dBFS, a 5 ms ramp at each end so
it never clicks, then AAC .m4a at 96 kbps (ffmpeg). Its level in the game is
its gain in apps/client/src/sounds/files/, fitted by measure-levels.spec.ts.
Needs numpy, librosa and soundfile."""
import os
import subprocess

import librosa
import numpy as np
import soundfile as sf

SR = 44100
PEAK = 10 ** (-1 / 20)
RAMP = 0.005


class Cutter:
    """Reads recordings from one folder and saves cut sounds into another."""

    def __init__(self, downloads, out):
        self.downloads, self.out = downloads, out
        os.makedirs(out, exist_ok=True)

    def load(self, path, start=0.0, end=None):
        """A recording's samples, from `start` to `end` seconds."""
        y, _ = librosa.load(
            f"{self.downloads}/{path}",
            sr=SR,
            mono=True,
            offset=start,
            duration=None if end is None else end - start,
        )
        if not len(y):
            raise ValueError(f"{path}: nothing between {start} and {end} s")
        return y

    def save(self, name, y, bitrate="96k"):
        y = y - np.mean(y)
        y = y / (np.max(np.abs(y)) + 1e-9) * PEAK
        r = int(RAMP * SR)
        y[:r] *= np.linspace(0, 1, r)
        y[-r:] *= np.linspace(1, 0, r)
        wav, m4a = f"{self.out}/{name}.wav", f"{self.out}/{name}.m4a"
        sf.write(wav, y.astype(np.float32), SR)
        subprocess.run(
            ["ffmpeg", "-loglevel", "error", "-y", "-i", wav, "-c:a", "aac",
             "-b:a", bitrate, "-movflags", "+faststart", m4a],
            check=True,
        )
        os.remove(wav)
        print(f"{name}: {len(y) / SR:.2f} s, {os.path.getsize(m4a)} bytes")


def fade(y, rise, fall):
    """Fade in over `rise` seconds and out over `fall`."""
    y = y.copy()
    i, o = int(rise * SR), int(fall * SR)
    if i:
        y[:i] *= np.sin(np.linspace(0, np.pi / 2, i)) ** 2
    if o:
        y[len(y) - o:] *= np.cos(np.linspace(0, np.pi / 2, o)) ** 2
    return y


def shift(y, semitones):
    """Another pitch, the same length."""
    return librosa.effects.pitch_shift(y, sr=SR, n_steps=semitones)


def speed(y, factor):
    """Pitch and speed together, as a tape run faster (a bell stays a bell)."""
    return librosa.resample(y, orig_sr=SR * factor, target_sr=SR)


def straighten(y, hz):
    """A hummed note held at exactly `hz`: each moment run at its own speed."""
    hop = 512
    pitch, voiced, _ = librosa.pyin(y, fmin=90, fmax=500, sr=SR, hop_length=hop)
    known = np.flatnonzero(voiced)
    frames = np.arange(len(y)) / hop
    own = np.interp(frames, known, pitch[known])
    turns = np.cumsum(own) / hz
    return np.interp(np.arange(int(turns[-1])), turns, y)


def tuned(y, hz):
    """A steady note moved the last few cents to `hz`, by its spectrum's peak."""
    n = 1 << 21
    spectrum = np.abs(np.fft.rfft(y * np.hanning(len(y)), n))
    f = np.fft.rfftfreq(n, 1 / SR)
    near = np.flatnonzero(np.abs(np.log2(np.maximum(f, 1) / hz)) < 1 / 24)
    return speed(y, hz / f[near[spectrum[near].argmax()]])


def mix(*parts):
    """Sounds laid together: each (samples, starts at seconds, level)."""
    out = np.zeros(max(int(at * SR) + len(y) for y, at, _ in parts))
    for y, at, level in parts:
        i = int(at * SR)
        out[i:i + len(y)] += y * level
    return out


def highpass(y, hz):
    """Without the rumble below `hz` (a room's hum under a drip)."""
    spectrum = np.fft.rfft(y)
    f = np.fft.rfftfreq(len(y), 1 / SR)
    return np.fft.irfft(spectrum * np.clip((f - hz / 2) / (hz / 2), 0, 1), len(y))


def lowpass(y, hz):
    """Without what is above `hz` (a sound through a wall, or a pillow)."""
    spectrum = np.fft.rfft(y)
    f = np.fft.rfftfreq(len(y), 1 / SR)
    return np.fft.irfft(spectrum * np.clip((hz * 1.5 - f) / (hz / 2), 0, 1), len(y))
