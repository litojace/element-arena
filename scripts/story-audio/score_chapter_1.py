"""Stonewool Vale: the story's melody on a guitar and a kalimba, twice over.

    python3 scripts/story-audio/score_chapter_1.py <folder>

Two versions of one length and one bar line, so a page can change from one to
the other at any bar: `calm`, with the tune in it, and `trouble`, low and
without it. Every bar's first beat of the tune is one Keeper's note, DO to TI;
the eighth bar is left empty, and the high DO (C6) is nowhere in the piece
(checked below): that is the finale's.
"""
import sys
from pathlib import Path

import soundfile

from score_kit import (CELESTA, GUITAR, KALIMBA, MARIMBA, PIZZICATO, RATE, STRINGS,
                       TAIKO, Part, pitch, render)

BPM, BEATS, BARS = 84, 3, 32

#: What each chord's arpeggio plays: its bass, then up.
CHORDS = {
    "C": "C3 G3 E4 C4", "G": "G2 D3 B3 D4", "Am": "A2 E3 C4 A3", "F": "F2 C3 A3 C4",
    "C/E": "E3 G3 C4 G3", "Em": "E3 B3 G4 E4", "Dm": "D3 A3 F4 D4", "G/B": "B2 G3 D4 G3",
    "F/A": "A2 C3 F3 A3",
}
#: The tune's harmony, then eight bars that answer it, twice.
CALM = ("C G/B Am F C/E F/A G G  Am Em F C/E Dm Am F G "
        "C G/B Am F C/E F/A G G  Am F C/E G Am F Dm G").split()
#: The tune: (bar, [(note, beats)]). Its second time it steps between.
TUNE = [("C5", 2), ("E5", 1)], [("D5", 2), ("C5", 1)], [("E5", 2), ("G5", 1)], [("F5", 2), ("E5", 1)], \
       [("G5", 2), ("E5", 1)], [("A5", 2), ("G5", 1)], [("B5", 3)]
AGAIN = [("C5", 1.5), ("D5", .5), ("E5", 1)], [("D5", 1.5), ("B4", .5), ("C5", 1)], \
        [("E5", 1.5), ("F5", .5), ("G5", 1)], [("F5", 1.5), ("G5", .5), ("E5", 1)], \
        [("G5", 1.5), ("A5", .5), ("E5", 1)], [("A5", 1.5), ("B5", .5), ("G5", 1)], [("B5", 3)]


def calm():
    guitar = Part(GUITAR, -4, pan=-0.25, seed=2)
    lead = Part(GUITAR, -1, pan=0.1, seed=3)
    thumb = Part(KALIMBA, -3, pan=0.25, seed=4)
    pluck = Part(PIZZICATO, -3, pan=-0.05, seed=5)
    strings = Part(STRINGS, -5, pan=0, loose=0.02, seed=6)
    for bar, chord in enumerate(CALM):
        low, mid, top, back = CHORDS[chord].split()
        rests = bar % 8 == 7
        # An easy rocking: long, short, short; the empty bar only rings.
        guitar.play(bar, 0, low, 3, 74)
        if rests:
            continue
        guitar.play(bar, 1, mid, 2, 58)
        guitar.play(bar, 1.5, top, 1.5, 54)
        guitar.play(bar, 2, back, 1, 60)
        if bar % 2:
            guitar.play(bar, 2.5, top, 0.5, 48)
        if bar < 7 or bar >= 16:
            pluck.play(bar, 0, f"{low} {back}", 0.6, 70)
            pluck.play(bar, 2, mid, 0.4, 48)
        if 16 <= bar < 23:
            strings.play(bar, 0, f"{mid} {back}", 3, 40)
    for first, phrase in ((0, TUNE), (16, AGAIN)):
        for i, notes in enumerate(phrase):
            at = 0
            for name, beats in notes:
                # (A guitar's high strings die away sooner: they climb.)
                climb = (pitch(name) - pitch("C5")) * 2.8
                lead.play(first + i, at, name, beats + 0.3, (84 if at == 0 else 70) + climb)
                thumb.play(first + i, at, name, beats, (74 if at == 0 else 60) + climb)
                at += beats
        # TI hangs over the empty bar: held, where a pluck would be gone.
        strings.play(first + 6, 0, "B5", 5.2, 62)
    # Between the two: short answers, then only the guitar.
    for bar, at, names in ((10, 1, "A4 C5 E5"), (12, 1, "F4 A4 D5"), (14, 0, "E5 D5 C5"),
                           (24, 0, "E5 - G5"), (25, 0, "F5 - E5"), (28, 1, "E5 D5 C5"), (30, 0, "D5 E5 F5")):
        for i, name in enumerate(names.split()):
            if name != "-":
                thumb.play(bar, at + i * (0.5 if at else 1), name, 1.5, 84)
    return [guitar, lead, thumb, pluck, strings]


def trouble():
    pluck = Part(PIZZICATO, -5, pan=-0.15, seed=11)
    wood = Part(MARIMBA, -9, pan=0.2, seed=12)
    drum = Part(TAIKO, -16, pan=0, seed=13)
    bell = Part(CELESTA, -17, pan=0.35, seed=14)
    # Four bars that go nowhere: they lean on MI and FA and never on DO.
    for bar in range(BARS):
        low, high = (("A3", "A4"), ("A3", "A4"), ("F3", "F4"), ("E3", "E4"))[bar % 4]
        pluck.play(bar, 0, f"{low} {high}", 0.5, 82)
        wood.play(bar, 0.5, "E4", 0.4, 60)
        wood.play(bar, 1, "C5" if bar % 4 < 2 else "A4", 0.4, 66)
        wood.play(bar, 1.5, "B4", 0.4, 58)
        pluck.play(bar, 2, "E4", 0.4, 62)
        wood.play(bar, 2.5, "B4" if bar % 2 else "C5", 0.4, 54)
        if bar % 2 == 0:
            drum.play(bar, 0, "C3", 1, 60)
        if bar % 4 == 3:
            bell.play(bar, 1, "F5 E5", 2, 54)
    return [pluck, wood, drum, bell]


def main(folder):
    out = Path(folder)
    out.mkdir(parents=True, exist_ok=True)
    for name, parts in (("calm", calm()), ("trouble", trouble())):
        for part in parts:
            assert all(n[2] < pitch("C6") for n in part.notes), f"{name}: the high DO is the finale's"
            assert all(n[2] % 12 in (0, 2, 4, 5, 7, 9, 11) for n in part.notes), f"{name}: off the seven notes"
        soundfile.write(out / f"chapter-1-{name}.wav", render(parts, BARS, BEATS, BPM), RATE, subtype="FLOAT")


if __name__ == "__main__":
    main(*sys.argv[1:])
