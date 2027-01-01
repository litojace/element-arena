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


def soft(y, top):
    """Without its rumble, and dull above `top`: nothing here may pierce."""
    return lowpass(highpass(y, 120), top)


# A load of rocks comes down: the first blow, the heap, and a last trickle.
blow = fade(soft(speed(load("break_stone.wav", 0.0, 1.2), 0.75), 3500), 0.0, 0.8)
heap = fade(soft(speed(load("cave_in_-_starninjas.ogg", 0.28, 1.9), 0.9), 3200), 0.01, 1.5)
save("story-rockfall", mix((blow, 0.0, 1.0), (heap, 0.05, 0.5)))


def stone_drags(factor, rise, fall):
    """A stone door dragged along, run at `factor`."""
    return fade(speed(load("stone_door.ogg", 0.1, 1.44), factor), rise, fall)


def scrape(n, factor, rise, fall):
    """One of the cinder block's scrapes, run at `factor`."""
    return fade(speed(load(f"scrape-{n}.ogg", 0.0, 1.2), factor), rise, fall)


# A tall stone column grinds as it leans over, 1.6 s.
save("story-column-tips", mix(
    (soft(stone_drags(0.84, 0.15, 0.25), 2600), 0.0, 1.0),
    (soft(scrape(5, 0.78, 0.15, 0.25), 2200), 0.0, 0.25)))

# The great gate goes up into the wall: one long, even pull, 2.6 s.
pull = mix((stone_drags(0.9, 0.1, 0.25), 0.0, 1.0), (stone_drags(0.9, 0.25, 0.15), 1.12, 1.0))
chain = mix((scrape(6, 0.8, 0.1, 0.25), 0.0, 1.0), (scrape(7, 0.88, 0.25, 0.1), 1.25, 1.0))
save("story-gate-rises", mix((soft(pull, 2400), 0.0, 1.0), (soft(chain, 2000), 0.0, 0.4)))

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
