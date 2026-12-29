"""When each sound of each line is spoken:

    npx tsx scripts/series/voices/lines-of.mts ep1 > <lines.json>
    python voices/align_takes.py <lines.json> <takes folder> [<model folder>]

Writes `sounds.json` beside the folder's `takes.json`: for each line, its words
and their sounds, `[sound, from, to, loud]`, in seconds from the first word as
in takes.json; `loud` is 0 to 1 of the line's own loudest. The film only reads
it. `level` is how loud the line is in each frame of the film, for a long vowel
to move with. The words are known, so nothing is guessed but the times: a small model
says every 10 ms which sound it hears, and the best way through the known
sounds is found. Lips are then moved to where the recording itself dips. A cry
is no speech, and the model is deaf to it: its one vowel is where it is loud.

The model is Charsiu's (MIT), about 380 MB, fetched once from Hugging Face.
"""

import json
import math
import sys
import urllib.request
import wave
from pathlib import Path

import numpy as np
import torch
from scipy.ndimage import uniform_filter1d
from scipy.signal import butter, resample_poly, sosfiltfilt
from transformers import Wav2Vec2Config, Wav2Vec2ForCTC

from pronounce import CRIES, bare, is_vowel, readings, words_of

MODEL = (
    "https://huggingface.co/charsiu/en_w2v2_fc_10ms/resolve/"
    "e9bf8dd314313fc57f6e4d0b5425bde4bbeac80f/"
)
#: The model's sounds, by its own numbers.
HEARS = (
    "SIL NG F M AE R UW N IY AW V UH OW AA ER HH Z K CH W EY ZH T EH Y AH B P TH "
    "DH AO G L JH OY SH D AY S IH"
).split()
RATE = 16_000
STEP = 0.01
#: No sound is shorter than this many steps.
LEAST = {True: 4, False: 2}
CLOSED = frozenset("M B P".split())
#: How far lips may be moved to the dip nearest to them, in steps.
LIPS_MOVE = 4
#: A cry is heard while it is this near its loudest, 0 to 1.
CRY_HEARD = 0.12
#: What is voiced beside the words is seen from this loud and long (in steps).
STAMMER_HEARD = 0.2
STAMMER_LEAST = 4
#: A voice is heard from this much of its loudest on, after so many steps of
#: silence. A hum may be this long before the model makes it out; a stop
#: begins unheard.
VOICE_HEARD = 0.03
SILENCE = 8
HUMS = frozenset("M N".split())
HUMMED = 30
START_UNHEARD = frozenset("P B T D K G CH JH".split())
#: A W longer than this opens once the voice is this much of its loudest there.
LONG_W = 12
SWOLLEN = 0.5
#: The film's frames a second.
FPS = 30
#: A line whose sounds the model hears this badly is listed, to be looked at.
DOUBTED = 0.35


def model_in(folder: Path) -> Wav2Vec2ForCTC:
    folder.mkdir(parents=True, exist_ok=True)
    for name in ("config.json", "pytorch_model.bin"):
        if not (folder / name).exists():
            urllib.request.urlretrieve(MODEL + name, folder / name)
    config = Wav2Vec2Config(**json.loads((folder / "config.json").read_text()))
    model = Wav2Vec2ForCTC(config)
    state = torch.load(
        folder / "pytorch_model.bin", map_location="cpu", weights_only=True
    )
    missing, _ = model.load_state_dict(state, strict=False)
    lost = [name for name in missing if "masked_spec_embed" not in name]
    if lost:
        raise ValueError(f"The model's file lacks {lost[:4]}")
    return model.eval()


