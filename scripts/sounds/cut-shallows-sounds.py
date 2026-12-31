"""Cut Pearlwater Shallows' recorded sounds (story chapter 2) from CC0 files.

Sources, authors and licences: apps/client/src/sounds/CREDITS.md. Download
those files (unchanged) into one folder, unpack each archive there into
x-<its name without the ending>, and run:

    python3 scripts/sounds/cut-shallows-sounds.py <downloads> <out>
"""
import sys

import numpy as np

from sound_cut import Cutter, fade, highpass, lowpass, mix, shift, speed

cut = Cutter(sys.argv[1], sys.argv[2])
load, save = cut.load, cut.save
WATER = "x-water-splash-slime-sfx"
SFX2 = "x-sfx_100_v2/sfx100v2"
ICE = "x-IceShatters_0/IceShatters"

# Water: small waves lapping, one long wave rushing in, a trickle; without
# the rumble no phone plays, which only takes the level from the rest.
save("story-lap", fade(highpass(load("wave_02_cc0-11505__transitking__wavesound.flac", 0.1, 2.7), 220), 0.35, 0.9))
save("story-wave", fade(highpass(load("wave_02_cc0-18363__jasinski__alkaibeach.flac"), 120), 0.5, 0.7))
save("story-trickle", fade(highpass(load(f"{SFX2}_loop_water_03.ogg", 2.0, 4.0), 250), 0.3, 0.7))
# One drop into water.
save("story-drip", fade(load("x-tinysized/sfx-cc0/water-drop-01.wav", 0.0, 0.35), 0.0, 0.1))
# Drops off wet glass: a drop's note is the bubble it traps, so each is a
# small bubble run fast, with a little of the pool answering, over a glass tick.
bubble = load("pop8.ogg")
def drop(factor):
    y = fade(speed(bubble, factor), 0.0, 0.015)
    return mix((y, 0.0, 1.0), (speed(y, 1.12), 0.075, 0.22), (y, 0.15, 0.08))
