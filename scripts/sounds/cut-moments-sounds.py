"""Cut the sounds of what a story picture shows happening, each as long as
it lasts there (docs/story-audio/events.md), from CC0 files.

Sources, authors and licences: apps/client/src/sounds/CREDITS.md. Download
those files (unchanged) into one folder, unpack each archive there into
x-<its name without the ending>, and run:

    python3 scripts/sounds/cut-moments-sounds.py <downloads> <out>
"""
import sys

from sound_cut import SR, Cutter, fade, highpass, lowpass, mix, speed

cut = Cutter(sys.argv[1], sys.argv[2])
load, save = cut.load, cut.save
CLOTH = "x-MoreSounds/Cloth"
ROCKS = "x-sfx_breaking_and_falling"


def soft(y, top):
    """Without its rumble, and dull above `top`: nothing here may pierce."""
    return lowpass(highpass(y, 120), top)


# A load of rocks comes down, each knocking as it lands, for a quarter of a
# second; then two small ones roll off the heap. Recording, when (s), how
# fast it runs (slower is heavier), how loud.
STONES = [
    ("falling_06", 0.0, 0.55, 1.0), ("falling_02", 0.03, 0.7, 0.8),
    ("falling_08", 0.07, 0.6, 0.9), ("falling_05", 0.11, 0.65, 0.9),
    ("falling_04", 0.14, 0.75, 0.7), ("falling_09", 0.18, 0.7, 0.9),
    ("falling_06", 0.24, 0.8, 0.7), ("falling_03", 0.28, 0.85, 0.5),
    ("falling_08", 0.52, 1.0, 0.25), ("falling_04", 0.78, 1.1, 0.14),
]
stones = [(soft(speed(load(f"{ROCKS}/bfh1_rock_{name}.ogg"), rate), 3600), at, level)
          for name, at, rate, level in STONES]
heap = fade(soft(speed(load("cave_in_-_starninjas.ogg", 0.28, 1.1), 0.8), 2600), 0.02, 0.8)
save("story-rockfall", fade(mix(*stones, (heap, 0.02, 0.35))[:int(1.2 * SR)], 0.0, 0.3))


def stone_drags(factor, rise, fall):
    """A stone door dragged along, run at `factor`."""
    return fade(speed(load("stone_door.ogg", 0.1, 1.44), factor), rise, fall)


def scrape(n, factor, rise, fall):
    """One of the cinder block's scrapes, run at `factor`."""
    return fade(speed(load(f"scrape-{n}.ogg", 0.0, 1.2), factor), rise, fall)


# A tall stone column grinds as it leans over, 1.6 s.
save("story-column-tips", fade(mix(
    (soft(stone_drags(0.65, 0.15, 0.0), 1900), 0.0, 1.0),
    (soft(scrape(5, 0.7, 0.15, 0.0), 1700), 0.0, 0.25))[:int(1.6 * SR)], 0.0, 0.25))

# The great gate goes up into the wall: one long, even pull, 2.6 s.
pull = mix((stone_drags(0.7, 0.1, 0.35), 0.0, 1.0), (stone_drags(0.66, 0.35, 0.0), 1.45, 1.0))
chain = mix((scrape(6, 0.7, 0.1, 0.3), 0.0, 1.0), (scrape(7, 0.7, 0.3, 0.0), 1.35, 1.0))
save("story-gate-rises", fade(mix(
    (soft(pull, 1600), 0.0, 1.0), (soft(chain, 1500), 0.0, 0.4))[:int(2.6 * SR)], 0.0, 0.15))

# A long slide on ice, 2.3 s: a cue that needs less of it cuts it short.
ice = load("snd_slip_on_ice.wav", 0.3, 1.03)
ride = mix((fade(speed(ice, 0.62), 0.1, 0.3), 0.0, 1.0), (fade(speed(ice, 0.56), 0.3, 0.5), 0.9, 0.9))
save("story-ice-slide", fade(soft(ride, 3600), 0.1, 0.4))

# A pencil writes, 1.8 s.
save("story-pencil", soft(mix(
    (load("pencil_write.ogg", 0.0, 1.28), 0.0, 1.0),
    (fade(load("pencil_write.ogg", 0.05, 0.6), 0.03, 0.08), 1.25, 0.9)), 4500))

# A soft cloth goes over crystal and back, 2.6 s.
save("story-cloth-wipes", soft(mix(
    (fade(load(f"{CLOTH}/Cloth_02.wav", 0.1, 1.3), 0.15, 0.3), 0.0, 1.0),
    (fade(load(f"{CLOTH}/Cloth_03.wav", 0.15, 1.55), 0.25, 0.3), 1.2, 0.6)), 2800))

# One soft brow against another, or against a middle: fur on fur, no knock.
# The pat of a cloth, its rustle lifted so that a phone plays it, and under
# it a little of a blow's body.
pat = speed(load(f"{CLOTH}/Cloth_04.wav", 0.12, 0.42), 0.95)
blow = lowpass(load("x-sfx_100_v2/sfx100v2_hit_02.ogg", 0.02, 0.3), 600)
save("story-soft-bump", fade(soft(mix(
    (pat, 0.0, 1.0), (highpass(pat, 400), 0.0, 3.0), (blow, 0.0, 0.15)), 2600)[:int(0.28 * SR)],
    0.01, 0.16))
