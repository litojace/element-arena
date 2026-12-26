"""What the champions' skill sounds are made with (bake-skills.py).

Synthesized layers (tones, noise), beds that loop without a seam, and the
sheet: every clip of a champion in one AAC file, with a list of where each
sits and how loud it was recorded. Cutting recordings is sound_cut.py's.
Needs numpy, scipy and soundfile."""
import os
import subprocess

import numpy as np
import soundfile as sf
from scipy.signal import istft, lfilter, stft

from sound_cut import PEAK, SR

SEED = 7
RNG = np.random.default_rng(SEED)
# Silence between clips, so a decoder that keeps AAC's start-up samples
# (up to 48 ms) never plays a neighbour.
GAP = 0.09
# A bed goes on this far past both ends of its loop, for the same reason.
ROLL = 0.07


def seconds(n):
    return np.arange(int(n * SR)) / SR


def swell(n, rise, fall):
    """An envelope: up over `rise` seconds, then a natural decay to nothing."""
    t = seconds(n)
    up = np.clip(t / max(rise, 1e-4), 0, 1)
    down = np.exp(-np.clip(t - rise, 0, None) * 4.6 / max(fall, 1e-4))
    out = np.minimum(1, (n - t) / 0.01)
    return up * down * np.clip(out, 0, 1)


def tone(start, end, n, rise=0.004, fall=None, shape="sine", wobble=(0, 0)):
    """A note gliding from `start` to `end` Hz over `n` seconds."""
    t = seconds(n)
    hz = start * (end / start) ** (t / n)
    hz = hz * (1 + wobble[1] * np.sin(2 * np.pi * wobble[0] * t))
    phase = 2 * np.pi * np.cumsum(hz) / SR
    # Few harmonics, so a bright note never aliases or grates.
    harmonics = {
        "sine": [1],
        "soft": [1, 0.25, 0.08],
        "reed": [1, 0.45, 0.3, 0.18, 0.1],
        "square": [1, 0, 0.33, 0, 0.18, 0, 0.1],
    }[shape]
    y = sum(a * np.sin((i + 1) * phase) for i, a in enumerate(harmonics))
    return y * swell(n, rise, fall if fall is not None else n)


def bell(hz, n=0.5, bright=0.35):
    """A small struck bell: the motifs' notes."""
    parts = [(1, 1, n), (2.0, bright, n * 0.6), (3.01, bright * 0.5, n * 0.35)]
    return sum(a * tone(hz * r, hz * r, n, 0.002, f) for r, a, f in parts)


def dice_after(samples):
    """The noise dice as they are once `samples` samples of noise are made."""
    dice = np.random.default_rng(SEED)
    dice.standard_normal(samples)
    return dice


def noise(low, high, n, rise=0.005, fall=None, to=None, dice=RNG):
    """Noise between `low` and `high` Hz; `to` slides both by that factor.

    Pass `dice` for noise that must not change with the clips made before it.
    """
    y = dice.standard_normal(int(n * SR))
    spectrum = np.fft.rfft(y)
    f = np.fft.rfftfreq(len(y), 1 / SR)

    def band(lo, hi):
        shape = np.clip(f / lo, 0, 1) ** 3 * np.clip(hi / np.maximum(f, 1), 0, 1) ** 3
        return np.fft.irfft(spectrum * shape, len(y))

    y = band(low, high)
    if to:
        k = np.linspace(0, 1, len(y))
        y = y * (1 - k) + band(low * to, high * to) * k
    y = y / np.max(np.abs(y))
    return y * swell(n, rise, fall if fall is not None else n)


def loop(y, n, cross=0.25):
    """`n` seconds of `y` that repeat with no seam: its end melts into its start."""
    c, m = int(cross * SR), int(n * SR)
    if len(y) < m + c:
        raise ValueError(f"a {n} s loop needs {n + cross} s, got {len(y) / SR:.2f}")
    y = y[: m + c].copy()
    k = np.linspace(0, np.pi / 2, c)
    head = y[:c] * np.sin(k) + y[m:] * np.cos(k)
    return np.concatenate([head, y[c:m]])


def even(y, window=0.12, amount=0.8):
    """A steadier level: a bed's loud moments held to its usual one."""
    w = int(window * SR)
    padded = np.pad(y**2, w, mode="wrap")
    level = np.sqrt(np.convolve(padded, np.hanning(w) / np.hanning(w).sum(), "same"))
    level = level[w:-w] + 1e-6
    return y * (np.median(level) / level) ** amount


def clean(y, over=2.5):
    """A recording without its room's hiss: each band under `over` times its
    quietest tenth is hushed, so layers of leaves don't add up to noise."""
    f, t, z = stft(y, SR, nperseg=1024)
    size = np.abs(z)
    floor = np.percentile(size, 10, axis=1, keepdims=True)
    keep = np.clip((size / (floor * over + 1e-9) - 1), 0.05, 1)
    return istft(z * keep, SR, nperseg=1024)[1][: len(y)]


