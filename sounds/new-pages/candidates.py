"""Chapter 7's new pages: two candidates for each new sound, and the owner's
listening file (story order, the game's levels, 0.7 s apart).

    python3 candidates.py <repo> <downloads> <out>

<downloads> is laid out as for the repo's scripts/sounds/cut-coilworks-sounds.py.
Each candidate is as loud, through a phone speaker's range (300 Hz to 9 kHz,
its loudest 50 ms), as a sound of the chapter the owner has approved, give or
take the dB written beside it. The chosen ones move into that script."""
import glob
import os
import re
import subprocess
import sys

import numpy as np

REPO, DOWNLOADS, OUT = sys.argv[1:4]
sys.path.insert(0, f"{REPO}/scripts/sounds")
from sound_cut import SR, Cutter, fade, highpass, lowpass, mix, speed  # noqa: E402

load = Cutter(DOWNLOADS, OUT).load
SOUNDS = f"{REPO}/apps/client/src/sounds"
WOOD, DRUMS = "x-100-CC0-wood-metal-SFX", "x-52_cc0_drums_and_synths_"
#: What the chapter's first listening file was lifted by: the same here.
LIFT_DB = 10.9


def peak(y):
    return y / np.max(np.abs(y))


def phone_db(y):
    """The loudest 50 ms, as a phone's speaker plays it."""
    y = lowpass(highpass(np.concatenate([y, np.zeros(SR // 10)]), 300), 9000)
    n = SR // 20
    power = np.convolve(y**2, np.ones(n) / n, "valid")
    return 10 * np.log10(power.max() + 1e-12)


def gains():
    out = {}
    for path in glob.glob(f"{SOUNDS}/files/*.ts"):
        found = re.findall(r'"([\w-]+)": \{ url: \w+, gain: ([\d.]+)', open(path).read())
        out.update({name: float(gain) for name, gain in found})
    return out


GAINS = gains()


def shipped(name, volume=1.0):
    """A sound of the game's, at its own level."""
    raw = subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-i", f"{SOUNDS}/{name}.m4a", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True, check=True,
    ).stdout
    return np.frombuffer(raw, np.float32).astype(float) * GAINS[name] * volume


def at_level(y, like, offset_db):
    """As loud on a phone as the shipped sound `like`, plus `offset_db`."""
    y = peak(y - np.mean(y))
    return y * 10 ** ((phone_db(shipped(like)) + offset_db - phone_db(y)) / 20)


SPARK = highpass(load("spark.wav", 0.1, 0.33), 900)

# The surge along the ground, before the Echoes wake.
surge_a = fade(load("charge.wav", 2.5, 4.1), 0.5, 0.25)
surge_b = fade(speed(load("snaploop.wav", 0.05, 1.4), 1.1), 0.25, 0.4)
# The pole on the wire: a snap, then the tram's power coming up.
snap = fade(speed(SPARK, 0.8), 0.0, 0.05)
wire_a = mix((peak(snap), 0.0, 0.9), (peak(fade(load("powerup.wav", 0.05, 1.3), 0.05, 0.5)), 0.12, 0.8))
breaker = fade(load("x-Circuit Breaker/switch on.wav", 0.47, 0.7), 0.0, 0.1)
wire_b = mix((peak(breaker), 0.0, 1.0), (peak(snap), 0.05, 0.5), (peak(fade(shipped("story-current")[int(0.4 * SR):int(1.7 * SR)], 0.15, 0.6)), 0.1, 0.35))
# SPROING: Voltkit flies off the tail.
sproing_a = fade(speed(load("x-door_springs/door springs/door spring - Region #2.wav", 0.12, 1.8), 1.15), 0.0, 0.5)
spring = fade(load(f"{WOOD}/metal_spring_01.ogg", 0.02, 0.4), 0.0, 0.2)
sproing_b = mix((peak(fade(speed(load("boing.flac", 0.0, 1.9), 1.35), 0.0, 0.7)), 0.0, 1.0), (peak(spring), 0.0, 0.35))
# The band's one clean chord.
drum = lambda name, end: peak(fade(load(f"{DRUMS}/{name}.ogg", 0.0, end), 0.0, end * 0.6))
# (The approved story-guitar is three strums in a row: this is its last alone.)
chord = peak(fade(load("guitar-1.wav", 1.395, 2.62), 0.012, 0.6))
one_a = mix((chord, 0.0, 1.0), (drum("kick0", 0.35), 0.0, 0.7), (drum("snare0", 0.3), 0.0, 0.3), (drum("cymbal0", 0.65), 0.0, 0.25))
one_b = chord
# The ball of lightning: thrown, then caught.
swish = peak(speed(load("x-swishes/swishes/swish-9.wav"), 0.55))
crackle = peak(fade(lowpass(load("continuousspark.wav"), 6000), 0.03, 0.12))
throw_a = mix((swish, 0.0, 1.0), (crackle, 0.06, 0.35))
throw_b = fade(speed(load("teleport_1.wav", 0.0, 0.6), 1.4), 0.02, 0.25)
catch_a = fade(load("hit.wav", 0.0, 0.7), 0.0, 0.5)
catch_b = mix((peak(load("bung_01.mp3", 0.0, 0.25)), 0.0, 1.0), (peak(SPARK), 0.02, 0.4))
# The stair's lights, one flight at a time.
lamp_a = breaker
lamp_b = fade(load("lightclunk1.wav", 0.19, 0.36), 0.0, 0.08)

#: (page, what, A, B, as loud as, dB beside it)
NEW = [
    ("surge-coming", "surge: a line of light on the ground", surge_a, surge_b, "story-buzz", -4),
    ("back-on-the-wire", "the pole on the wire, the lamps come up", wire_a, wire_b, "story-power-down", 0),
    ("sproing", "SPROING: Voltkit flies off the tail", sproing_a, sproing_b, "story-clang", 0),
    ("one-chord", "the band's one clean chord", one_a, one_b, "story-guitar", 1),
    ("catch", "the ball of lightning, thrown", throw_a, throw_b, "story-whoosh", -3),
    ("catch", "the ball of lightning, caught", catch_a, catch_b, "story-clang", -5),
    ("the-climb", "a flight of the stair lights up", lamp_a, lamp_b, "story-lever", -5),
]


def times(y, starts):
    return mix(*[(y, at, 1.0) for at in starts])


def main():
    singles, by_name = [], {}
    for page, what, a, b, like, offset in NEW:
        for choice, y in (("A", a), ("B", b)):
            y = at_level(y, like, offset)
            by_name[what, choice] = y
            singles.append((page, f"{choice}  {what}", y))
    moments = []
    for choice in "AB":
        throw = by_name["the ball of lightning, thrown", choice]
        caught = by_name["the ball of lightning, caught", choice]
        lamp = by_name["a flight of the stair lights up", choice]
        moments += [
            ("catch", f"{choice}  thrown and caught, twice", mix(*[(throw, t, 1.0) for t in (0, 1.6)], *[(caught, t + 0.7, 1.0) for t in (0, 1.6)])),
            ("the-climb", f"{choice}  the lever, then four flights", mix((shipped("story-lever"), 0, 1.0), (times(lamp, (0, 0.4, 0.8, 1.2)), 0.8, 1.0))),
        ]
    for what, y in (
        ("A  the approved chord (three strums), and itself a second late", shipped("story-guitar")),
        ("B  one strum, and itself a second late", at_level(chord, "story-guitar", 0)),
    ):
        moments.append(("off-beat", what, mix((y, 0, 1.0), (y, 1.0, 0.9))))
    moments.sort(key=lambda row: ("off-beat", "catch", "the-climb").index(row[0]))
    for name, rows in (("new-sounds", singles), ("new-moments", moments)):
        write(name, rows)
        clips(name, rows)


def clips(name, rows):
    """Each sound of a listening file as a file of its own, at the same level."""
    os.makedirs(f"{OUT}/clips", exist_ok=True)
    for page, what, y in rows:
        slug = re.sub(r"[^a-z0-9]+", "-", f"{page} {what}".lower()).strip("-")[:60]
        encode(y * 10 ** (LIFT_DB / 20), f"{OUT}/clips/{name}-{slug}.mp3")
        print(f"  {slug}: {len(y) / SR:.2f} s")


def encode(y, path):
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "160k", path],
        input=y.astype(np.float32).tobytes(), check=True,
    )


def write(name, rows):
    parts, listing, t = [], [], 0.0
    for page, what, y in rows:
        listing.append(f"{t:5.1f} s  {page:17s} {what}")
        parts += [y, np.zeros(int(0.7 * SR))]
        t += len(y) / SR + 0.7
    out = np.concatenate(parts) * 10 ** (LIFT_DB / 20)
    print(name, f"{len(out) / SR:.1f} s, peak {np.abs(out).max():.2f}")
    if np.abs(out).max() >= 1:
        raise ValueError(f"{name}: clips at the shared lift")
    encode(out, f"{OUT}/{name}.mp3")
    print("\n".join(listing))


main()
