"""Cut the story's recorded sounds (apps/client/src/sounds/) from CC0 files:
the comic screen's, chapter 1's opening and the stars.

Sources, authors and licences: apps/client/src/sounds/CREDITS.md. Download
those files (unchanged) into one folder, unpack each archive there into
x-<its name without the ending>, and run:

    python3 scripts/sounds/cut-story-sounds.py <downloads> <out>

Then set their levels with scripts/sounds/measure.spec.ts."""
import sys

import numpy as np
from sound_cut import SR, Cutter, fade, highpass, lowpass, mix, shift, speed

cut = Cutter(sys.argv[1], sys.argv[2])
load, save = cut.load, cut.save


def with_overtones(voice):
    """The hummed note with its own overtones brought up: the same voice an
    octave, a twelfth and two octaves higher. The recording is nearly all
    214 Hz, which a phone's speaker hardly plays."""
    return mix(
        (voice, 0, 1),
        (shift(voice, 12), 0, 0.7),
        (shift(voice, 19.02), 0, 0.32),
        (shift(voice, 24), 0, 0.2),
    )


# The Vale's hum: a hummed note, a copy a little flat under it, so it beats.
hum = with_overtones(load("ghostly_humming.ogg", 35.48, 37.08))
save("story-hum", fade(mix((hum, 0, 1), (shift(hum, -0.35), 0, 0.7)), 0.45, 0.5))
# The sour note: the same hum, read ever slower, so it bends 90 cents flat.
sour = with_overtones(load("ghostly_humming.ogg", 35.48, 36.68))
bend = 2 ** (-0.9 * np.linspace(0, 1, int(1.02 * SR)) / 12)
save("story-sour", fade(np.interp(np.cumsum(bend), np.arange(len(sour)), sour), 0.04, 0.35))
# A breeze across the road.
save("story-breeze", fade(load("short wind sound.wav", 0.0, 1.9), 0.4, 0.6))
# A long, comfortable snore: in, then out.
save("story-snore", fade(load("x-actions/Actions/Sleep Snorf.wav", 0.25, 2.14), 0.05, 0.25))
# The ground bursts open: a deep thump, and earth and rock cracking over it
# (a phone's speaker plays the crack, not the thump).
BREAKING = "x-sfx_breaking_and_falling"
thump = fade(load("Chunky Explosion.mp3", 0.0, 1.3), 0.0, 0.7)
crack = fade(load(f"{BREAKING}/bfh1_rock_breaking_01.ogg", 0.0, 0.6), 0.0, 0.3)
crumble = fade(load(f"{BREAKING}/bfh1_rock_breaking_03.ogg", 0.0, 0.9), 0.0, 0.4)
save("story-burst", mix((thump, 0, 1), (crack, 0.01, 1.7), (crumble, 0.06, 1)))
# Dirt pattering down.
save("story-patter", fade(load(f"{BREAKING}/bfh1_rock_falling_01.ogg"), 0.0, 0.25))
# A panel comes in: a page turned.
save("story-turn", fade(load("x-RPGsounds_Kenney/OGG/bookFlip3.ogg"), 0.0, 0.05))
# A small plop.
save("story-pop", fade(load("x-100-CC0-SFX_0/plop_01.ogg", 0.0, 0.16), 0.0, 0.06))
# A speech bubble comes in: a tok on wood, dry and short, without its thump
# or its edge (the owner, 1 Jan, of six: "Chọn số 2"). Three takes, a little
# apart in pitch. Each starts 5 ms in, past the ramp every sound is saved with.
WOOD = load("x-100-CC0-wood-metal-SFX/wood_hit_07.ogg")
for i, pitch in enumerate([1.25, 1.34, 1.17], 1):
    tok = lowpass(highpass(speed(WOOD, pitch), 220), 3200)
    hit = int(np.argmax(np.abs(tok) > 0.12 * np.abs(tok).max()))
    start = max(0, hit - int(0.005 * SR))
    save(f"story-bubble-tok-{i}", fade(tok[start : start + int(0.122 * SR)], 0.002, 0.06))
# The stars: a bell, sped up to C6, E6 and G6 (its own note is C4, 266 Hz, measured).
bell = load("x-ding_-_starninjas/ding.1.ogg", 0.12, 2.4)
F0 = 266.35


def ting(hz, length=0.9):
    return fade(speed(bell, hz / F0)[: int(length * SR)], 0.0, 0.25)


for i, hz in enumerate([1046.5, 1318.5, 1568.0], 1):
    save(f"star-{i}", ting(hz))
# All three: the tings' bell runs C, E, G and the octave (C7).
# The octave rings longer: the C6 ting shifted up (a sped-up C7 would last 0.3 s).
top = fade(shift(ting(1046.5, 1.2), 12.0), 0.0, 0.4)
save("stars-all", mix((ting(1046.5), 0, 0.8), (ting(1318.5), 0.07, 0.8), (ting(1568.0), 0.14, 0.8), (top, 0.21, 1)))
# A star flies in: a swish.
save("star-fly", fade(load("x-swishes/swishes/swish-9.wav"), 0.0, 0.05))
