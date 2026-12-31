"""The shapes every boss's warnings share (docs/audio/game-sounds.md, "The
plan for warnings"): the shape says what to do, the material it is played
with says who is coming. Each is as long as its wind-up: its end is the blow."""
import numpy as np

from skill_sheet import tone
from sound_cut import SR, fade, mix


def grow(y, start=0.45):
    """Louder and louder, from `start` of its level to all of it."""
    return y * np.linspace(start, 1, len(y))


def quickening(n, first, last):
    """Beats over `n` seconds, `first` apart at the start and `last` at the end."""
    beats, at = [], 0.0
    while at < n - 0.05:
        beats.append(at)
        at += first + (last - first) * at / n
    return beats


def pulses(beat, n, first, last, start=0.6):
    """Lane: `beat(k)` again and again, faster and louder; `k` goes 0 to 1."""
    return mix(*[(beat(at / n), at, start + (1 - start) * at / n) for at in quickening(n, first, last)])


def snap_up(n, low, high, snap, harmonics=(1, 0.5, 0.3, 0.15)):
    """Jump: one rise with no beats that snaps up where to leap."""
    t = np.arange(int(n * SR)) / SR
    hz = low + (high - low) * (t / n) ** 2 + snap * np.clip((t - n + 0.2) / 0.2, 0, 1) ** 2
    phase = 2 * np.pi * np.cumsum(hz) / SR
    rise = sum(a * np.sin((i + 1) * phase) for i, a in enumerate(harmonics))
    return grow(rise, 0.5) * np.clip(t / 0.03, 0, 1) * np.clip((n - t) / 0.015, 0, 1)


def double(knock, apart=0.15):
    """Circle: "knock-knock", under somebody."""
    return mix((knock, 0, 1.0), (knock, apart, 1.0))


def trembling(y, hz=15):
    """Circle, from below: the ground (or what is in it) shakes."""
    t = np.arange(len(y)) / SR
    gate = 0.35 + 0.65 * (np.sin(2 * np.pi * hz * t) > 0)
    return y * np.convolve(gate, np.ones(300) / 300, "same")


def falling(n, top, bottom, wobble=(9, 0.012)):
    """Circle, from above: something whistles down."""
    return grow(tone(top, bottom, n, 0.05, 1e6, "sine", wobble), 0.5)


def tolling(toll, n, apart=1.0):
    """Together: a warm toll again and again, each fuller, the last at the blow."""
    count = int(n / apart) + 1
    return mix(*[(toll, n - apart * (count - 1 - i), 0.72 + 0.28 * i / max(1, count - 1)) for i in range(count)])[: int(n * SR)]


def turning(y, first, last):
    """Room, from the middle: it goes round and round, faster (turns a second)."""
    t = np.arange(len(y)) / SR
    turns = first * t + (last - first) * t**2 / (2 * t[-1])
    return y * (0.55 + 0.45 * np.sin(2 * np.pi * turns))


def swelling(y, peak=1.0):
    """Room: a wide swell, up to its end."""
    k = np.linspace(0, 1, len(y))
    return fade(y * (0.2 + 0.8 * k**1.4) * peak, 0.05, 0.02)
