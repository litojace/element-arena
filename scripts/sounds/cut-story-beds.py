"""Cut the beds under the story's comics (apps/client/src/sounds/story-bed-*)
from CC0 field recordings, looped without a seam (sound_cut.py, save_loop).

Each is plainly alive: waves come and go, leaves stir and rest, drops fall in
the rain, a fire crackles (owner, 31 Dec: "nếu ở tập có biển thì có tiếng sóng
ào ạt nhỏ ở background cho sống động"). An even noise behind every page is
what tires the ear, and so is what goes on and on above 3 kHz ("Ồn và nhức
đầu"): a bed fades out from its `below`, and only a crackle or a drop, which is
gone at once, reaches higher. Every one is cut off below 180 Hz: a phone
doesn't play it, and the Hum lives there (docs/audio/story-soundscapes.md,
"The rules"). One holds an animal, the crickets of a late night among trees: a
few chirps, low and far off, then seconds of nothing. Sources, authors and
licences: apps/client/src/sounds/CREDITS.md. Download those files (unchanged)
into one folder, unpack each archive there into x-<its name without the
ending>, and run:

    python3 scripts/sounds/cut-story-beds.py <downloads> <out>"""
import sys

import numpy as np

from sound_cut import SR, Cutter, fade, far, highpass, lowpass, mix, speed

cut = Cutter(sys.argv[1], sys.argv[2])
AUSTRAL = "x-australwaves_cc0_ambience_pack/AustralWaves_CC0_Ambience_Pack"
MEET = 3.0
# The top of a bed (Hz): `lowpass` has nothing left half as high again.
TOP = 2000


def kept(y, above=180, below=TOP):
    """What a bed keeps of a recording."""
    return lowpass(highpass(y, above), below)


def level(y):
    """Brought to one average level, so that shares can be mixed."""
    return y / np.sqrt(np.mean(y**2))


def stirred(y, gusts):
    """Gusts pass through it: each (when its middle comes, s; how long it is;
    how much louder it gets there, dB)."""
    t = np.arange(len(y)) / SR
    more = sum(db * np.exp(-0.5 * ((t - at) / (long / 4)) ** 2) for at, long, db in gusts)
    return y * 10 ** (more / 20)


def scattered(y, seconds, times):
    """`y` heard again at each of `times`: (s, its speed, its share)."""
    out = np.zeros(int(seconds * SR))
    for at, factor, share in times:
        part = speed(y, factor)[:len(out) - int(at * SR)]
        out[int(at * SR):int(at * SR) + len(part)] += share * part
    return out


def peaks(y, floor=0.3, rise=0.03):
    """Without the hiss between one chirp or crackle and the next: what is
    under `floor` of the loudest fades away, over `rise` seconds."""
    window = np.hanning(int(rise * SR))
    window /= window.sum()
    smooth = np.sqrt(np.convolve(y**2, window, "same"))
    share = np.clip(smooth / smooth.max() / floor - 1, 0, 1)
    return y * np.convolve(share, window, "same")


def bed(name, y):
    cut.save_loop(f"story-bed-{name}", y, MEET)


# Waves rolling in and drawing back, seven or eight to a loop, run a little
# slower: bigger waves, and lower.
surf = speed(cut.load(f"{AUSTRAL}/05_Ocean_Surf_Chuburna.mp3", 198, 198 + 31 * 0.85), 0.85)
bed("surf", kept(surf, below=2600))
# Small water close by, against stone.
bed("lap", kept(cut.load(f"{AUSTRAL}/06_Cavern_Waves_Pico.mp3", 30, 57)))
# Wind in a wood's leaves: they stir, and rest again.
leaves = kept(cut.load(f"{AUSTRAL}/08_Autumn_Forest_Morasko.mp3", 139, 166), below=2400)
bed("leaves", stirred(leaves, [(6, 5, 8), (13.5, 3.5, 5), (20, 5.5, 9)]))
# Rain, with the drops heard as they hit a gutter: only the drops, for the
# gutter itself hums on two notes (370 and 925 Hz).
rain = kept(cut.load(f"{AUSTRAL}/01_Rainy_Morning_Wyoming.mp3", 463, 490))
drops = peaks(kept(cut.load("rain-gutter-loop_0.mp3", 14, 41), 1700, 3200), 0.12, 0.012)
bed("rain", level(rain) + 0.9 * level(drops))
# Wind over open stone, in gusts.
bed("wind", kept(cut.load("storm_arwen_2022.flac", 40, 71)))
# A hearth: low flames, and the wood crackling now and then.
flames = kept(cut.load("fire.wav", 1, 28), 350)
wood = [peaks(lowpass(highpass(cut.load(f), 500), 4000), 0.1, 0.01) for f in ("fire-1.wav", "fire-1_0.ogg")]
crackles = [(0, 1.2, 1.0, 0.7), (1, 5.3, 0.9, 1.0), (0, 10.6, 0.8, 0.9),
            (1, 14.8, 1.1, 0.6), (0, 20.1, 0.95, 0.8)]
bed("hearth", level(flames) + 0.9 * sum(
    scattered(level(wood[n]), 27, [(at, factor, share)]) for n, at, factor, share in crackles))
# A crowd, a way off.
bed("crowd", kept(cut.load("crowd_shouting_0.ogg", 1, 26), 250, 1800))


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


def call(start, seconds):
    y = only(cut.load(CRICKETS, start, start + seconds), 3450, 4050)
    return far(fade(speed(peaks(y), LOWER), 0.05, 0.1))


calls = mix(*((call(start, seconds), at, 1) for start, seconds, at in CALLS))
whole = np.zeros(int((CRICKETS_LOOP + MEET) * SR))
whole[:len(calls)] = calls
# (Most of it is silence, so its average is lower: the calls keep their shape.)
cut.save_loop("story-bed-crickets", whole, MEET, level=0.3)
