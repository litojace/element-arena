"""Speaks the scene's lines the way people talk, on this machine:

    PYTHONPATH=<film's voices folder> python talk.py <Kokoro folder> \
        <Whisper folder> <accent model folder> <lines.json> <takes folder> \
        cragmuff=cragmuff-a terradon=terradon-a narrator=narrator-a [ids…]

Every way of saying a line is read at several paces and with several of the
stock voice's own styles. The liveliest reading that a recognizer hears word
for word, and that sounds American to accent.py, is kept. Nothing is resynthesized, stretched or made breathy. Writes
a WAV a line, takes.json, and readings.json: what each kept take measured,
beside the average reading.
"""

import json
import re
import sys
import wave
from itertools import product
from pathlib import Path

import numpy as np
import pyworld
from faster_whisper import WhisperModel
from kokoro import RATE as MODEL_RATE
from kokoro import Kokoro, phrases
from scipy.signal import butter, resample_poly, sosfiltfilt

from accent import Accent
from check import words_of
from sound import RATE, faded

#: Rows of a stock voice's style past the line's own: each reads differently.
STYLES = (0, 25, 60)
#: British sounds in Kokoro's alphabet: none may stay in an American line.
BRITISH = set("ːɒQ")
#: Lively, not wild: pitch movement over this many semitones wins nothing.
MOST_MOVEMENT = 4.5
#: Between the parts of a way that `|` has read one by one, seconds.
REST = 0.38
#: How sure accent.py has to be of a take.
SURE = 0.9


def read(kokoro: Kokoro, say: str, voice: dict, pace: float, style: int):
    """The stock voice's own reading, on a tape run a little slow or fast."""
    tape = 2 ** (voice["shift"] / 12)
    ids = [kokoro.letters[p] for p in say]
    file = kokoro.folder / f"voices/{voice['stock']}.bin"
    styles = np.fromfile(file, dtype=np.float32).reshape(-1, 1, 256)
    sound = kokoro.model.run(
        None,
        {
            "input_ids": np.array([[0, *ids, 0]]),
            "style": styles[min(len(ids) + style, len(styles) - 1)],
            "speed": np.array([pace / tape], dtype=np.float32),
        },
    )[0][0]
    return sound, tape


def to_rate(sound: np.ndarray, tape: float) -> np.ndarray:
    return resample_poly(sound.astype(float), RATE, round(MODEL_RATE * tape))


