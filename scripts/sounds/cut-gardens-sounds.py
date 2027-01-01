"""Cut Inkwell Gardens' recorded sounds (story chapter 3) from CC0 files.

Sources, authors and licences: apps/client/src/sounds/CREDITS.md. Download
those files (unchanged) into one folder, unpack each archive there into
x-<its name without the ending>, and run:

    python3 scripts/sounds/cut-gardens-sounds.py <downloads> <out>
"""
import sys

import numpy as np

from sound_cut import SR, Cutter, fade, far, highpass, lowpass, mix, shift, speed

cut = Cutter(sys.argv[1], sys.argv[2])
load, save = cut.load, cut.save
CREATURE = "x-80-CC0-creature-SFX_0"
RPG = "x-80-CC0-RPG-SFX_0"
WATER = "x-water-splash-slime-sfx"
WOOD = "x-100-CC0-wood-metal-SFX"


def knock(n, factor, fall=0.08):
    """One of the wood pack's hits, run at another speed."""
    return fade(speed(load(f"{WOOD}/wood_hit_0{n}.ogg"), factor), 0.0, fall)


def rising(y, semitones):
    """Pitch climbing to `semitones` above its start by the end (a question)."""
    rate = 2 ** (np.linspace(0, semitones, len(y)) / 12)
    at = np.cumsum(rate) - rate[0]
    return np.interp(at[at < len(y) - 1], np.arange(len(y)), y)


# Tidefin's oars: they knock in their locks, dip and pull, twice.
dip = fade(speed(load(f"{WATER}/splash_08.ogg", 0.0, 0.6), 0.7), 0.12, 0.4)
pull = fade(speed(load(f"{WATER}/splash_02.ogg", 0.0, 0.65), 0.6), 0.2, 0.5)
lock = knock(5, 0.9)
save("story-oars", mix((lock, 0.0, 0.5), (dip, 0.1, 0.8), (lock, 1.15, 0.4), (pull, 1.25, 1.0)))
# A copy of Inkpurr, giggling; its panel tunes each voice.
save("story-copy-giggle", fade(shift(load("group_giggling.ogg", 0.1, 1.3), 5), 0.0, 0.25))
# It blows a lantern out.
blown = load("ghostbreath.flac", 1.0, 1.45)
save("story-puff", fade(blown, 0.03, 0.36))
# Duskveil sweeps up out of the hedge.
save("story-whoosh", fade(speed(load("ghostbreath.flac", 0.6, 2.2), 1.7), 0.5, 0.35))
# Its "boo", small and hopeful: lips closed, then the vowel, going up.
vowel = rising(shift(load("oooooooooo.ogg", 0.12, 0.77), 7), 4)
lips = fade(lowpass(vowel[:int(0.07 * SR)], 350), 0.02, 0.01)
save("story-boo", mix((lips, 0.0, 0.5), (fade(vowel, 0.02, 0.3), 0.065, 1.0)))
# A lantern swinging on its handle: a creak, and back.
swing = load(f"{WOOD}/wood_squeak_02.ogg", 0.03, 0.32)
save("story-lantern-creak", mix((fade(speed(swing, 0.62), 0.06, 0.12), 0.0, 1.0), (fade(speed(swing, 0.78), 0.06, 0.14), 0.62, 0.6)))
# Ash knocks on a leaf that was a door: tok, tok, and a rustle.
tok = lowpass(knock(7, 1.35, 0.1), 2400)
rustle = highpass(load("x-qubodup-rustle/rustle/rustle12.flac", 0.05, 0.45), 1500)
save("story-knock-leaves", mix(*[(tok, at, 1.0) for at in (0.0, 0.24)], *[(fade(rustle, 0.02, 0.3), at, 0.5) for at in (0.01, 0.25)]))
# Shadopus peels off the wall: wet, and a pop.
wet = fade(load(f"{WATER}/slime_01.ogg", 0.0, 0.32), 0.0, 0.1)
save("story-wet-pop", mix((wet, 0.0, 0.6), (fade(speed(load("pop1.ogg"), 0.7), 0.0, 0.1), 0.2, 1.0)))
# Wick the lamplighter swallows.
save("story-swallow", fade(load("x-qubodup-bottle-and-drink-sounds/qubodup-bottle-and-drink-sounds/swallow-01.flac"), 0.01, 0.06))
# The teahouse's kettle, simmering under its lid.
save("story-kettle", fade(load("cooking_with_cover_01.ogg", 0.4, 3.0), 0.5, 0.8))
# All of Inkpurr purring: five cats, none quite together. A phone plays
# little under 300 Hz, so what is over it is brought up.
purr = load("cat_purractive_loop.wav", 0.0, 8.0)
herd = mix(*[(speed(purr[int(at * SR):], f)[:int(2.6 * SR)], late, g) for at, f, late, g in ((0.0, 1.0, 0.0, 1.0), (1.4, 1.25, 0.1, 0.9), (2.9, 1.5, 0.2, 0.8), (3.8, 0.85, 0.05, 0.9), (0.7, 1.7, 0.3, 0.6))])
save("story-purrs", fade(mix((herd, 0.0, 0.5), (highpass(herd, 320), 0.0, 1.6)), 0.5, 0.7))
# "Aww", from every copy at once: a tiny creature's call, slow and falling.
call = load("battlecry1.ogg", 0.12, 0.62)
save("story-aww", mix(*[(fade(lowpass(speed(call, f), 2600), 0.08, 0.35), at, g) for at, f, g in ((0.0, 0.5, 1.0), (0.06, 0.57, 0.8), (0.13, 0.45, 0.9), (0.2, 0.64, 0.5))]))
# A small breath out.
save("story-breath", fade(lowpass(load(f"{CREATURE}/breath.ogg", 0.0, 0.55), 4000), 0.04, 0.35))
# The one flame left, up close.
save("story-flame", fade(load("fire-1_0.ogg", 0.5, 2.8), 0.4, 0.6))
# Three copies, gone: pop, pop, pop.
save("story-pops", mix(*[(speed(load(f"pop{n}.ogg"), f), at, g) for n, f, at, g in ((5, 0.9, 0.0, 1.0), (6, 1.1, 0.26, 0.9), (7, 1.3, 0.5, 0.8))]))
# One lantern catching; a panel plays it once for each.
save("story-lantern-catch", fade(load(f"{RPG}/spell_fire_07.ogg", 0.06, 0.55), 0.05, 0.3))
# A crow, far off in the dark, twice: then it has said it.
caw = fade(lowpass(load("crow_caw.wav"), 2400), 0.03, 0.15)
save("story-far-crow", fade(far(mix((speed(caw, 0.9), 0.0, 1.0), (speed(caw, 0.85), 0.95, 0.75)), 0.7, 0.55), 0.0, 0.4))
# In the dark, something small meets something hard.
save("story-tiny-bump", knock(8, 1.9, 0.06))
