"""Lays the voices under a filmed comic, and checks the mix:

    python mix.py <clip.mp4> <clip>-words.json <plan.json> <takes folder> \
        <out.mp4> [--music song.m4a] [--background <sources folder>]

Each voice starts as its bubble shows in the film (read from the frames, not
from the plan). All voices are as loud as each other; the comic's own sounds,
and the song or background.json's background if any, dip under them. The
picture is copied as it is.
"""

import argparse
import json
import subprocess
import wave
from pathlib import Path

import numpy as np
from scipy.ndimage import maximum_filter1d
from scipy.signal import butter, fftconvolve, resample_poly, sosfiltfilt

from background import Background
from sound import RATE, decode, faded, loudness

#: Every line's loudness while it sounds (K-weighted, dB).
VOICE_DB = -17.0
#: Hiss ("s", "sh") is held this far under the line's loudest moment, dB:
#: levelling the takes brought it up.
HISS_FROM, HISS_UNDER = 5000, 13.0
#: The game's effects under and between the voices.
EFFECTS, EFFECTS_DIP = 1.0, 0.45
#: The song's loudness by itself, and how far it dips.
SONG_DB, SONG_DIP = -25.0, 0.4
#: How far the place's bed dips, and the end of the film fades, seconds.
BED_DIP, END_FADE = 0.7, 0.7
#: How the dip comes and goes, seconds.
DIP_IN, DIP_OUT = 0.18, 0.5
#: The background's song goes down sooner and slower, and stays down through
#: a short rest between two lines.
SONG_IN, SONG_OUT = 0.6, 1.2
PEAK = 10 ** (-1.5 / 20)


def read_take(file: Path) -> np.ndarray:
    with wave.open(str(file)) as wav:
        if wav.getframerate() != RATE:
            raise ValueError(f"{file}: {wav.getframerate()} Hz, not {RATE}")
        return np.frombuffer(wav.readframes(wav.getnframes()), "<i2") / 32768


