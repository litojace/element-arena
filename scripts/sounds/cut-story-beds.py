"""Cut the beds under the story's comics (apps/client/src/sounds/story-bed-*)
from CC0 field recordings: each a stretch with nothing in it that would be
noticed coming round again, looped without a seam (sound_cut.py, save_loop).

Every one is cut off below 180 Hz: a phone doesn't play it, and the Hum lives
there (docs/audio/story-soundscapes.md, "The rules"). And it fades out from
2 kHz to nothing at 3: what goes on and on up there is tiring (owner, 31 Dec:
"Ồn và nhức đầu"). One holds an animal, the crickets of a late night among
trees: a few chirps, low and far off, then seconds of nothing. Sources, authors
and licences: apps/client/src/sounds/CREDITS.md. Download those files
(unchanged) into one folder, unpack each archive there into x-<its name
without the ending>, and run:

    python3 scripts/sounds/cut-story-beds.py <downloads> <out>"""
import sys

import numpy as np

from sound_cut import SR, Cutter, fade, far, highpass, lowpass, mix, speed

cut = Cutter(sys.argv[1], sys.argv[2])
AUSTRAL = "x-australwaves_cc0_ambience_pack/AustralWaves_CC0_Ambience_Pack"
MEET = 3.0
# The top of every bed (Hz): `lowpass` has nothing left half as high again.
TOP = 2000


def bed(name, path, start, seconds, above=180, below=TOP):
    y = cut.load(path, start, start + seconds + MEET)
    cut.save_loop(f"story-bed-{name}", lowpass(highpass(y, above), below), MEET)


# Waves rolling in and drawing back, five or six to a loop.
bed("surf", f"{AUSTRAL}/05_Ocean_Surf_Chuburna.mp3", 171, 28)
# Small water close by, against stone.
bed("lap", f"{AUSTRAL}/06_Cavern_Waves_Pico.mp3", 30, 24)
# Wind in a wood's leaves.
bed("leaves", f"{AUSTRAL}/08_Autumn_Forest_Morasko.mp3", 139, 24)
# Rain, steady.
bed("rain", f"{AUSTRAL}/01_Rainy_Morning_Wyoming.mp3", 463, 24)
# Wind over open stone.
bed("wind", "storm_arwen_2022.flac", 6, 28)
# A hearth.
bed("hearth", "fire.wav", 1, 24, above=350)
# A crowd, a way off.
bed("crowd", "crowd_shouting_0.ogg", 1, 22, above=250, below=1800)


# Crickets of a late night. Where each call starts in the recording and how
# long it lasts (s), and where it comes in the loop: about a sixth of it is
# calls, and no two rests are the same.
CRICKETS = f"{AUSTRAL}/09_Night_River_Crickets_Frogs.mp3"
CALLS = [(97.70, 2.50, 1.5), (102.27, 2.80, 8.6), (106.06, 1.84, 16.8),
         (109.58, 1.90, 23.3)]
CRICKETS_LOOP = 28
# A third lower than they were (and slower): soft to the ear, not piercing.
LOWER = 0.76


def only(y, low, high, edge=150):
    """Only what is between `low` and `high` (Hz)."""
    spectrum, f = np.fft.rfft(y), np.fft.rfftfreq(len(y), 1 / SR)
    inside = np.minimum(f - low, high - f) / edge + 1
    return np.fft.irfft(spectrum * np.clip(inside, 0, 1), len(y))


def chirps_only(y, floor=0.3, rise=0.03):
    """Without the hiss between one chirp and the next: what is under `floor`
    of the loudest fades away, over `rise` seconds."""
    n = int(rise * SR)
    smooth = np.sqrt(np.convolve(y**2, np.hanning(n) / np.hanning(n).sum(), "same"))
    share = np.clip(smooth / smooth.max() / floor - 1, 0, 1)
    return y * np.convolve(share, np.hanning(n) / np.hanning(n).sum(), "same")


def call(start, seconds):
    y = only(cut.load(CRICKETS, start, start + seconds), 3450, 4050)
    return far(fade(speed(chirps_only(y), LOWER), 0.05, 0.1))


calls = mix(*((call(start, seconds), at, 1) for start, seconds, at in CALLS))
whole = np.zeros(int((CRICKETS_LOOP + MEET) * SR))
whole[:len(calls)] = calls
# (Most of it is silence, so its average is lower: the calls keep their shape.)
cut.save_loop("story-bed-crickets", whole, MEET, level=0.3)
