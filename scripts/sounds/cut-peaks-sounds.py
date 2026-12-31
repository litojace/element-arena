"""Cut Candlewax Peaks' recorded sounds (story chapter 6) from CC0 files.

Sources, authors and licences: apps/client/src/sounds/CREDITS.md. Download
those files (unchanged) into one folder, unpack each archive there into
x-<its name without the ending>, and run:

    python3 scripts/sounds/cut-peaks-sounds.py <downloads> <out>
"""
import sys

import numpy as np

from sound_cut import SR, Cutter, fade, highpass, lowpass, mix, shift, speed

cut = Cutter(sys.argv[1], sys.argv[2])
load, save = cut.load, cut.save
WOOD = "x-100-CC0-wood-metal-SFX"
LEATHER = "x-weapons-apparel/sfx"


def glide(y, start, end):
    """Run from `start` to `end` times as fast: a pitch that climbs."""
    rate = np.linspace(start, end, int(len(y) / ((start + end) / 2)))
    at = np.cumsum(rate)
    return np.interp(at[at < len(y) - 1], np.arange(len(y)), y)


def tremble(y, hz, depth):
    """Louder and softer `hz` times a second: a flame in the wind."""
    t = np.arange(len(y)) / SR
    return y * (1 - depth / 2 + depth / 2 * np.sin(2 * np.pi * hz * t + np.sin(5 * t)))


def even(y, push):
    """To full level with its sharpest snaps held down, `push` times harder."""
    return np.tanh(y / np.max(np.abs(y)) * push) / np.tanh(push)


# Wind on bare rock: one gust, rising and gone.
save("story-rock-wind", fade(highpass(load("storm_arwen_2022.flac", 64.4, 67.6), 180), 0.8, 1.2))
# Lumiwick's cackle; and from the village, small, off two cliffs.
laugh = speed(load("maniacal_laughter_pack_1.ogg", 4.22, 6.4), 1.25)
save("story-cackle", fade(laugh, 0.0, 0.2))
far = lowpass(highpass(laugh, 500), 1900)
save("story-cackle-far", fade(mix((far, 0.0, 1.0), (far, 0.31, 0.35), (far, 0.67, 0.16)), 0.05, 0.6))
# Auntie Ladle's kettle, starting to sing.
simmer = fade(highpass(load("boiling.wav", 34.0, 36.2), 300), 0.3, 0.4)
whistle = fade(glide(load("steam_whistle.wav", 0.15, 2.0), 1.7, 2.6), 0.5, 0.25)
simmer, whistle = even(simmer, 1), even(whistle, 1)
save("story-kettle-sings", mix((simmer, 0.0, 0.5), (whistle, 0.95, 0.6)))
# Pyranda: one small squeak (a panel plays it higher when it is happy).
save("story-pyranda-squeak", fade(speed(load("mouse-2.wav", 0.3, 0.52), 0.8), 0.03, 0.08))
# Logs settling, as someone hides behind them.
logs = [fade(speed(load(f"{WOOD}/wood_falling_0{n}.ogg"), f), 0.0, 0.1) for n, f in ((5, 0.8), (6, 0.75))]
save("story-logs", mix((logs[0], 0.0, 1.0), (logs[1], 0.62, 0.5)))
# Paper lanterns rustling on their cords.
save("story-paper", fade(load("x-sounds_6/WAV/Paper Sound - 4.wav", 0.6, 1.85), 0.12, 0.35))
# Lumoth's small yawn: a tape run faster, so it is shorter as well as higher.
yawn = speed(load("x-sound/sound/as_d_yawn.wav", 0.05, 2.5), 1.5)
save("story-small-yawn", fade(highpass(yawn, 240), 0.08, 0.5))
# A rocking chair, back and forth.
rock = load("x-tinysized/sfx-cc0/floor-creak-01.wav", 0.0, 0.3)
save("story-chair", mix((fade(rock, 0.01, 0.08), 0.0, 1.0), (fade(speed(rock, 0.82), 0.01, 0.1), 0.62, 0.7)))
# A cold hearth catching: the breath of it, then its first crackle.
breath = fade(speed(highpass(load("dragonflap.wav", 0.05, 1.5), 180), 1.5), 0.12, 0.5)
crackle = even(highpass(load("fire-1.wav", 0.3, 2.5), 200), 4)
save("story-fire-catch", mix((even(breath, 1), 0.0, 1.0), (fade(crackle, 0.4, 0.5), 0.35, 0.8)))
# A door opening on the square.
save("story-door", fade(load("x-qubodup-DoorSet/qubodup-DoorSet/flac/qubodup-DoorOpen03.flac", 0.0, 0.85), 0.0, 0.2))
# A chestnut rolling off, far across the grove.
roll = speed(load("x-qubodup-bowling-roll/qubodup-bowling-roll/qubodup-bowling_roll-nofadeout.ogg", 0.3, 3.9), 2.6)
tap = fade(speed(load(f"{WOOD}/wood_hit_07.ogg"), 1.8), 0.0, 0.05)
roll, tap = even(roll, 1), even(tap, 1)
save("story-nut", lowpass(mix((tap, 0.0, 0.8), (tap, 0.16, 0.4), (fade(roll, 0.05, 0.7), 0.2, 0.7)), 3800))
# A rush of hot air: Lumiwick swings low over your head.
save("story-hot-air", fade(highpass(load("dragonflap.wav", 0.0, 2.2), 180), 0.2, 1.0))
# Its flame, fluttering beside you.
fire = highpass(load("fire.wav", 1.4, 3.6), 260)
save("story-flame-flutters", fade(tremble(fire, 8, 0.75), 0.3, 0.6))
# Three braziers crackling: one fire's body, three fires' snaps.
body = highpass(load("fire.wav", 6.0, 9.2), 150)
snaps = even(highpass(load("fire-1.wav"), 300), 3)
body = even(body, 1)
save("story-fires", fade(mix((body, 0.0, 0.7), (snaps, 0.0, 0.6), (speed(snaps, 1.25), 0.5, 0.45), (speed(snaps, 0.85)[: int(2.2 * SR)], 0.95, 0.4)), 0.35, 0.8))
# A flame sets itself down: a soft touch and a puff.
touch = fade(lowpass(speed(load(f"{LEATHER}/boots-leather-jump-02.wav", 0.12, 0.55), 0.8), 1600), 0.01, 0.2)
hiss = highpass(load("x-steam_hisses/steam hisses - Marker #1.wav", 0.0, 0.85), 900)
puff = fade(lowpass(speed(hiss, 0.9), 2600), 0.08, 0.6)
touch, puff = even(touch, 1), even(puff, 1)
save("story-soft-landing", mix((touch, 0.0, 1.0), (puff, 0.02, 0.3)))
# A knot pulled tight.
save("story-knot", fade(speed(load(f"{LEATHER}/quiver-leather-squeeze-03.wav", 0.0, 0.68), 1.15), 0.05, 0.06))
# The kite's string, creaking under the pull.
save("story-string", fade(speed(load(f"{LEATHER}/quiver-leather-squeeze-06.wav", 0.3, 1.1), 0.85), 0.08, 0.15))
# The whole village cheering, softly, from across the square.
crowd = lowpass(shift(load("crowd_shouting.ogg", 13.0, 15.6), 3), 2400)
save("story-soft-cheer", fade(crowd, 0.7, 1.1))