def softened(sound: np.ndarray) -> np.ndarray:
    """The hiss of a line turned down where it stands out, nothing else."""
    hiss = sosfiltfilt(butter(2, HISS_FROM, "high", fs=RATE, output="sos"), sound)
    window = np.hanning(RATE // 50)

    def level(x):
        power = fftconvolve(x**2, window / window.sum(), "same")
        return np.sqrt(power.clip(1e-12))

    most = level(sound - hiss).max() * 10 ** (-HISS_UNDER / 20)
    return sound - hiss * (1 - np.minimum(1, most / level(hiss)))


def limited(sound: np.ndarray) -> np.ndarray:
    """Two channels turned down together round each peak over the ceiling (at
    four times the rate), never clipped."""
    over = np.abs(resample_poly(sound, 4, 1)).max(1).reshape(-1, 4).max(1)
    window = RATE // 100
    need = maximum_filter1d(np.maximum(1, over / PEAK), 2 * window + 1)
    smooth = np.hanning(window)
    return sound / fftconvolve(need, smooth / smooth.sum(), "same")[:, None]


def courtyard() -> np.ndarray:
    """A few soft returns off stone walls, 26 dB under the voice in all."""
    rng = np.random.default_rng(2)
    walls = np.zeros(int(0.16 * RATE))
    for at in rng.uniform(0.012, 0.15, 14):
        walls[int(at * RATE)] = rng.choice([-1, 1]) * np.exp(-at / 0.06)
    walls = sosfiltfilt(butter(1, 2800, fs=RATE, output="sos"), walls)
    return walls / np.sqrt((walls**2).sum()) * 10 ** (-26 / 20)


def held_down(speaking: np.ndarray, down: float, up: float) -> np.ndarray:
    """1 where something is to dip: from a little before a voice until a little
    after it, coming and going slowly."""
    held = maximum_filter1d(speaking, 2 * int(down * RATE) + 1)
    ramp = np.hanning(int(up * RATE))
    return fftconvolve(held, ramp / ramp.sum(), "same").clip(0, 1)


def background_layers(background: Background, speaking: np.ndarray) -> dict:
    """Each part of the background as it goes in, already dipped."""
    recipe = background.recipe
    held = held_down(speaking, DIP_IN, DIP_OUT)
    song_held = held_down(speaking, SONG_IN, SONG_OUT)

    def dipped(sound, to, held=held):
        return sound * (1 - held * (1 - to))[:, None]

    layers = {
        "effects": dipped(background.effects(), EFFECTS_DIP),
        "music": dipped(background.music(), recipe["music"]["dip"], song_held),
        "hum": dipped(background.hum(), recipe["hum"]["dip"]),
        "bed": dipped(background.bed(), BED_DIP),
    }
    end = (np.arange(background.length)[::-1] / RATE / END_FADE).clip(0, 1)
    return {name: sound * end[:, None] for name, sound in layers.items()}


def bubble_starts(film: dict, pages: list[dict]) -> list[dict]:
    """When each line's words first show, and when they are gone, seconds."""
    words, fps, found = film["words"], film["fps"], []
    for page, lines in ((p["id"], p["lines"]) for p in pages):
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
    args.add_argument("--background", type=Path)
    args.add_argument("--stems", type=Path, help="also save each layer here")
    args = args.parse_args()
    plan = json.loads(args.plan.read_text())
    film = json.loads(args.words.read_text())
    length = round(len(film["words"]) / film["fps"] * RATE)

    voices, speaking, report = np.zeros(length), np.zeros(length), []
    for line in bubble_starts(film, plan["pages"]):
        take = softened(read_take(args.takes / f"{line['id']}.wav"))
        take = faded(take * 10 ** ((VOICE_DB + line["db"] - loudness(take)) / 20))
        at = round((line["shows"] + plan["voiceAfter"] / 1000) * RATE)
        end = at + len(take)
        if end / RATE > line["goes"] or speaking[at:end].any():
            raise ValueError(f"{line['id']}: over its page's end or another line")
        voices[at:end] += take
        speaking[at:end] = 1
        report.append({**line, "voice": at / RATE, "ends": end / RATE})

    # One place for everybody: the same faint walls behind every voice.
    voices += fftconvolve(voices, courtyard())[:length]
    held = held_down(speaking, DIP_IN, DIP_OUT)

    under = np.zeros(length)
    effects = decode(args.clip)[:length]
    under[: len(effects)] = effects * EFFECTS
    under *= 1 - held * (1 - EFFECTS_DIP)
    if args.music:
        song = decode(args.music)[:length]
        song = song * 10 ** ((SONG_DB - loudness(song)) / 20)
        edge = np.minimum(1, np.minimum(np.arange(length), np.arange(length)[::-1]) / RATE)
        under += song * edge * (1 - held * (1 - SONG_DIP))
    layers = {"voices": voices, "game": under}
    layers = {name: np.stack([x, x], 1) for name, x in layers.items()}
    if args.background:
        recipe = Path(__file__).with_name("background.json")
        layers |= background_layers(Background(recipe, args.background, film), speaking)
    # Each channel 3 dB down, as one voice in two speakers is as loud as in one.
    mix = limited(sum(layers.values())) * np.sqrt(0.5)
    if args.stems:
        args.stems.mkdir(parents=True, exist_ok=True)
        for name, layer in layers.items():
            np.save(args.stems / f"{name}.npy", layer.astype(np.float32))

    args.out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", args.clip]
        + ["-f", "f32le", "-ar", str(RATE), "-ac", "2", "-i", "-"]
        + ["-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac"]
        + ["-b:a", "160k", "-movflags", "+faststart", args.out],
        input=mix.astype(np.float32).tobytes(),
        check=True,
    )
    args.out.with_suffix(".json").write_text(
        json.dumps({"told": film["told"], "lines": report}, indent=1)
    )


if __name__ == "__main__":
    main()
