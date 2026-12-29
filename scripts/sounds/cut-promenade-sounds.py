"""Cut Prism Promenade's recorded sounds (story chapter 5) from CC0 files.

Sources, authors and licences: apps/client/src/sounds/CREDITS.md. Download
those files (unchanged) into one folder, unpack each archive there into
x-<its name without the ending>, and run:

    python3 scripts/sounds/cut-promenade-sounds.py <downloads> <out>
"""
import sys

import librosa

from sound_cut import Cutter, fade, highpass, lowpass, mix, shift, speed

cut = Cutter(sys.argv[1], sys.argv[2])
load, save = cut.load, cut.save
BELL = "x-ding_-_starninjas/ding.1.ogg"
CREATURE = "x-80-CC0-creature-sfx-2"
GLASS = "x-100-CC0-SFX_0"
RPG = "x-RPGsounds_Kenney/OGG"
SFX2 = "x-sfx_100_v2"
SQUEAKS = "x-squeak_toy/squeak toy"


def longer(y, times):
    """The same pitch, lasting `times` as long."""
    return librosa.effects.time_stretch(y, rate=1 / times)


# Prismell's light: a bell's ring without its strike, two octaves and more up,
# four of them swelling over each other so it never settles.
ringing = load(BELL, 0.4, 1.6)
glints = [fade(highpass(longer(speed(ringing, f), f * 0.75), 2400), 0.35, 0.5) for f in (6, 7.55, 8, 9)]
save("story-shimmer", mix(*[(y, i * 0.42, g) for i, (y, g) in enumerate(zip(glints, (1, 0.6, 0.8, 0.5)))]))
# Three phones take one picture each.
shutter = fade(load("photo.ogg", 0.1, 0.34), 0.0, 0.08)
save("story-shutters", mix((shutter, 0.0, 1.0), (speed(shutter, 1.15), 0.34, 0.8), (speed(shutter, 0.92), 0.62, 0.9)))
# Wombolder and Tidefin go home: steps, further off each time.
steps = [load(f"{RPG}/footstep0{n}.ogg", 0.0, 0.2) for n in (0, 3, 1, 4, 2)]
save("story-steps-away", mix(*[(fade(lowpass(y, 5000 - i * 800), 0.0, 0.08), i * 0.36, 1 - i * 0.18) for i, y in enumerate(steps)]))
# A moth nearly hits the glass.
save("story-glass-tink", fade(speed(load(f"{SFX2}/sfx100v2_glass_01.ogg"), 1.25), 0.0, 0.1))
# Its wings: a big bird's flap, small and quick.
wing = load("x-wings_flap_large/wings_flap_large.ogg", 0.02, 0.42)
beats = (0.75, 1, 0.9, 1, 0.8, 0.6, 0.4)
save("story-flutter", mix(*[(fade(speed(wing, 2.6 + (i % 2) * 0.3), 0.02, 0.05), i * 0.115, g) for i, g in enumerate(beats)]))
# Halcyra lands: two flaps, the second folding away.
save("story-flap", mix((fade(speed(wing, 1.25), 0.02, 0.1), 0.0, 1.0), (fade(speed(wing, 1.4), 0.02, 0.1), 0.36, 0.7)))
# The lily pond's frog.
frog = fade(highpass(load("croak_03.mp3", 0.05, 0.8), 250), 0.02, 0.25)
save("story-frog", mix((frog, 0.0, 1.0), (fade(speed(frog, 1.08), 0.0, 0.25), 0.85, 0.6)))
# Somebody content, under the willow.
save("story-sigh", fade(longer(load(f"{CREATURE}/human_02.ogg", 0.08, 0.66), 1.9), 0.1, 0.55))
# A rainbow turns: glass, touched lightly, three notes.
clear = load(f"{GLASS}/glass_04.ogg", 0.08)
save("story-glass-chime", mix(*[(fade(speed(clear, f), 0.0, 0.3 / f), at, g) for f, at, g in ((1, 0.0, 0.8), (1.26, 0.16, 0.9), (1.5, 0.34, 1.0))]))
# The crowd sees Halcyra: a breath from everyone, then an "oooh".
breath = load(f"{CREATURE}/breath_02.ogg", 0.0, 0.3)
breaths = [(speed(breath, f), at, g) for f, at, g in ((0.8, 0.0, 0.5), (0.95, 0.05, 0.6), (1.1, 0.02, 0.5), (1.25, 0.09, 0.4))]
ooh = fade(load("oooooooooo.ogg", 0.1, 1.7), 0.12, 0.8)
save("story-crowd-gasp", mix(*breaths, (ooh, 0.24, 1.6)))
# The court cools down after the bout.
hiss = load("x-steam_hisses/steam hisses - Marker #2.wav", 0.0, 0.86)
save("story-sizzle", fade(highpass(longer(hiss, 1.6), 1500), 0.03, 0.7))
# A cloth on crystal: one rub up, one back.
rub = highpass(load(f"{SQUEAKS}/squeak toy - squeak2.wav", 0.21, 0.37), 1200)
cloth = load(f"{RPG}/cloth2.ogg", 0.05, 0.35)
up, back = fade(speed(rub, 1.3), 0.05, 0.05), fade(speed(rub, 1.12), 0.05, 0.05)
squeak = mix((up, 0.04, 0.6), (back, 0.24, 0.45), (cloth, 0.0, 0.5))
save("story-squeak", squeak)
# Two cloths, out of time, then in time.
other = shift(squeak, 3)
save("story-polish", mix(*[(squeak, at, 0.9) for at in (0.0, 0.62, 1.22, 1.72)], *[(other, at, 0.7) for at in (0.3, 0.8, 1.22, 1.72)]))
# Prismell, in its own light, surprised.
hum = load("ghostly_humming.ogg", 5.9, 6.4)
save("story-shell-hum", mix((fade(shift(hum, 5), 0.06, 0.2), 0.0, 1.0), (fade(shift(hum[: len(hum) // 2], 9), 0.05, 0.12), 0.3, 0.8)))
# It rises: glass up a chord, each note left ringing.
struck = load(f"{GLASS}/glass_02.ogg")
chord = [(fade(longer(speed(struck, f), 1.8 * f), 0.0, 0.3), i * 0.17, 0.6 + i * 0.12) for i, f in enumerate((0.75, 0.945, 1.125, 1.5))]
save("story-glass-rise", mix(*chord, (fade(glints[0], 0.3, 0.6), 0.55, 0.25)))
# The light goes down: a long breath out.
save("story-breath-out", fade(lowpass(load(f"{SFX2}/sfx100v2_air_01.ogg", 0.0, 2.3), 2600), 0.35, 1.5))
# The shell turns on the marble, softly.
save("story-shell-scrape", fade(speed(load("x-scrapes/scrape-1.ogg", 0.1, 0.95), 1.1), 0.12, 0.3))
# In the dark: something small, backing off.
scuffs = [f"{RPG}/handleSmallLeather2.ogg", f"{RPG}/cloth3.ogg", f"{RPG}/handleSmallLeather.ogg", f"{RPG}/handleSmallLeather2.ogg"]
save("story-scuffle", mix(*[(fade(lowpass(speed(load(f), 1.3), 4500 - i * 700), 0.02, 0.05), i * 0.17, 1 - i * 0.2) for i, f in enumerate(scuffs)]))
