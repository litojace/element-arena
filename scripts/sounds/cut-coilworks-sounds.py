"""Cut Coilworks' recorded sounds (story chapter 7) from CC0 files.

Sources, authors and licenses: apps/client/src/sounds/CREDITS.md. Download
those files (unchanged) into one folder, unpack each archive there into
x-<its name without the ending>, and run:

    python3 scripts/sounds/cut-coilworks-sounds.py <downloads> <out>
"""
import sys

import librosa
import numpy as np
from sound_cut import SR, Cutter, fade, highpass, lowpass, mix, speed

cut = Cutter(sys.argv[1], sys.argv[2])
load, save = cut.load, cut.save
WOOD = "x-100-CC0-wood-metal-SFX"
DRUMS = "x-52_cc0_drums_and_synths_"
HUMMING = "ghostly_humming.ogg"
# The Keepers' seventh note, TI, an octave apart (keeperNote, 11 semitones up).
TI = 261.63 * 2 ** (11 / 12)
# The next one, that nobody has sung yet: the DO over it.
HIGH_DO = 523.25
# The bell's own note, measured (cut-story-sounds.py): ding.1.ogg.
BELL_HZ = 266.35


def peak(y):
    """At full height, for mixing by share."""
    return y / np.max(np.abs(y))


def loop(y, times, cross=0.06):
    """A short loop run on, each turn crossfaded into the next."""
    step = len(y) / SR - cross
    return mix(*[(fade(y, cross, cross), i * step, 1.0) for i in range(times)])


def sing(y, hz):
    """A hummed note led along `hz`: one pitch, or a curve over its length."""
    hop = 512
    pitch, voiced, _ = librosa.pyin(y, fmin=90, fmax=500, sr=SR, hop_length=hop)
    known = np.flatnonzero(voiced)
    if not len(known):
        raise ValueError("sing: no hummed pitch found in the recording")
    own = np.interp(np.arange(len(y)) / hop, known, pitch[known])
    curve = np.interp(np.linspace(0, 1, len(y)), np.linspace(0, 1, np.size(hz)), np.atleast_1d(hz))
    turns = np.cumsum(own / curve)
    return np.interp(np.arange(int(turns[-1])), turns, y)


# Fizz's thunder: one sharp clap, near. Crackle's: a low roll, after it.
save("story-thunder", fade(highpass(load("rain-thunder.ogg", 22.42, 24.9), 90), 0.03, 1.4))
save("story-grumble", fade(speed(load("x-sfx_100_v2/sfx100v2_thunder_01.ogg", 0.55, 4.5), 1.25), 0.15, 1.2))
# Current in a wire, and in the transformer Auralynx sits on.
save("story-current", fade(lowpass(loop(load("x-sfx_loops/machine_02.ogg"), 5), 2600), 0.5, 0.8))
# A sock jumping to another: one tiny spark.
spark = highpass(load("spark.wav", 0.115, 0.2), 900)
save("story-static", fade(spark, 0.0, 0.06))
# Voltkit meets the tail: iron on iron, and the current that holds it.
bong = fade(load("bong1.wav", 0.02), 0.0, 0.8)
slam = load(f"{WOOD}/metal_hit_01.ogg", 0.01)
save("story-clang", mix((bong, 0.0, 1.0), (slam, 0.0, 0.5)))
save("story-buzz", fade(lowpass(loop(load("continuousspark.wav"), 6, 0.03), 5000), 0.03, 0.6))
# The whole town goes dark.
save("story-power-down", fade(load("powerdown.wav"), 0.02, 0.6))
# The tram: ding-ding.
gong = fade(speed(load("bell_ding1.wav", 0.03, 1.6), 1.5), 0.0, 0.5)
save("story-tram-bell", mix((gong, 0.0, 1.0), (gong, 0.26, 0.85)))
# The ribbon fraying: small sparks, more and closer, and one that parts.
strands = [(0.0, 1.5, 0.3), (0.34, 1.2, 0.35), (0.58, 1.7, 0.3), (0.76, 1.35, 0.45), (0.9, 1.6, 0.4),
           (1.0, 1.2, 0.55), (1.09, 1.5, 0.5), (1.17, 0.8, 1.0)]
save("story-fray", mix(*[(fade(speed(load("spark.wav", 0.1, 0.33), f), 0.0, 0.05), at, g) for at, f, g in strands]))
# Switch three's lever, thrown home.
save("story-lever", mix((fade(speed(load("clank1.wav", 0.05, 0.5), 0.75), 0.0, 0.2), 0.0, 0.8),
                        (fade(speed(load("thud3.wav"), 0.8), 0.0, 0.2), 0.2, 1.0)))
