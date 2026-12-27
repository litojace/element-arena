"""Lays the voices under a filmed comic, and checks the mix:

    python mix.py <clip.mp4> <clip>-words.json <plan.json> <takes folder> \
        <out.mp4> [--music song.m4a]

Each voice starts as its bubble shows in the film (read from the frames, not
from the plan). All voices are as loud as each other; the comic's own sounds,
and the song if any, dip under them. The picture is copied as it is.
"""

import argparse
import json
import subprocess
import wave
from pathlib import Path

import numpy as np
from scipy.ndimage import maximum_filter1d
from scipy.signal import butter, fftconvolve, lfilter, resample_poly, sosfiltfilt

RATE = 48_000
#: Every line's loudness while it sounds (K-weighted, dB).
VOICE_DB = -17.0
#: Hiss ("s", "sh") is held this far under the line's loudest moment, dB:
#: levelling the takes brought it up.
HISS_FROM, HISS_UNDER = 5000, 13.0
#: The game's effects under and between the voices.
EFFECTS, EFFECTS_DIP = 1.0, 0.45
#: The song's loudness by itself, and how far it dips.
SONG_DB, SONG_DIP = -25.0, 0.4
#: How the dip comes and goes, seconds.
DIP_IN, DIP_OUT = 0.18, 0.5
PEAK = 10 ** (-1.5 / 20)


def decode(file: Path) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", file, "-ac", "1", "-ar", str(RATE)]
        + ["-f", "f32le", "-"],
        check=True,
        capture_output=True,
    ).stdout
    return np.frombuffer(raw, np.float32).astype(float)


def read_take(file: Path) -> np.ndarray:
    with wave.open(str(file)) as wav:
        if wav.getframerate() != RATE:
            raise ValueError(f"{file}: {wav.getframerate()} Hz, not {RATE}")
        return np.frombuffer(wav.readframes(wav.getnframes()), "<i2") / 32768


def loudness(sound: np.ndarray) -> float:
    """BS.1770's weighting, over the 50 ms pieces within 20 dB of the loudest."""
    x = lfilter(
        [1.53512485958697, -2.69169618940638, 1.19839281085285],
        [1, -1.69065929318241, 0.73248077421585],
        sound,
    )
    x = lfilter([1, -2, 1], [1, -1.99004745483398, 0.99007225036621], x)
    size = RATE // 20
    power = (x[: len(x) // size * size].reshape(-1, size) ** 2).mean(1)
    return -0.691 + 10 * np.log10(power[power > power.max() / 100].mean())


def softened(sound: np.ndarray) -> np.ndarray:
    """The hiss of a line turned down where it stands out, nothing else."""
    hiss = sosfiltfilt(butter(2, HISS_FROM, "high", fs=RATE, output="sos"), sound)
    window = np.hanning(RATE // 50)

    def level(x):
        power = fftconvolve(x**2, window / window.sum(), "same")
        return np.sqrt(power.clip(1e-12))

    most = level(sound - hiss).max() * 10 ** (-HISS_UNDER / 20)
    return sound - hiss * (1 - np.minimum(1, most / level(hiss)))


def faded(sound: np.ndarray, seconds=0.008) -> np.ndarray:
    ramp = np.sin(np.linspace(0, np.pi / 2, int(seconds * RATE))) ** 2
    out = sound.copy()
    out[: len(ramp)] *= ramp
    out[-len(ramp) :] *= ramp[::-1]
    return out


def limited(sound: np.ndarray) -> np.ndarray:
    """Turned down round each peak over the ceiling (at four times the rate),
    never clipped."""
    over = np.abs(resample_poly(sound, 4, 1)).reshape(-1, 4).max(1)
    window = RATE // 100
    need = maximum_filter1d(np.maximum(1, over / PEAK), 2 * window + 1)
    smooth = np.hanning(window)
    return sound / fftconvolve(need, smooth / smooth.sum(), "same")


def bubble_starts(film: dict, spoken: dict) -> list[dict]:
    """When each line's words first show, and when they are gone, seconds."""
    words, fps, found = film["words"], film["fps"], []
    for page, lines in spoken.items():
        on = [i for i, w in enumerate(words) if w["page"] == page]
        for n, line in enumerate(lines):
            seen = [i for i in on if words[i]["shown"][n] > 0]
            found.append(
                {**line, "page": page, "shows": seen[0] / fps, "goes": on[-1] / fps}
            )
    return found


def main():
    args = argparse.ArgumentParser()
    for name in ("clip", "words", "plan", "takes", "out"):
        args.add_argument(name, type=Path)
    args.add_argument("--music", type=Path)
    args = args.parse_args()
    plan = json.loads(args.plan.read_text())
    film = json.loads(args.words.read_text())
    length = round(len(film["words"]) / film["fps"] * RATE)

    voices, speaking, report = np.zeros(length), np.zeros(length), []
    for line in bubble_starts(film, plan[plan["mode"]]):
        take = softened(read_take(args.takes / f"{line['id']}.wav"))
        take = faded(take * 10 ** ((VOICE_DB - loudness(take)) / 20))
        at = round((line["shows"] + plan["voiceAfter"] / 1000) * RATE)
        end = at + len(take)
        if end / RATE > line["goes"] or speaking[at:end].any():
            raise ValueError(f"{line['id']}: over its page's end or another line")
        voices[at:end] += take
        speaking[at:end] = 1
        report.append({**line, "voice": at / RATE, "ends": end / RATE})

    # Down a little before a voice, back up slowly after it.
    down, up = int(DIP_IN * RATE), int(DIP_OUT * RATE)
    held = maximum_filter1d(speaking, 2 * down + 1)
    ramp = np.hanning(up)
    held = fftconvolve(held, ramp / ramp.sum(), "same").clip(0, 1)

    under = np.zeros(length)
    effects = decode(args.clip)[:length]
    under[: len(effects)] = effects * EFFECTS
    under *= 1 - held * (1 - EFFECTS_DIP)
    if args.music:
        song = decode(args.music)[:length]
        song = song * 10 ** ((SONG_DB - loudness(song)) / 20)
        edge = np.minimum(1, np.minimum(np.arange(length), np.arange(length)[::-1]) / RATE)
        under += song * edge * (1 - held * (1 - SONG_DIP))
    mix = limited(voices + under)

    args.out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", args.clip]
        + ["-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-"]
        + ["-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac"]
        + ["-b:a", "160k", "-ac", "2", "-movflags", "+faststart", args.out],
        input=mix.astype(np.float32).tobytes(),
        check=True,
    )
    args.out.with_suffix(".json").write_text(
        json.dumps({"told": film["told"], "lines": report}, indent=1)
    )


if __name__ == "__main__":
    main()