def measured(sound: np.ndarray, highest: float = 500) -> dict:
    """How the voice moves: semitones up and down, loudness, rests, pace.
    `highest` is the top pitch looked for, in Hz."""
    x = resample_poly(sound, 1, 2)
    pitch, _ = pyworld.harvest(x, RATE // 2, f0_floor=55, f0_ceil=highest)
    voiced = pitch[pitch > 0]
    if not len(voiced):
        voiced = np.ones(1)  # A whisper, or higher than `highest`: 1 Hz, no melody.
    middle = np.median(voiced)
    # A creak reads as an octave down; it isn't melody.
    sung = voiced[(voiced > middle / 1.6) & (voiced < middle * 2)]
    tones = 12 * np.log2(sung / middle)
    size = RATE // 100
    level = np.sqrt((sound[: len(sound) // size * size].reshape(-1, size) ** 2).mean(1))
    quiet = level < 0.03 * level.max()
    edges = np.flatnonzero(np.diff(np.r_[0, quiet, 0]))
    rests = [(b - a) / 100 for a, b in zip(edges[::2], edges[1::2])]
    loud = 20 * np.log10(level[level > 0.08 * level.max()])
    return {
        "hz": round(float(middle), 1),
        "movement": round(float(tones.std()), 2),
        "range": round(float(np.percentile(tones, 95) - np.percentile(tones, 5)), 1),
        "loudnessMoves": round(float(loud.std()), 2),
        "rests": [round(r, 2) for r in rests if r >= 0.12],
        "seconds": round(len(sound) / RATE, 2),
    }


def lively(m: dict, sentences: int) -> float:
    """Moves in pitch and loudness, and rests between its sentences: reading
    straight through a full stop is what a machine does."""
    long_rests = sum(max(0, r - 0.7) for r in m["rests"])
    run_on = max(0, sentences - 1 - sum(r >= 0.2 for r in m["rests"]))
    moves = min(m["movement"], MOST_MOVEMENT) + 0.25 * m["loudnessMoves"]
    return moves - 3 * long_rests - 1.5 * run_on


def said(kokoro, way, after, voice, pace, style) -> np.ndarray | None:
    """One way of saying a line, at RATE; None if it can't be cut free of the
    sentence `after` which it was read."""
    parts = []
    for part in way.split("|"):
        sound, tape = read(kokoro, f"{after} {part}" if after else part, voice, pace, style)
        cut = phrases(sound, 0.12)
        if after and len(cut) < 2:
            return None
        first = len(cut) - 1 if after else 0
        sound = sound[cut[first].start : cut[-1].stop]
        parts += [faded(to_rate(sound, tape)), np.zeros(int(REST * RATE))]
    whole = np.concatenate(parts[:-1])
    return whole / np.abs(whole).max()


def with_air(sound: np.ndarray) -> np.ndarray:
    """The take with the scene's air behind it, about 25 dB under."""
    air = np.random.default_rng(5).normal(size=len(sound))
    air = sosfiltfilt(butter(1, [150, 2500], "band", fs=RATE, output="sos"), air)
    return sound + air * np.sqrt((sound**2).mean() / (air**2).mean()) * 10 ** (-25 / 20)


def heard(model: WhisperModel, sound: np.ndarray) -> str:
    near = np.pad(resample_poly(sound, 1, 3), 8000).astype(np.float32)
    found, _ = model.transcribe(near, language="en", beam_size=5)
    return " ".join(s.text.strip() for s in found)


def take(name, line, voice, kokoro, whisper, accent):
    tried = []
    for way, pace, style in product(line["ways"], line["pace"], STYLES):
        if BRITISH & set(way):
            raise ValueError(f"{name}: a British sound in {way!r}")
        if voice["stock"][:3] not in ("af_", "am_"):
            raise ValueError(f"{name}: {voice['stock']} is no American voice")
        sound = said(kokoro, way, line.get("after"), voice, pace, style)
        if sound is None:
            continue
        tried.append((measured(sound), sound, {"say": way, "pace": pace, "style": style}))
    if not tried:
        raise ValueError(f"{name}: no reading has a gap after {line['after']!r}")
    text = line["text"]
    sentences = len(re.findall(r"[.!?](?:\s|$)", text))
    tried.sort(key=lambda t: lively(t[0], sentences), reverse=True)
    misheard, foreign, words = 0, 0, ""
    for numbers, sound, how in tried:
        american = accent.american(sound)
        if american < SURE and name != "hmph":
            foreign += 1
            continue
        words = heard(whisper, sound)
        behind = heard(whisper, with_air(sound))
        if words_of(words) == words_of(behind) == words_of(text) or name == "hmph":
            break
        misheard += 1
    else:
        raise ValueError(f"{name}: none of {len(tried)} readings passed ({foreign} not American, {misheard} misheard, last {words!r}")
    average = {k: round(float(np.mean([t[0][k] for t in tried])), 2) for k in ("movement", "range")}
    return sound, {
        "voice": voice, **how, **numbers, "heard": words,
        "tried": len(tried), "misheardFirst": misheard, "foreignFirst": foreign,
        "american": round(american, 2), "average": average,
    }


def breath(seconds=0.32) -> np.ndarray:
    """A small breath in through the nose: soft air, rising then gone."""
    rng = np.random.default_rng(11)
    band = butter(2, [500, 3800], "band", fs=RATE, output="sos")
    air = sosfiltfilt(band, rng.normal(size=int(seconds * RATE)))
    time = np.linspace(0, 1, len(air))
    return air / np.abs(air).max() * np.sin(np.pi * time**1.4) ** 2 * 0.02


def write(file: Path, sound: np.ndarray):
    with wave.open(str(file), "wb") as out:
        out.setnchannels(1)
        out.setsampwidth(2)
        out.setframerate(RATE)
        out.writeframes((sound * 0.8 * 32767).astype("<i2").tobytes())


def main():
    if len(sys.argv) < 6:
        sys.exit(__doc__)
    models, whisper, accent, recipe, folder = map(Path, sys.argv[1:6])
    chosen = dict(a.split("=") for a in sys.argv[6:] if "=" in a)
    only = [a for a in sys.argv[6:] if "=" not in a]
    recipe = json.loads(recipe.read_text())
    kokoro = Kokoro(models)
    whisper = WhisperModel(str(whisper), device="cpu", compute_type="int8")
    accent = Accent(accent)
    folder.mkdir(parents=True, exist_ok=True)
    takes, readings = {}, {}
    for name, line in recipe["lines"].items():
        if only and name not in only:
            continue
        voice = recipe["voices"][chosen.get(line["who"], line["who"])]
        sound, readings[name] = take(name, line, voice, kokoro, whisper, accent)
        sound = faded(sound)
        lead = breath() if line.get("breath") else np.zeros(0)
        write(folder / f"{name}.wav", np.concatenate([lead, sound]))
        takes[name] = {
            "seconds": len(sound) / RATE,
            "lead": len(lead) / RATE,
            "db": line.get("db", 0),
        }
        print(name, json.dumps(readings[name], ensure_ascii=False), flush=True)
    for file, what in (("takes", takes), ("readings", readings)):
        path = folder / f"{file}.json"
        path.write_text(json.dumps(what, indent=1, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
