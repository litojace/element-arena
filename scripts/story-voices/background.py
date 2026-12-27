"""What sounds behind the voices: a bed of the place, a quiet song, and the
few effects the game has no cue for. All of it is told by background.json;
mix.py lays it under the voices.
"""

import json
from pathlib import Path

import numpy as np
from scipy.signal import butter, fftconvolve, sosfiltfilt

from sound import RATE, decode, faded, loudness, stretched

CLIENT = Path(__file__).parents[2] / "apps/client/src"
#: Where a recipe's "game:" and "song:" files are.
FOLDERS = {"game": CLIENT / "sounds", "song": CLIENT / "music"}


def ramp(length: int) -> np.ndarray:
    """Up from nothing to full, so two crossing ramps keep the same power."""
    return np.sin(np.linspace(0, np.pi / 2, max(length, 1)))


def at_level(sound: np.ndarray, db: float) -> np.ndarray:
    return sound * 10 ** ((db - loudness(sound.mean(1))) / 20)


def panned(sound: np.ndarray, pan: float) -> np.ndarray:
    """-1 is left, 1 is right."""
    angle = (pan + 1) * np.pi / 4
    return sound * np.sqrt(2) * np.array([np.cos(angle), np.sin(angle)])


def room(seconds: float) -> np.ndarray:
    """A soft open space to ring in: noise dying away, without its top."""
    rng = np.random.default_rng(7)
    time = np.arange(int(seconds * RATE)) / RATE
    noise = rng.normal(size=(len(time), 2)) * np.exp(-6.9 * time / seconds)[:, None]
    low = butter(2, [200, 3200], "band", fs=RATE, output="sos")
    noise = sosfiltfilt(low, noise, axis=0)
    return noise / np.sqrt((noise**2).sum(0))


def with_room(sound: np.ndarray, wet: float, seconds=1.6) -> np.ndarray:
    rings = fftconvolve(sound, room(seconds), axes=0)
    rings[: len(sound)] += sound * (1 - wet) / max(wet, 1e-6)
    return rings * wet


def looped(sound: np.ndarray, length: int, over=1.0) -> np.ndarray:
    """Repeated to `length`, each repeat crossing into the next: no seam."""
    cross = int(over * RATE)
    up = ramp(cross)[:, None]
    step = len(sound) - cross
    out = np.zeros((length + len(sound), 2))
    for n, at in enumerate(range(0, length, step)):
        piece = sound.copy()
        if n:
            piece[:cross] *= up
        piece[-cross:] *= up[::-1]
        out[at : at + len(sound)] += piece
    return out[:length]


class Background:
    """One film's background, in its own length and page times."""

    def __init__(self, recipe: Path, sources: Path, film: dict):
        self.recipe = json.loads(recipe.read_text())
        self.sources = sources
        self.length = round(len(film["words"]) / film["fps"] * RATE)
        self.pages: dict[str, float] = {}
        for i, word in enumerate(film["words"]):
            self.pages.setdefault(word["page"], i / film["fps"])

    def read(self, spec: dict) -> np.ndarray:
        folder, _, name = spec["file"].rpartition(":")
        file = FOLDERS.get(folder, self.sources) / name
        sound = decode(file, channels=2)
        sound = sound[
            int(spec.get("from", 0) * RATE) : int(spec.get("to", 1e4) * RATE)
        ]
        if not len(sound):
            raise ValueError(f"{file}: nothing between {spec}")
        if "band" in spec:
            band = butter(2, spec["band"], "band", fs=RATE, output="sos")
            sound = sosfiltfilt(band, sound, axis=0)
        return sound

    def when(self, spec: dict) -> int:
        return round((self.pages[spec["page"]] + spec["at"]) * RATE)

    def between(self, spec: dict) -> np.ndarray:
        """1 while a bed is on, ramping at its start and end."""
        on = np.ones(self.length)
        for edge, sign in (("start", 1), ("end", -1)):
            if edge in spec:
                at, size = self.when(spec[edge]), int(spec[edge]["over"] * RATE)
                time = (np.arange(self.length) - at) / size
                part = time.clip(0, 1) if sign > 0 else 1 - time.clip(0, 1)
                on *= np.sin(part * np.pi / 2)
        return on

    def lay(self, onto: np.ndarray, sound: np.ndarray, at: int):
        """Adds what fits; a tail past the film's end is dropped."""
        skip = max(0, -at)
        piece = sound[skip : skip + self.length - max(0, at)]
        onto[max(0, at) : max(0, at) + len(piece)] += piece

    def music(self) -> np.ndarray:
        spec = self.recipe["music"]
        whole = self.read(spec)
        bar = 4 * 60 / spec["bpm"] * RATE
        cross = int(0.05 * RATE)

        def bars(first, last):
            return whole[int(first * bar) - cross : int(last * bar) + cross].copy()

        # The passage, then its home chord from an earlier bar, met on the beat.
        body, home = bars(*spec["bars"]), bars(*spec["ending"]["bars"])
        up = ramp(2 * cross)[:, None]
        body[-2 * cross :] *= up[::-1]
        home[: 2 * cross] *= up
        song = np.zeros((len(body) + len(home) - 2 * cross, 2))
        song[: len(body)] += body
        song[len(body) - 2 * cross :] += home
        lands = (len(body) - cross) / spec["tempo"]
        song = stretched(song, spec["tempo"])

        size = int(spec["fadeIn"] * RATE)
        song[:size] *= ramp(size)[:, None] ** 2
        fade = np.arange(len(song)) - lands
        fade = (1 - fade / (spec["ending"]["fade"] * RATE)).clip(0, 1)
        song *= (fade**1.5)[:, None]
        # Room for the voices: a gentle dip where words are told apart.
        words = butter(1, [1200, 4000], "band", fs=RATE, output="sos")
        song -= 0.4 * sosfiltfilt(words, song, axis=0)
        song = with_room(at_level(song, spec["db"]), 0.25, 2.2)
        out = np.zeros((self.length, 2))
        self.lay(out, song, self.when(spec["lands"]) - round(lands))
        return out

    def hum(self) -> np.ndarray:
        """The Vale's hum held on: the game's recording drawn out."""
        spec = self.recipe["hum"]
        source = self.read(spec)
        until = self.when(spec["end"]) + int(spec["end"]["over"] * RATE)
        held = stretched(source, 0.95 * len(source) / until)
        out = np.zeros((self.length, 2))
        self.lay(out, held, 0)
        out = at_level(out, spec["db"])
        return out * self.between(spec)[:, None]

    def bed(self) -> np.ndarray:
        out = np.zeros((self.length, 2))
        for spec in self.recipe["beds"]:
            sound = at_level(looped(self.read(spec), self.length), spec["db"])
            out += panned(sound, spec.get("pan", 0)) * self.between(spec)[:, None]
        return out

    def effects(self) -> np.ndarray:
        out = np.zeros((self.length, 2))
        for spec in self.recipe["effects"]:
            sound = self.read(spec)
            if "rate" in spec:
                at = np.arange(0, len(sound) - 1, spec["rate"])
                sound = np.stack(
                    [np.interp(at, np.arange(len(sound)), s) for s in sound.T], 1
                )
            sound = at_level(faded(sound), spec["db"])
            if "room" in spec:
                sound = with_room(sound, spec["room"])
            self.lay(out, panned(sound, spec.get("pan", 0)), self.when(spec))
        return out