tick = fade(load(f"{SFX2}_glass_04.ogg"), 0.0, 0.1)
save("story-glass-drip", mix(
    (drop(2.3), 0.0, 1.0), (tick, 0.0, 0.12),
    (drop(2.6), 0.42, 0.7), (tick, 0.42, 0.08),
    (drop(2.4), 1.0, 0.45),
))
# Into the water: a champion. The slap, the hole it leaves, the drops.
save("story-splash", mix(
    (fade(load(f"{WATER}/splash_02.ogg"), 0.0, 0.3), 0.0, 1.0),
    (fade(highpass(load(f"{WATER}/splash_04.ogg", 0.12), 160), 0.05, 0.3), 0.04, 0.5),
    (fade(load(f"{WATER}/splash_07.ogg"), 0.0, 0.6), 0.1, 0.55),
))
# A Keeper: the court's water thrown up, hanging, and coming down again. The
# hit is a cannonball's; a champion's splash an octave down is its body; the
# water that falls back is a spray slowed, then rain dying away over a wave.
rain = highpass(load(f"{WATER}/loop_rain.ogg", 0.5, 2.9), 300)
save("story-great-splash", mix(
    (fade(highpass(load("cannon_miss_0.ogg"), 90), 0.0, 0.7), 0.0, 1.0),
    (fade(highpass(speed(load(f"{WATER}/splash_02.ogg"), 0.5), 90), 0.0, 0.6), 0.02, 0.6),
    (fade(speed(load(f"{WATER}/splash_07.ogg"), 0.62), 0.05, 1.0), 0.12, 0.8),
    (fade(speed(load(f"{WATER}/splash_11.ogg"), 0.7), 0.3, 0.8), 0.75, 0.5),
    (fade(rain, 0.7, 1.5), 0.5, 0.45),
    (fade(highpass(load("wave_04_cc0-18363__jasinski__alkaibeach.flac", 0.4, 2.9), 160), 0.8, 1.2), 0.6, 0.4),
))
# Wet feet on planks, four steps.
steps = [fade(load(f"{SFX2}_footstep_wet_0{n}.ogg"), 0.0, 0.05) for n in (3, 2, 3, 1)]
save("story-wet-steps", mix(*[(y, i * 0.27, g) for i, (y, g) in enumerate(zip(steps, (1, 0.9, 0.95, 1)))]))
# A gull, once.
save("story-gull", fade(highpass(load("Seagull%20Ambient%202.wav", 0.0, 1.2), 600), 0.05, 0.25))
# Planks creaking under a boat.
save("story-creak", fade(highpass(load("tree_creak.flac", 0.42, 2.0), 160), 0.03, 0.4))
# Reeds, brushed by the wind.
save("story-reeds", fade(highpass(load("x-qubodup-rustle/rustle/rustle01.flac"), 250), 0.2, 0.4))
# Bubbles: a small one bursting; one rolling about in the water; and a long
# one, thinking it over: a chain slowed down, each bubble under the last.
cork = load("pop1.ogg")
save("story-blip", fade(speed(cork, 1.35), 0.0, 0.06))
roll = load("bubbles-single1.wav")
save("story-wobble", mix(
    (fade(load(f"{WATER}/bubble_02.ogg"), 0.02, 0.08), 0.0, 1.0),
    (fade(roll, 0.02, 0.1), 0.06, 0.7),
))
save("story-long-bubble", mix(
    (fade(speed(roll, 0.8), 0.03, 0.15), 0.0, 0.8),
    (fade(speed(load("bubbles-single2.wav"), 0.55), 0.05, 0.3), 0.22, 1.0),
    (fade(speed(cork, 0.9), 0.0, 0.08), 1.02, 0.7),
))
# The great bubble over the idol, far off: a cork's grand pop, the bay
# giving it back twice, and its water raining down.
grand = mix((speed(cork, 0.72), 0.0, 1.0), (speed(cork, 1.0), 0.004, 0.6))
save("story-cork-pop", mix(
    (fade(grand, 0.0, 0.08), 0.0, 1.0),
    (fade(lowpass(grand, 1400), 0.01, 0.12), 0.21, 0.32),
    (fade(lowpass(grand, 1100), 0.01, 0.12), 0.43, 0.14),
    (fade(load(f"{WATER}/splash_07.ogg", 0.05), 0.05, 0.9), 0.07, 0.3),
))
# A bottle's cork, drawn.
save("story-cork", fade(load("glass_bottle_open_0.mp3"), 0.0, 0.08))
# The king's fanfare, blown in bubbles: G G G C, E D, C. Each note is a run
# of bubbles fast enough to hum, the way a horn blown under water blubs: a
# small bubble for the tune, a bigger one an octave down for its chest, both
# swaying off the note and back. Water rolls under it all.
pop = load("pop4.ogg")
POP_HZ = 865.0  # pop4's own note, measured
FANFARE = [  # hz, starts at, lasts, seconds
    (784.0, 0.0, 0.17), (784.0, 0.24, 0.17), (784.0, 0.48, 0.17), (1046.5, 0.72, 0.42),
    (1318.5, 1.22, 0.17), (1174.7, 1.44, 0.17), (1046.5, 1.68, 0.62),
]
EVERY = 0.047  # one bubble after another
def blown(hz, long):
    parts = []
    for i in range(max(2, round(long / EVERY))):
        sway = 1 + 0.013 * np.sin(i * 1.25) - (0.03 if i == 0 else 0)
        level = (0.75 + 0.25 * ((i + 1) % 2)) * 0.95 ** i
        small = fade(speed(pop, hz * sway / POP_HZ), 0.0, 0.015)
        chest = fade(speed(pop, hz * sway / 2 / POP_HZ), 0.0, 0.03)
        parts += [(small, i * EVERY, level), (chest, i * EVERY, 0.36 * level)]
    return mix(*parts)
under = load(f"{WATER}/loop_bubbles_02.ogg", 0.3, 2.9)
save("story-fanfare", mix(
    *[(blown(hz, long), at, 1.0) for hz, at, long in FANFARE],
    (fade(under / np.max(np.abs(under)), 0.15, 0.6), 0.0, 0.28),
))
# Ice: a wave freezing, then a floe settling.
save("story-ice-crack", fade(load(f"{ICE}/LedasLuzta33.ogg"), 0.0, 0.4))
settling = load(f"{ICE}/LedasLuzta4.ogg", 0.2)
save("story-ice-settle", fade(speed(settling, 0.62), 0.03, 0.7))
# Down an ice slide: a wave, run fast.
save("story-slide", fade(speed(load("wave_03_cc0-18363__jasinski__alkaibeach.flac"), 2.4), 0.12, 0.35))
# The kids, delighted.
save("story-cheer", fade(shift(load("group_giggling.ogg", 2.5, 4.3), 3), 0.05, 0.4))
# Glacelle's chime, faint; the harbor's tea bell.
bell = load("bell_ding2.wav", 0.06)
# Run fast it is a chime, but over too soon: a longer bell rings on under it.
ring = mix((speed(bell, 3.0), 0.0, 1.0), (speed(load("x-ding_-_starninjas/ding.1.ogg", 0.12), 3.95), 0.0, 0.75))
save("story-chime", mix(
    (fade(ring, 0.0, 0.6), 0.0, 1.0), (fade(speed(ring, 4 / 3), 0.0, 0.45), 0.13, 0.7),
))
save("story-tea-bell", mix(
    (fade(speed(bell, 1.7), 0.0, 0.3), 0.0, 1.0), (fade(speed(bell, 1.7), 0.0, 0.3), 0.42, 0.7),
))
