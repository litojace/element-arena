"""Write a piece as notes, render it with a free orchestra, and cut it to loop.

The orchestra is MuseScore_General (MIT; parts CC0 or public domain), from
Debian's musescore-general-soundfont-lossless, played by FluidSynth: no cost,
and commercial use is allowed.
"""
import random
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import pretty_midi

FONT = "/usr/share/sounds/sf2/MuseScore_General_Full.sf2"
RATE = 48000
#: General MIDI programs, by the names the scores use.
GUITAR, KALIMBA, PIZZICATO, MARIMBA, STRINGS, CELESTA, TAIKO = (
    24, 108, 45, 12, 48, 8, 116)


def pitch(name):
    """"C5" or "F#4" as a MIDI number."""
    return pretty_midi.note_name_to_number(name)


class Part:
    """One instrument's notes, in bars and beats (both from 0)."""

    def __init__(self, program, level, pan=0.0, loose=0.008, seed=1):
        self.program, self.level, self.pan, self.loose = program, level, pan, loose
        self.random = random.Random(seed)
        self.notes = []

    def play(self, bar, beat, names, beats, force=80):
        for i, name in enumerate(names.split()):
            self.notes.append((bar, beat, pitch(name), beats, force, i))


def render(parts, bars, beats_a_bar, bpm, ring_bars=2):
    """The parts as stereo samples: `bars` that loop, their last notes ringing
    into the first (what sounds past the end is laid over the start)."""
    beat = 60 / bpm
    total = np.zeros((int(round(bars * beats_a_bar * beat * RATE)), 2))
    for part in parts:
        midi = pretty_midi.PrettyMIDI(initial_tempo=bpm, resolution=960)
        voice = pretty_midi.Instrument(part.program)
        for bar, at, note, beats, force, i in part.notes:
            # Nobody plays like a machine: a little off the beat, a chord
            # rolled from its lowest note, no two notes as strong.
            start = (bar * beats_a_bar + at) * beat + 0.02
            start += part.random.uniform(-part.loose, part.loose) + 0.012 * i
            loud = int(max(1, min(127, force + part.random.uniform(-6, 6))))
            voice.notes.append(pretty_midi.Note(loud, note, start, start + beats * beat))
        let_go(voice.notes)
        midi.instruments.append(voice)
        total += wrapped(play(midi, (bars + ring_bars) * beats_a_bar * beat), len(total)) * placed(part)
    return total


def let_go(notes):
    """A note played again lets go of itself first: ending a moment after the
    new one starts, it would silence that instead (half a second of nothing
    in chapter 1's tune, 31 Dec)."""
    sounding = {}
    for note in sorted(notes, key=lambda n: n.start):
        before = sounding.get(note.pitch)
        if before and before.end > note.start - 0.005:
            before.end = max(before.start + 0.01, note.start - 0.005)
        sounding[note.pitch] = note


def placed(part):
    angle = (part.pan + 1) * np.pi / 4
    return np.array([np.cos(angle), np.sin(angle)]) * np.sqrt(2) * 10 ** (part.level / 20)


def wrapped(x, length):
    out = x[:length].copy()
    tail = x[length : 2 * length]
    out[: len(tail)] += tail
    return out


def play(midi, seconds):
    with tempfile.TemporaryDirectory() as folder:
        mid, wav = Path(folder) / "a.mid", Path(folder) / "a.raw"
        midi.write(str(mid))
        subprocess.run(
            ["fluidsynth", "-ni", "-q", "-F", str(wav), "-T", "raw", "-O", "s16", "-r", str(RATE),
             "-g", "0.6", "-o", "synth.reverb.room-size=0.45", "-o", "synth.reverb.level=0.35",
             "-o", "synth.chorus.active=0", FONT, str(mid)], check=True, capture_output=True)
        x = np.frombuffer(wav.read_bytes(), "<i2").reshape(-1, 2) / 32768
    n = int(round(seconds * RATE))
    return np.pad(x[:n], ((0, max(0, n - len(x))), (0, 0)))
