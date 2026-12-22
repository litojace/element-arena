"""Cut the recorded sounds of chapter 1's later panels (4 to 17) from CC0
files (apps/client/src/sounds/CREDITS.md has each one's page and author).

Put each download, unchanged, in the folder named below, archives unpacked
into its x/ folder, and run:

    python3 scripts/sounds/cut-chapter-1-sounds.py <downloads> <out>

Then set their levels with scripts/sounds/measure.spec.ts."""
import numpy as np
from cutting import SR, fade, load, mix, resample_pitch, save, shift


def lowpass(y, hz):
    """A gentle roll-off above `hz`, as distance and walls take the top off."""
    spectrum = np.fft.rfft(y)
    f = np.fft.rfftfreq(len(y), 1 / SR)
    return np.fft.irfft(spectrum / np.sqrt(1 + (f / hz) ** 4), len(y))


# Panel 4: the mountain, far off. A low rumble, and the stones it stirs.
rumble = load("rumble/rumble.wav", 4.0, 6.4)
stones = lowpass(load("cave/cave_in_-_starninjas_0.ogg", 0.3, 2.5), 900)
save("story-rumble", fade(mix((rumble, 0, 1), (stones, 0.1, 0.6)), 0.6, 0.9))

# Panels 8 and 15: one hummed note, true: the Vale's hum with nothing bent.
save("story-hum-true", fade(load("ghost/ghostly_humming.ogg", 35.48, 37.08), 0.35, 0.6))

# Panel 8a: a coach's whistle, a short toot and a longer one. A steam
# whistle sped up to a whistle's pitch; the pea in it flutters the tone.
steam = resample_pitch(load("steam/steam_whistle.wav", 0.4, 2.0), 3.7)


def toot(at, length):
    y = steam[int(at * SR) : int((at + length) * SR)]
    t = np.arange(len(y)) / SR
    return fade(y * (0.72 + 0.28 * np.sin(2 * np.pi * 27 * t)), 0.012, 0.05)


save("story-whistle", mix((toot(0.0, 0.11), 0, 0.9), (toot(0.1, 0.3), 0.17, 1)))

# Panel 9: the hollow's crystals, faint: one small bell, three notes.
bell = load("sfx1/x/bell_01.ogg")
chime = lambda factor: fade(resample_pitch(bell, factor), 0.004, 0.35)
save("story-crystal-chime", mix((chime(0.75), 0, 0.8), (chime(1.0), 0.22, 0.6), (chime(0.89), 0.55, 0.5)))

# Panel 11: a heavy snort, two puffs: horse snorts, slowed to a bigger beast.
horse = resample_pitch(load("dino/small_dino_raspy_calls.mp3", 0.04, 0.56), 0.72)
again = resample_pitch(load("dino/small_dino_raspy_calls.mp3", 1.12, 1.56), 0.68)
save("story-snort", mix((fade(horse, 0.03, 0.25), 0, 1), (fade(again, 0.03, 0.3), 0.84, 0.75)))

# Panel 11: stone settling after the fight's dust.
save("story-settle", fade(lowpass(load("cave/cave_in_-_starninjas_0.ogg", 2.1, 4.0), 2600), 0.1, 1.0))

# Panel 12: a few pebbles trickling down the wall.
one, two = load("rpg80/x/stones_01.ogg"), load("rpg80/x/stones_02.ogg")
save("story-pebbles", mix((fade(one, 0, 0.1), 0, 0.8), (fade(two, 0, 0.1), 0.45, 0.6), (fade(one, 0, 0.1), 1.0, 0.4)))

# Panel 15: Cragmuff's head on the pillar. Stone on stone, with weight.
stone = load("impact/x/qubodupImpact/qubodupImpactStone.flac")
save("story-bonk", fade(mix((stone, 0, 1), (resample_pitch(stone, 0.6), 0, 0.8)), 0, 0.15))

# Panel 15: the pillar answers, one clean bell-like DO: a metal ding whose
# own note is a C (C4, 266 Hz, measured for the stars), let ring.
save("story-do", fade(load("ding/x/ding.1.ogg", 0.12, 2.4), 0.01, 0.9))

# Panel 16: water lapping at the well's rim, and a bubble's wobble.
save("story-water", fade(load("water/x/loop_water_01.ogg", 0.2, 2.6), 0.4, 0.8))
wobble = load("water/x/bubble_01.ogg", 0.0, 0.6)
save("story-bubble", fade(resample_pitch(wobble, 0.8), 0.02, 0.15))