def biquad(kind, hz):
    """The Web Audio filter tests/visual/sfx-measure.ts measures through."""
    w = 2 * np.pi * hz / SR
    alpha = np.sin(w) / (2 * 10 ** (1 / 20))
    c = np.cos(w)
    b = [(1 + c) / 2, -(1 + c), (1 + c) / 2] if kind == "high" else [(1 - c) / 2, 1 - c, (1 - c) / 2]
    return np.array(b) / (1 + alpha), np.array([1, -2 * c / (1 + alpha), (1 - alpha) / (1 + alpha)])


def phone_db(y):
    """The loudest 50 ms through a phone's range, 300 Hz to 9 kHz (dBFS)."""
    y = np.concatenate([y, np.zeros(SR // 10)])
    for kind, hz in (("high", 300), ("high", 300), ("low", 9000), ("low", 9000)):
        y = lfilter(*biquad(kind, hz), y)
    w = int(0.05 * SR)
    power = np.convolve(y**2, np.ones(w) / w, "valid")
    return 10 * np.log10(power.max() + 1e-12)


class Sheet:
    """A champion's clips, one after another in one file."""

    def __init__(self, champion):
        self.champion, self.parts, self.clips = champion, [np.zeros(int(GAP * SR))], {}

    def _lay(self, name, y, before=0, **extra):
        if name in self.clips:
            raise ValueError(f"{self.champion}: two clips are called {name}")
        at = sum(map(len, self.parts)) + before
        body = y[before: len(y) - before]
        self.clips[name] = dict(at=at / SR, length=len(body) / SR, db=phone_db(body), **extra)
        self.parts += [y, np.zeros(int(GAP * SR))]

    def once(self, name, y):
        """A sound that plays once, its silent end cut off."""
        y = y - np.mean(y)
        y = y / np.max(np.abs(y)) * PEAK
        heard = np.nonzero(np.abs(y) > 0.004)[0]
        y = y[heard[0]: heard[-1] + 1]
        ramp = int(0.002 * SR), int(0.012 * SR)
        y[: ramp[0]] *= np.linspace(0, 1, ramp[0])
        y[-ramp[1]:] *= np.linspace(1, 0, ramp[1])
        self._lay(name, y)

    def weigh(self, name, low, over, room):
        """Lay `low` under the clip just made, its peak `over` dB above the
        clip's own loudness, and make `room` dB for the two together.

        The clip's `db` stays its own, without `low`: measured with it, the
        clip would play quieter for having got its weight."""
        if next(reversed(self.clips), None) != name:
            raise ValueError(f"{self.champion}: {name} is not the last clip made")
        clip, y = self.clips[name], self.parts[-2]
        both = np.pad(low / np.max(np.abs(low)), (0, len(y)))[: len(y)]
        both = (y + both * 10 ** ((clip["db"] + over) / 20)) * 10 ** (-room / 20)
        if np.max(np.abs(both)) > PEAK:
            raise ValueError(f"{self.champion}: {name} needs more than {room} dB of room")
        self.parts[-2], clip["db"] = both, clip["db"] - room

    def bed(self, name, y):
        """A loop (from loop()), with a little of itself on both sides."""
        y = y - np.mean(y)
        y = y / np.max(np.abs(y)) * PEAK
        r = int(ROLL * SR)
        self._lay(name, np.concatenate([y[-r:], y, y[:r]]), before=r, loop=True)

    def save(self, folder, listing=None, script="bake-skills.py"):
        """The .m4a, and the .ts that says where each clip is (`script` made it)."""
        os.makedirs(folder, exist_ok=True)
        whole = np.concatenate(self.parts).astype(np.float32)
        wav = f"{folder}/{self.champion}.wav"
        sf.write(wav, whole, SR)
        subprocess.run(
            ["ffmpeg", "-loglevel", "error", "-y", "-i", wav, "-c:a", "aac",
             "-b:a", "64k", "-movflags", "+faststart", wav[:-3] + "m4a"],
            check=True,
        )
        os.remove(wav)
        rows = "".join(
            f'    "{name}": {{ at: {c["at"]:.4f}, length: {c["length"]:.4f}, db: {c["db"]:.1f}'
            + (", loop: true" if c.get("loop") else "")
            + " },\n"
            for name, c in self.clips.items()
        )
        with open(f"{folder}/{self.champion}.ts", "w") as f:
            f.write(
                f"// Written by scripts/sounds/{script}: don't edit by hand.\n"
                'import type { SoundSheet } from "../../skill-audio/kit";\n'
                f'import url from "./{self.champion}.m4a";\n\n'
                f"export const {self.champion.upper()}_SHEET = {{\n  url,\n  clips: {{\n{rows}  }},\n"
                "} satisfies SoundSheet;\n"
            )
        if listing:
            os.makedirs(listing, exist_ok=True)
            for name, c in self.clips.items():
                a = int(c["at"] * SR)
                sf.write(f"{listing}/{self.champion}-{name}.wav", whole[a: a + int(c["length"] * SR)], SR)
        size = os.path.getsize(f"{folder}/{self.champion}.m4a")
        print(f"{self.champion}: {len(self.clips)} clips, {len(whole) / SR:.1f} s, {size / 1024:.0f} KB")
