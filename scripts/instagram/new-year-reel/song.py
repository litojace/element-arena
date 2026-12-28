#!/usr/bin/env python3
"""The New Year film's song (owner, 27 Dec: "làm lại nhạc nền khác hợp hơn cho
new year"): "Auld Lang Syne", the traditional Scottish tune (public domain),
arranged here for this film alone and played by recorded instruments.

    apt-get install -y fluidsynth fluid-soundfont-gm
    python3 scripts/instagram/new-year-reel/song.py cues.json party|orchestra|before song.wav

The soundfont is FluidR3 (MIT license, Frank Wen). The tune is laid on the
film's own moments (cues.ts): the first line quietly while the friends light
the fuse, a rise on the dominant as the rocket climbs, and the last line of
the chorus with everyone in, its first beat on BURST; the last chord rings
under the end card. A bar is BAR long, so PULL and BURST both fall on one.

`before` is what plays under the Reel's opening, 73 frames before the film's 0
(opening-sound.py puts it there): the tune's last words, "auld lang syne", as
softly as the first line that follows.

Each part is rendered alone, set to its own level (dB, while it plays), and
summed, so the balance is measured rather than guessed.
"""
import json
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

RATE = 48000
FONT = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
BAR = 1.15
Q = BAR / 4
rng = np.random.default_rng(2027)

NAMES = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def p(name: str) -> int:
    """MIDI number of a note name: C4 is 60, Bb3 is 58."""
    flat = "b" in name[1:]
    return NAMES[name[0]] - flat + 12 * (int(name[-1]) + 1)


# (bar, quarter in the bar, quarters long, note). Bar 0 starts on BURST.
VERSE = [
    (-7, 3, 1, "C4"),
    (-6, 0, 1.5, "F4"), (-6, 1.5, 0.5, "F4"), (-6, 2, 1, "F4"), (-6, 3, 1, "A4"),
    (-5, 0, 1.5, "G4"), (-5, 1.5, 0.5, "F4"), (-5, 2, 1, "G4"), (-5, 3, 1, "A4"),
    (-4, 0, 1.5, "F4"), (-4, 1.5, 0.5, "F4"), (-4, 2, 1, "A4"), (-4, 3, 1, "C5"),
    (-3, 0, 4, "D5"),
]
CHORUS = [
    (-1, 3, 1, "D5"),
    (0, 0, 1.5, "C5"), (0, 1.5, 0.5, "A4"), (0, 2, 1, "A4"), (0, 3, 1, "F4"),
    (1, 0, 1.5, "G4"), (1, 1.5, 0.5, "F4"), (1, 2, 1, "G4"), (1, 3, 1, "A4"),
    (2, 0, 1.5, "F4"), (2, 1.5, 0.5, "D4"), (2, 2, 1, "D4"), (2, 3, 1, "C4"),
    (3, 0, 4, "F4"),
]
# Chords by half bar: (bass, the three or four notes above it).
F, C7 = ("F2", ["F3", "A3", "C4"]), ("C2", ["E3", "Bb3", "C4"])
BB, GM = ("Bb1", ["F3", "Bb3", "D4"]), ("G2", ["F3", "Bb3", "D4"])
CHORDS = {
    -6: (F, F), -5: (C7, C7), -4: (F, F), -3: (BB, BB), -2: (GM, GM), -1: (C7, C7),
    0: (F, F), 1: (C7, C7), 2: (BB, C7), 3: (F, F),
}


class Score:
    def __init__(self, burst: float):
        self.burst = burst
        self.parts = {}

    def part(self, name, program, level, pan=0.0, drums=False, reverb=0.5):
        self.parts[name] = dict(program=program, level=level, pan=pan, drums=drums, reverb=reverb, notes=[])

    def at(self, bar, quarter):
        return self.burst + (bar * 4 + quarter) * Q

    def note(self, part, bar, quarter, long, key, vel=90, loose=True):
        """A person's timing: up to 6 ms off, never on the beat that lands on the burst."""
        t = self.at(bar, quarter)
        if loose and not (bar == 0 and quarter == 0):
            t += float(rng.uniform(-0.006, 0.006))
            vel += int(rng.integers(-5, 6))
        key = p(key) if isinstance(key, str) else key
        self.parts[part]["notes"].append((max(0, t), long * Q, key, int(np.clip(vel, 1, 127))))

    def tune(self, part, line, shift=0, vel=90, legato=0.95):
        for bar, quarter, long, key in line:
            accent = 8 if quarter == 0 else 0
            self.note(part, bar, quarter, long * legato, p(key) + shift, vel + accent)


