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
# ffmpeg's usual AAC coder spoils some struck and held notes (their error only
# 8 to 30 dB under them, and crests over full scale); this one, in as many
# bytes, keeps it 46 dB under or more.
CODER = "fast"
RAMP = 0.005
# A bed under a story's page (sounds/files/story-beds.ts): mono, less of it.
BED_SR = 32000
# How much of the loop the file holds again at either end (s), and the level
# its sound has on average through a phone's range.
LOOP_PAD = 0.25
BED_RMS = 10 ** (-24 / 20)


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
            ["ffmpeg", "-loglevel", "error", "-y", "-i", wav, "-c:a", "aac", "-aac_coder", CODER,
             "-b:a", bitrate, "-movflags", "+faststart", m4a],
            check=True,
        )
        os.remove(wav)
        print(f"{name}: {len(y) / SR:.2f} s, {os.path.getsize(m4a)} bytes")

    def save_loop(self, name, y, meet=3.0, level=1.0):
        """A bed that loops: its last `meet` seconds fade into its first, so
        the end runs on into the start. The file holds LOOP_PAD of the loop
        again before it and after it: played from LOOP_PAD to LOOP_PAD + its
        length, it meets itself wherever a decoder puts the first sample.
        `level`: of the average level every bed is brought to.
        Prints where it meets itself best (meeting_point)."""
        y = librosa.resample(y, orig_sr=SR, target_sr=BED_SR)
        m = int(meet * BED_SR)
        turn = np.linspace(0, np.pi / 2, m)
        loop = y[:-m].copy()
        loop[:m] = loop[:m] * np.sin(turn) + y[-m:] * np.cos(turn)
        loop *= level * BED_RMS / np.sqrt(np.mean(loop**2))
        # (A wave's crest stays under full scale, rounded, never clipped.)
        loop = np.tanh(loop / 0.8) * 0.8
        pad = int(LOOP_PAD * BED_SR)
        whole = np.concatenate([loop[-pad:], loop, loop[:pad]])
        wav, m4a = f"{self.out}/{name}.wav", f"{self.out}/{name}.m4a"
        sf.write(wav, whole.astype(np.float32), BED_SR)
        subprocess.run(
            ["ffmpeg", "-loglevel", "error", "-y", "-i", wav, "-c:a", "aac",
             "-b:a", "48k", "-movflags", "+faststart", m4a],
            check=True,
        )
        os.remove(wav)
        print(f"{name}: loops {len(loop) / BED_SR:.0f} s from {meeting_point(m4a, len(loop)):.4f} s, "
              f"peak {20 * np.log10(np.max(np.abs(loop))):.1f} dBFS, {os.path.getsize(m4a)} bytes")


def decoded(m4a, sr=SR):
    """The samples of a sound the game ships, as its players decode it."""
    raw = subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-i", m4a, "-f", "f32le", "-ac", "1",
         "-ar", str(sr), "-"],
        check=True, capture_output=True,
    ).stdout
    return np.frombuffer(raw, np.float32).astype(float)


def meeting_point(m4a, length):
    """Where in the pads (s) a loop's end runs on into its start best. The
    encoder writes the same sound a little differently at the two ends, and
    a jump from one to the other, or in its slope, is a tiny click."""
    y = decoded(m4a, BED_SR)
    pads = 2 * int(LOOP_PAD * BED_SR)
    jump = y[length:length + pads] - y[:pads]
    # (Not by the file's very ends, which a decoder may trim.)
    inner = slice(pads // 8, -pads // 8)
    worst = np.abs(jump) + 8 * np.abs(np.gradient(jump))
    return (pads // 8 + int(np.argmin(worst[inner]))) / BED_SR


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


def far(y, seconds=0.3, share=0.4):
    """Heard from across a garden: part of it is what comes back, dying away
    over `seconds`."""
    t = np.arange(int(seconds * SR)) / SR
    tail = np.random.default_rng(7).standard_normal(len(t)) * np.exp(-6.9 * t / seconds)
    tail *= 1 / np.sqrt(np.sum(tail**2))
    back = np.convolve(y, tail)
    return mix((y, 0, 1 - share), (back, 0, share))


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


def far_off(y, hz):
    """A gentle roll-off above `hz`, as distance and walls take the top off."""
    spectrum = np.fft.rfft(y)
    f = np.fft.rfftfreq(len(y), 1 / SR)
    return np.fft.irfft(spectrum / np.sqrt(1 + (f / hz) ** 4), len(y))