# The stair's lights, one flight at a time: a breaker's clack.
save("story-breaker", fade(load("x-Circuit Breaker/switch on.wav", 0.47, 0.7), 0.0, 0.1))
# The surge, a line of light along the ground: it swells, low.
save("story-surge", fade(load("charge.wav", 2.5, 4.1), 0.5, 0.25))
# The tram's pole on its wire: a snap, then the power coming up.
near_spark = highpass(load("spark.wav", 0.1, 0.33), 900)
snap = fade(speed(near_spark, 0.8), 0.0, 0.05)
power_up = fade(load("powerup.wav", 0.05, 1.3), 0.05, 0.5)
save("story-on-the-wire", mix((peak(snap), 0.0, 0.9), (peak(power_up), 0.12, 0.8)))
# SPROING: Voltkit flies off the tail.
spring = load("x-door_springs/door springs/door spring - Region #2.wav", 0.12, 1.8)
save("story-sproing", fade(speed(spring, 1.15), 0.0, 0.5))
# A ball of lightning, thrown: a swish with sparks. And caught: a soft bump.
# (Slowed, the swish has a deep push under it that only headphones play.)
swish = peak(highpass(speed(load("x-swishes/swishes/swish-9.wav"), 0.55), 250))
crackling = peak(fade(lowpass(load("continuousspark.wav"), 6000), 0.03, 0.12))
save("story-spark-throw", mix((swish, 0.0, 1.0), (crackling, 0.06, 0.35)))
save("story-spark-catch", mix((peak(load("bung_01.mp3", 0.0, 0.25)), 0.0, 1.0), (peak(near_spark), 0.02, 0.4)))
# A long tail reeled in over a roof, paw over paw.
pull = lowpass(load("x-sfx_loops/saw.ogg", 0.49, 0.74), 2400)
save("story-tail-slide", mix(*[(fade(speed(pull, f), 0.12, 0.22), at, g) for at, f, g in ((0.0, 0.5, 0.8), (0.62, 0.55, 1.0), (1.2, 0.45, 0.7))]))
# Rain on the town, and rain stopping.
save("story-rain", fade(load("x-Rain OGG/1.ogg", 2.0, 5.2), 0.7, 0.9))
save("story-rain-ends", fade(load("x-Rain OGG/1.ogg", 8.0, 11.6), 0.1, 3.2))
# Amp tries a chord. The stage gives it back a second late (the panel's cue).
strum = load("guitar-1.wav", 0.36, 1.0)
chord = peak(fade(load("guitar-1.wav", 1.395, 2.62), 0.012, 0.6))
save("story-strum", chord)


def band():
    """Two bars: the first a little apart, the second in time."""
    kick, snare = load(f"{DRUMS}/kick0.ogg", 0.0, 0.35), load(f"{DRUMS}/snare0.ogg", 0.0, 0.3)
    chord, shaker = fade(strum, 0.005, 0.2), load(f"{DRUMS}/shaker.ogg")
    level = lambda y: fade(y / np.max(np.abs(y)), 0.0, 0.05)
    parts, beat = [], 0.5
    for bar, (guitar_late, snare_early) in enumerate(((0.13, 0.08), (0.0, 0.0))):
        t = 0.1 + bar * 4 * beat
        parts += [(level(kick), t, 0.8), (level(kick), t + 2 * beat, 0.8)]
        parts += [(level(snare), t + n * beat - snare_early, 0.4) for n in (1, 3)]
        parts += [(level(shaker), t + n * beat / 2 + guitar_late / 2, 0.15) for n in range(8)]
        parts += [(level(chord), t + n * beat + guitar_late, 0.8) for n in (0, 1.5, 3)]
    return mix(*parts)


save("story-band", fade(band(), 0.0, 0.2))


def drum(name, end):
    """One drum's hit, over after `end` seconds."""
    return peak(fade(load(f"{DRUMS}/{name}.ogg", 0.0, end), 0.0, end * 0.6))


# The same chord with the drums under it: everybody on one beat.
save("story-band-chord", mix((chord, 0.0, 1.0), (drum("kick0", 0.35), 0.0, 0.7),
                             (drum("snare0", 0.3), 0.0, 0.3), (drum("cymbal0", 0.65), 0.0, 0.25)))


def even(y, window=0.12):
    """A voice held at one level: its own swells and dips evened out."""
    k = np.hanning(int(window * SR))
    level = np.sqrt(np.convolve(y**2, k / k.sum(), "same"))
    return y / np.maximum(level, 0.15 * level.max())


def held(start, end, hz, seconds):
    """A voice from the humming, held at `hz` for about `seconds`."""
    y = load(HUMMING, start, end)
    stretched = librosa.effects.time_stretch(y, rate=(end - start) / (seconds * hz / 200))
    return even(sing(stretched, hz)) * 0.2


# One note, from two throats: TI, each twin's own voice, and one bell.
bell = fade(speed(load("x-ding_-_starninjas/ding.1.ogg", 0.12, 2.8), 2 * TI / BELL_HZ), 0.0, 0.4)
fizz = fade(held(5.85, 7.03, TI, 2.4), 0.06, 1.2)
crackle = fade(held(35.05, 36.2, TI, 2.4), 0.06, 1.2)
save("story-two-throats", mix((bell, 0.0, 0.8), (fizz, 0.0, 0.7), (crackle, 0.0, 0.7)))


def answer():
    """The small hum's voice tries the next note: it climbs, cracks, and
    holds a third of a semitone flat."""
    y = load(HUMMING, 1.1, 2.9)
    flat = HIGH_DO * 2 ** (-35 / 1200)
    climb = np.concatenate([np.linspace(440, flat * 0.99, 30), [flat * 1.12, flat * 0.93], np.full(68, flat)])
    sung = sing(librosa.effects.time_stretch(y, rate=0.4), climb)
    # The crack: its breath gives out for a moment, where the pitch slips.
    t = np.linspace(0, 1, len(sung))
    return even(sung) * np.linspace(0.45, 1, len(sung)) * (1 - 0.8 * np.exp(-(((t - 0.31) / 0.018) ** 2)))


small = answer()
save("story-answer", fade(small, 0.08, 0.12))
# Its end, arriving thin and far, over the Ring.
save("story-answer-far", fade(highpass(small[-int(0.9 * SR):], 700), 0.1, 0.5))