def varlen(n):
    out = [n & 0x7F]
    while n := n >> 7:
        out.append(n & 0x7F | 0x80)
    return bytes(reversed(out))


def midi(part) -> bytes:
    """One part as a MIDI file whose tick is a millisecond."""
    ch = 9 if part["drums"] else 0
    ev = [(0, 0, bytes([0xB0 | ch, 10, int(64 + 63 * part["pan"])])), (0, 0, bytes([0xB0 | ch, 91, int(127 * part["reverb"])]))]
    ev.append((0, 0, bytes([0xC0 | ch, part["program"]])))
    for t, long, key, vel in part["notes"]:
        ev.append((round(t * 1000), 2, bytes([0x90 | ch, key, vel])))
        ev.append((round((t + long) * 1000), 1, bytes([0x80 | ch, key, 0])))
    ev.sort(key=lambda e: e[:2])
    body, last = b"\x00\xff\x51\x03" + (500000).to_bytes(3, "big"), 0
    for t, _, data in ev:
        body += varlen(t - last) + data
        last = t
    body += varlen(3000) + b"\xff\x2f\x00"
    return b"MThd" + (6).to_bytes(4, "big") + b"\0\0\0\1" + (500).to_bytes(2, "big") + b"MTrk" + len(body).to_bytes(4, "big") + body


