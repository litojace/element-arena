"""Cut Pearlwater Shallows' recorded sounds (story chapter 2) from CC0 files.

Sources, authors and licences: apps/client/src/sounds/CREDITS.md. Download
those files (unchanged) into one folder, unpack each archive there into
x-<its name without the ending>, and run:

    python3 scripts/sounds/cut-shallows-sounds.py <downloads> <out>
"""
import sys

from sound_cut import Cutter, fade, highpass, mix, shift, speed

cut = Cutter(sys.argv[1], sys.argv[2])
load, save = cut.load, cut.save
WATER = "x-water-splash-slime-sfx"
SFX2 = "x-sfx_100_v2/sfx100v2"
ICE = "x-IceShatters_0/IceShatters"

# Water: small waves lapping, one long wave rushing in, a trickle.
save("story-lap", fade(load("wave_02_cc0-11505__transitking__wavesound.flac", 0.1, 2.7), 0.35, 0.9))
save("story-wave", fade(load("wave_02_cc0-18363__jasinski__alkaibeach.flac"), 0.5, 0.7))
save("story-trickle", fade(load(f"{SFX2}_loop_water_03.ogg", 2.0, 4.0), 0.3, 0.7))
# One drop off a roof boat: a drop's note is the bubble it traps, so this is
# a small bubble run fast, with a little of the pool answering.
bubble = load("pop8.ogg")
def drop(factor):
    y = fade(speed(bubble, factor), 0.0, 0.015)
    return mix((y, 0.0, 1.0), (speed(y, 1.12), 0.075, 0.22), (y, 0.15, 0.08))
save("story-drip", drop(1.7))
# Drops off wet glass: the same drop, higher and quicker, over a glass tick.
tick = fade(load(f"{SFX2}_glass_04.ogg"), 0.0, 0.1)
save("story-glass-drip", mix(
    (drop(2.3), 0.0, 1.0), (tick, 0.0, 0.12),
    (drop(2.6), 0.42, 0.7), (tick, 0.42, 0.08),
    (drop(2.4), 1.0, 0.45),
))
# Into the water: a champion, then a Keeper.
save("story-splash", fade(load(f"{WATER}/splash_04.ogg"), 0.0, 0.3))
save("story-great-splash", mix(
    (fade(load("cannon_miss_0.ogg"), 0.0, 0.6), 0.0, 1.0),
    (fade(shift(load(f"{WATER}/splash_04.ogg"), -5), 0.0, 0.3), 0.05, 0.7),
))
# Wet feet on planks, four steps.
steps = [fade(load(f"{SFX2}_footstep_wet_0{n}.ogg"), 0.0, 0.05) for n in (3, 2, 3, 1)]
save("story-wet-steps", mix(*[(y, i * 0.27, g) for i, (y, g) in enumerate(zip(steps, (1, 0.9, 0.95, 1)))]))
# A gull, once.
save("story-gull", fade(highpass(load("Seagull%20Ambient%202.wav", 0.0, 1.2), 600), 0.05, 0.25))
# Planks creaking under a boat.
save("story-creak", fade(load("tree_creak.flac", 0.42, 2.0), 0.03, 0.4))
# Reeds, brushed by the wind.
save("story-reeds", fade(load("x-qubodup-rustle/rustle/rustle01.flac"), 0.2, 0.4))
# Bubbles: a small one bursting, a wobble in the water.
pop = load("pop4.ogg")
save("story-blip", fade(speed(pop, 1.15), 0.0, 0.02))
save("story-wobble", fade(load(f"{WATER}/bubble_02.ogg"), 0.02, 0.08))
# The great bubble over the idol: a cork's grand pop, far off.
cork = load("pop1.ogg")
save("story-cork-pop", mix(
    (fade(speed(cork, 0.6), 0.0, 0.1), 0.0, 1.0),
    (fade(shift(load(f"{WATER}/splash_01.ogg", 0.25, 1.1), 3), 0.0, 0.6), 0.09, 0.6),
))
# A bottle's cork, drawn.
save("story-cork", fade(load("glass_bottle_open_0.mp3"), 0.0, 0.08))
# The king's fanfare, blown in bubbles: G G G C, E D, C; each a little off.
POP_HZ = 865.0  # pop4's own note, measured
FANFARE = [(784.0, 0.0), (790.0, 0.15), (777.0, 0.3), (1046.5, 0.45),
           (1330.0, 0.75), (1160.0, 0.9), (1052.0, 1.05)]
def note(hz, long):
    # A longer note is its bubble again, trembling.
    y = fade(speed(pop, hz / POP_HZ), 0.0, 0.02)
    return mix(*[(y, i * 0.055, 0.9 ** i) for i in range(5 if long else 2)])
save("story-fanfare", mix(
    *[(note(hz, at in (0.45, 1.05)), at, 1.0) for hz, at in FANFARE],
    (fade(load(f"{WATER}/bubble_01.ogg"), 0.02, 0.2), 0.95, 0.3),
))
# Ice: a wave freezing, then a floe settling.
save("story-ice-crack", fade(load(f"{ICE}/LedasLuzta33.ogg"), 0.0, 0.4))
save("story-ice-settle", fade(load(f"{ICE}/LedasLuzta2.ogg", 0.05), 0.02, 0.2))
# Down an ice slide: a wave, run fast.
save("story-slide", fade(speed(load("wave_03_cc0-18363__jasinski__alkaibeach.flac"), 2.4), 0.12, 0.35))
# The kids, delighted.
save("story-cheer", fade(shift(load("group_giggling.ogg", 2.5, 4.3), 3), 0.05, 0.4))
# Glacelle's chime, faint; the harbor's tea bell.
bell = load("bell_ding2.wav", 0.06)
save("story-chime", mix(
    (fade(speed(bell, 3.0), 0.0, 0.2), 0.0, 1.0), (fade(speed(bell, 4.0), 0.0, 0.2), 0.12, 0.7),
))
save("story-tea-bell", mix(
    (fade(speed(bell, 1.7), 0.0, 0.3), 0.0, 1.0), (fade(speed(bell, 1.7), 0.0, 0.3), 0.42, 0.7),
))