def read(file: Path) -> np.ndarray:
    with wave.open(str(file)) as wav:
        raw = np.frombuffer(wav.readframes(wav.getnframes()), "<i2") / 32768
        shared = math.gcd(RATE, wav.getframerate())
        return resample_poly(raw, RATE // shared, wav.getframerate() // shared)


def heard(model: Wav2Vec2ForCTC, sound: np.ndarray) -> np.ndarray:
    """How sure the model is of each of its sounds, every 10 ms (as logs)."""
    even = (sound - sound.mean()) / (sound.std() + 1e-7)
    with torch.no_grad():
        logits = model(torch.tensor(even, dtype=torch.float32)[None]).logits[0]
    return torch.log_softmax(logits[:, : len(HEARS)], -1).numpy()


def fitted(sure: np.ndarray, words: list[tuple[str, ...]]):
    """The best way through the words' sounds: how good, and `[word, sound,
    from, to]` in steps. A silence may stand before, between and after words."""
    chain: list[tuple[int, str]] = [(-1, "SIL")]
    for i, word in enumerate(words):
        chain += [(i, sound) for sound in word] + [(-1, "SIL")]
    # Each sound is a row of states it must pass through, for its least length.
    rows, first, last = [], [], []
    for _, sound in chain:
        first.append(len(rows))
        least = 1 if sound == "SIL" else LEAST[is_vowel(sound)]
        rows += [HEARS.index(bare(sound))] * least
        last.append(len(rows) - 1)
    steps, states = len(sure), len(rows)
    best = np.full((steps, states), -np.inf)
    came = np.zeros((steps, states), int)
    ways: list[list[int]] = [[] for _ in range(states)]
    for k in range(len(chain)):
        for s in range(first[k] + 1, last[k] + 1):
            ways[s].append(s - 1)
        ways[last[k]].append(last[k])
        if k > 0:
            ways[first[k]].append(last[k - 1])
        if k > 1 and chain[k - 1][1] == "SIL":
            ways[first[k]].append(last[k - 2])
    for s in (first[0], first[1]):
        best[0, s] = sure[0, rows[s]]
    for t in range(1, steps):
        for s in range(states):
            from_ = max(ways[s], key=lambda w: best[t - 1, w])
            best[t, s] = best[t - 1, from_] + sure[t, rows[s]]
            came[t, s] = from_
    at = max((last[-1], last[-2]), key=lambda s: best[-1, s])
    score = best[-1, at] / steps
    path = [at]
    for t in range(steps - 1, 0, -1):
        path.append(came[t, path[-1]])
    path.reverse()
    owner = np.repeat(np.arange(len(chain)), np.array(last) - np.array(first) + 1)
    on = owner[path]
    found = []
    for k, (word, sound) in enumerate(chain):
        when = np.flatnonzero(on == k)
        if sound != "SIL":
            found.append([word, sound, int(when[0]), int(when[-1]) + 1])
    return score, found


def level_of(sound: np.ndarray, steps: int) -> np.ndarray:
    """How loud it is each step, without the hum closed lips let through."""
    voiced = sosfiltfilt(butter(2, 350, "high", fs=RATE, output="sos"), sound)
    smooth = np.sqrt(uniform_filter1d(voiced**2, int(0.02 * RATE)).clip(0))
    middles = ((np.arange(steps) + 0.5) * STEP * RATE).astype(int)
    return smooth[middles.clip(max=len(smooth) - 1)]


def lips_at_the_dips(found: list, level: np.ndarray):
    """Moves each closing of the lips onto the quietest place near it. It
    takes the time from its neighbors, and leaves each its least length."""
    for i, (word, sound, a, b) in enumerate(found):
        if sound not in CLOSED:
            continue
        # (What touches it gives way; past a silence it keeps its distance.)
        low, high = 0, len(level)
        if i > 0:
            low = found[i - 1][2] + LEAST[is_vowel(found[i - 1][1])]
        if i + 1 < len(found):
            high = found[i + 1][3] - LEAST[is_vowel(found[i + 1][1])]
        moves = [
            m for m in range(-LIPS_MOVE, LIPS_MOVE + 1) if a + m >= low and b + m <= high
        ]
        if not moves:
            continue
        by = min(moves, key=lambda m: (level[a + m : b + m].mean(), abs(m)))
        found[i][2:] = [a + by, b + by]
        if i > 0 and (found[i - 1][3] == a or found[i - 1][3] > a + by):
            found[i - 1][3] = a + by
        if i + 1 < len(found) and (found[i + 1][2] == b or found[i + 1][2] < b + by):
            found[i + 1][2] = b + by


def starts_with_the_voice(found: list, level: np.ndarray):
    """After a silence the model may mark a sound before it is heard, or an M or
    N only once its hum is over: it begins where the voice does. (What is heard
    before any other sound is a breath.)"""
    heard_now = level > VOICE_HEARD * level.max()
    for i, (word, sound, a, b) in enumerate(found):
        before = found[i - 1][3] if i else 0
        if (i and a - before < SILENCE) or sound in START_UNHEARD:
            continue
        if heard_now[a] and sound in HUMS:
            earliest = max(before, a - HUMMED)
            while a > earliest and heard_now[a - 1]:
                a -= 1
        elif sound not in HUMS and heard_now[a:b].any():
            latest = b - LEAST[is_vowel(sound)]
            a = min(a + int(heard_now[a:b].argmax()), latest)
        found[i][2] = a


def pucker_opens_with_the_voice(found: list, level: np.ndarray):
    """The model hears a slow W far into its vowel: the lips open as the voice
    swells, not later."""
    for its, after in zip(found, found[1:]):
        _, sound, a, b = its
        if sound != "W" or b - a <= LONG_W or after[2] != b:
            continue
        both = level[a : after[3]]
        swells = a + int((both > SWOLLEN * both.max()).argmax())
        its[3] = after[2] = min(b, max(swells, a + LONG_W))


def in_frames(level: np.ndarray, lead: float) -> list[float]:
    """How loud it is in each film frame from the first word on."""
    middles = (np.arange(len(level)) + 0.5) * STEP - lead
    frames = (np.arange(math.ceil(middles[-1] * FPS)) + 0.5) / FPS
    return [round(float(it), 2) for it in np.interp(frames, middles, level)]


def stammers(found: list, level: np.ndarray) -> list:
    """What is voiced though no word is there: a false start, a sigh."""
    free = level > STAMMER_HEARD * level.max()
    for _, _, a, b in found:
        free[a:b] = False
    ups = np.flatnonzero(np.diff(np.r_[0, free.astype(int), 0]))
    return [
        [-1, "AH0", int(a), int(b)]
        for a, b in zip(ups[::2], ups[1::2])
        if b - a >= STAMMER_LEAST
    ]


def as_it_was_read(sure: np.ndarray, words: list[str]) -> list:
    """The words' sounds in time, each word in the reading that fits best."""
    way = [readings(word)[0] for word in words]
    score, found = fitted(sure, way)
    for i, word in enumerate(words):
        for other in readings(word)[1:]:
            tried = [*way[:i], other, *way[i + 1 :]]
            better, its = fitted(sure, tried)
            if better > score:
                way, score, found = tried, better, its
    return found


def cried(level: np.ndarray, word: str) -> list:
    """A cry's sounds, end to end over all that is heard of it."""
    loud = np.flatnonzero(level > CRY_HEARD * level.max())
    sounds = readings(word)[0]
    ends = np.linspace(loud[0], loud[-1] + 1, len(sounds) + 1).round().astype(int)
    return [[0, it, int(ends[i]), int(ends[i + 1])] for i, it in enumerate(sounds)]


def aligned(model: Wav2Vec2ForCTC, sound: np.ndarray, words: list[str]):
    if len(words) == 1 and words[0] in CRIES:
        level = level_of(sound, int(len(sound) / RATE / STEP))
        return cried(level, words[0]), level / level.max(), 1.0
    sure = heard(model, sound)
    found = as_it_was_read(sure, words)
    trust = np.mean(
        [np.exp(sure[a:b, HEARS.index(bare(s))]).max() for _, s, a, b in found]
    )
    level = level_of(sound, len(sure))
    lips_at_the_dips(found, level)
    starts_with_the_voice(found, level)
    pucker_opens_with_the_voice(found, level)
    found = sorted(found + stammers(found, level), key=lambda it: it[2])
    return found, level / level.max(), float(trust)


def main():
    if len(sys.argv) not in (3, 4):
        sys.exit(__doc__)
    lines = json.loads(Path(sys.argv[1]).read_text())
    folder = Path(sys.argv[2])
    cached = Path.home() / ".cache/charsiu-en"
    model = model_in(Path(sys.argv[3]) if len(sys.argv) == 4 else cached)
    takes = json.loads((folder / "takes.json").read_text())
    out, doubted = {}, []
    for name, text in sorted(lines.items()):
        words = words_of(text)
        found, level, trust = aligned(model, read(folder / f"{name}.wav"), words)
        lead = takes[name]["lead"]
        if trust < DOUBTED:
            doubted.append(name)
        print(f"{trust:.2f} {name}")
        out[name] = {
            "words": " ".join(words),
            "level": in_frames(level, lead),
            "sounds": [
                [
                    sound,
                    round(a * STEP - lead, 2),
                    round(b * STEP - lead, 2),
                    round(float(level[a:b].max()), 2),
                ]
                for _, sound, a, b in found
            ],
        }
    # A line of the film each: a change to one shows as one.
    rows = ",\n".join(f"  {json.dumps(k)}: {json.dumps(v)}" for k, v in out.items())
    (folder / "sounds.json").write_text("{\n" + rows + "\n}\n")
    print(f"{len(out)} lines" + (f", doubted: {', '.join(doubted)}" if doubted else ""))


if __name__ == "__main__":
    main()