def render(part, n, folder: Path, name) -> np.ndarray:
    mid, wav = folder / f"{name}.mid", folder / f"{name}.wav"
    mid.write_bytes(midi(part))
    subprocess.run(["fluidsynth", "-ni", "-q", "-g", "0.4", "-r", str(RATE), "-R", "1", "-C", "0", "-o", "synth.reverb.room-size=0.6",
                    "-o", "synth.reverb.level=0.5", "-O", "s16", "-T", "wav", "-F", str(wav), FONT, str(mid)], check=True, capture_output=True)
    with wave.open(str(wav)) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2) / 32768
    x = np.vstack([x, np.zeros((n, 2))])[:n]
    # Its level while it plays: the RMS of the loudest half of its 50 ms windows.
    k = RATE // 20
    rms = np.sort(np.sqrt((x[: n // k * k] ** 2).reshape(-1, k * 2).mean(1)))[::-1]
    rms = rms[rms > 1e-4]
    now = np.sqrt((rms[: max(1, len(rms) // 2)] ** 2).mean())
    return x * 10 ** (part["level"] / 20) / now


OPENS = 73 / 30


def before(s: Score):
    """The tune's last words on the music box, over IV, V and home."""
    s.part("music box", 10, -17.5, 0.1, reverb=0.7)
    s.part("harp", 46, -22, -0.35, reverb=0.7)
    s.part("warm strings", 48, -25.5, 0.2, reverb=0.7)
    s.tune("music box", [(-9, 1.5, 0.5, "D4"), (-9, 2, 1, "D4"), (-9, 3, 1, "C4"), (-8, 0, 3, "F4")], 12, 84, 1.4)
    s.tune("music box", [(-8, 2, 1, "A4"), (-8, 3, 1, "C5"), (-7, 0, 2, "A4")], 12, 66, 1.4)
    for quarter, key in [(1.25, "Bb2"), (1.75, "F3"), (2, "Bb3"), (2.5, "D4"), (3, "C3"), (3.5, "Bb3")]:
        s.note("harp", -9, quarter, 1.2, key, 72)
    for i, key in enumerate(["F3", "C4", "F4", "A4", "C5", "A4", "F4", "C4"]):
        s.note("harp", -8, i / 2, 1.5, key, 72 if i == 0 else 64)
    s.note("harp", -7, 0, 2, "F3", 68)
    for key in F[1]:
        s.note("warm strings", -8, 0, 7, key, 60)


KICK, SNARE, CLAP, HAT, OPEN, CRASH, TAMB, RIDE = 36, 38, 39, 42, 46, 49, 54, 51


def common(s: Score):
    """What both arrangements share: the quiet first line, the rise, the bells."""
    s.part("music box", 10, -17.5, 0.1, reverb=0.7)
    s.part("harp", 46, -22, -0.35, reverb=0.7)
    s.part("warm strings", 48, -25.5, 0.2, reverb=0.7)
    s.tune("music box", VERSE, 12, 88, 1.4)
    for bar in range(-6, -2):
        root, notes = CHORDS[bar][0]
        walk = [p(root) + 12, *[p(x) for x in notes]]
        for i, j in enumerate([0, 1, 2, 3, 2, 3, 2, 1]):
            s.note("harp", bar, i / 2, 1.5, walk[j] + (12 if j else 0), 74 + (8 if i == 0 else 0))
    # A breath of harp before the tune's own pickup, so the film doesn't open bare.
    for q, key in [(1.75, "F3"), (2.25, "C4"), (2.75, "F4")]:
        s.note("harp", -7, q, 2, key, 70)
    for bar in range(-5, 0):
        for key in CHORDS[bar][0][1]:
            s.note("warm strings", bar, 0, 4, key, 62 + 14 * max(0, bar + 3))
    # The climb: a scale up from the dominant to the tune's own pickup.
    s.part("climb", 48, -19, 0.0, reverb=0.6)
    run = ["C4", "D4", "E4", "F4", "G4", "A4", "Bb4", "C5"]
    for i, key in enumerate(run):
        s.note("climb", -2, i, 1.05, key, 76 + 4 * i)
        s.note("climb", -2, i, 1.05, p(key) + 12, 66 + 5 * i)
    s.part("roll", 0, -29, drums=True, reverb=0.5)
    for i in range(28):
        s.note("roll", -2, 1 + i / 4, 0.25, SNARE, 24 + int(2.4 * i))
    s.part("timpani", 47, -18.5, 0.0, reverb=0.6)
    for i in range(12):
        s.note("timpani", -1, 1 + i / 4, 0.3, "C3", 40 + 4 * i)
    # Glissando into the burst.
    s.part("gliss", 46, -25, -0.2, reverb=0.7)
    scale = [p(x) + 12 * o for o in range(3) for x in ["F4", "G4", "A4", "Bb4", "C5", "D5", "E5"]]
    for i, key in enumerate(scale):
        s.note("gliss", -1, 2.25 + 1.7 * i / len(scale), 2, key, 60 + 2 * i, loose=False)
    s.part("bells", 14, -23, 0.15, reverb=0.8)
    s.part("glockenspiel", 9, -25, 0.3, reverb=0.7)
    s.tune("glockenspiel", CHORUS, 24, 92, 1.5)
    s.part("crash", 0, -23, drums=True, reverb=0.6)
    s.note("crash", 0, 0, 6, CRASH, 112)
    s.note("crash", 3, 0, 6, CRASH, 96)


def orchestra(s: Score):
    """Bright and grand: strings and brass sing the chorus, bells over them."""
    common(s)
    for bar, key in [(0, "F4"), (0.5, "C5"), (1, "C5"), (1.5, "G4"), (2, "Bb4"), (2.5, "C5"), (3, "F4")]:
        s.note("bells", int(bar), 4 * (bar % 1), 4, key, 96)
    s.part("violins", 48, -18, -0.25, reverb=0.6)
    s.tune("violins", CHORUS, 12, 104, 1.0)
    s.tune("violins", CHORUS, 0, 96, 1.0)
    s.part("trumpets", 56, -20, 0.2, reverb=0.55)
    s.tune("trumpets", CHORUS, 0, 98, 0.92)
    s.part("horns", 60, -23, -0.15, reverb=0.6)
    s.part("low strings", 48, -18, 0.25, reverb=0.5)
    s.part("choir", 52, -25, 0.0, reverb=0.8)
    s.part("snare", 0, -27, drums=True, reverb=0.4)
    for bar in range(0, 4):
        for half in (0, 1):
            if bar == 3 and half:
                continue
            root, notes = CHORDS[bar][half]
            long = 4 if bar == 3 else 2
            for key in notes:
                s.note("horns", bar, half * 2, long, key, 92)
                s.note("choir", bar, half * 2, long, p(key) + 12, 84)
            s.note("low strings", bar, half * 2, long, p(root) + 12, 100)
            s.note("low strings", bar, half * 2, long, root, 100)
            s.note("timpani", bar, half * 2, 1.5, p(root) + (12 if p(root) < 41 else 0), 104 if half == 0 else 84)
        if bar < 3:
            for q, v in [(0, 84), (1, 56), (1.5, 50), (2, 78), (3, 60), (3.25, 48), (3.5, 60)]:
                s.note("snare", bar, q, 0.3, SNARE, v)


def party(s: Score):
    """A cozy party: piano, claps, a round bass and trumpets, easy to bob to."""
    common(s)
    s.part("piano", 0, -19, -0.1, reverb=0.35)
    s.part("trumpets", 61, -19, 0.2, reverb=0.45)
    s.part("violins", 48, -22, -0.3, reverb=0.55)
    s.part("bass", 33, -14.5, 0.0, reverb=0.1)
    s.part("ukulele", 24, -25, 0.4, reverb=0.3)
    s.part("kick", 0, -16, drums=True, reverb=0.15)
    s.part("claps", 0, -23, drums=True, reverb=0.4)
    s.part("shaker", 0, -31, drums=True, reverb=0.3)
    s.tune("trumpets", CHORUS, 0, 100, 0.85)
    s.tune("violins", CHORUS, 12, 98, 1.0)
    s.note("bells", 0, 0, 4, "F4", 96)
    s.note("bells", 3, 0, 4, "F4", 96)
    # The beat comes in softly with the first line, on the off-beats only.
    for bar in range(-6, -2):
        for q in (1, 3):
            s.note("ukulele", bar, q, 0.5, CHORDS[bar][0][1][0], 60)
            s.note("ukulele", bar, q + 0.03, 0.5, CHORDS[bar][0][1][1], 60)
            s.note("ukulele", bar, q + 0.06, 0.5, CHORDS[bar][0][1][2], 60)
    for bar in range(0, 4):
        for half in (0, 1):
            if bar == 3 and half:
                continue
            root, notes = CHORDS[bar][half]
            last = bar == 3
            for key in notes:
                s.note("piano", bar, half * 2, 4 if last else 0.9, p(key) + 12, 96)
                if not last:
                    s.note("piano", bar, half * 2 + 1, 0.6, p(key) + 12, 78)
                    s.note("ukulele", bar, half * 2 + 1, 0.5, p(key) + 12, 84)
            low = p(root) + (12 if p(root) < 34 else 0)
            s.note("bass", bar, half * 2, 4 if last else 1.4, low, 104)
            if not last:
                s.note("bass", bar, half * 2 + 1.5, 0.45, low, 84)
            s.note("kick", bar, half * 2, 0.5, KICK, 108)
        if bar < 3:
            for q in (1, 3):
                s.note("claps", bar, q, 0.5, CLAP, 100)
            for i in range(8):
                s.note("shaker", bar, i / 2, 0.3, TAMB, 78 if i % 2 else 52)
    s.note("claps", 3, 0, 0.5, CLAP, 100)


def main():
    cues = json.loads(Path(sys.argv[1]).read_text())
    n = int(round(cues["LENGTH"] * RATE))
    s = Score(cues["BURST"])
    if sys.argv[2] == "before":
        s, n = Score(cues["BURST"] + OPENS), int((OPENS + 2.5) * RATE)
    {"party": party, "orchestra": orchestra, "before": before}[sys.argv[2]](s)
    mix = np.zeros((n, 2))
    with tempfile.TemporaryDirectory() as tmp:
        for name, part in s.parts.items():
            mix += render(part, n, Path(tmp), name.replace(" ", "-"))
    # Clear the rumble, then round the peaks off softly rather than clip them.
    f = np.fft.rfftfreq(n, 1 / RATE)
    mix = np.fft.irfft(np.fft.rfft(mix, axis=0) * (1 / np.sqrt(1 + (35 / np.maximum(f, 1)) ** 4))[:, None], n, axis=0)
    mix = np.tanh(mix * 1.1) / 1.1
    with wave.open(sys.argv[3], "wb") as w:
        w.setnchannels(2), w.setsampwidth(2), w.setframerate(RATE)
        w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())


if __name__ == "__main__":
    main()
