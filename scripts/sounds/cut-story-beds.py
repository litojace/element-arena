"""Cut the beds under the story's comics (apps/client/src/sounds/story-bed-*)
from CC0 field recordings, looped without a seam (sound_cut.py, save_loop).

Each is single moments of what its place shows, with quiet between them: one
wave comes, hisses and leaves; a gust passes; a drop falls; the fire cracks.
Nothing goes on under them, for a wind or a sea that never rests is heard as a
roar over everything the page plays (owner, 31 Dec: "nó kiểu lấn át tiếng
chính"). So each is cut where the roar is, in the low middle, and keeps its
air. Only the crickets are animals. Sources, authors and licences:
apps/client/src/sounds/CREDITS.md. Download those files (unchanged) into one
folder, unpack each archive there into x-<its name without the ending>, and
run:

    python3 scripts/sounds/cut-story-beds.py <downloads> <out>"""
import sys

import numpy as np

from sound_cut import BED_RMS, SR, Cutter, fade, far, highpass, lowpass, mix, speed

cut = Cutter(sys.argv[1], sys.argv[2])
AUSTRAL = "x-australwaves_cc0_ambience_pack/AustralWaves_CC0_Ambience_Pack"
MEET = 3.0
# Every bed's loudest 50 ms through a phone's range: the shares in places.ts
# are of this.
LOUDEST = 10 ** (-16 / 20)


def kept(y, above, below=7000):
    """What a bed keeps of a recording: without the roar, with its air."""
    return lowpass(highpass(highpass(y, above), above), below)


def loudest(y):
    """The loudest 50 ms of it, through a phone's range."""
    y = lowpass(highpass(y, 300), 9000)
    window = int(0.05 * SR)
    power = np.cumsum(np.concatenate([[0], y**2]))
    return np.sqrt(np.max(power[window:] - power[:-window]) / window)


def even(y):
    """At one loudness, so that shares can be mixed."""
    return y / loudest(y)


def peaks(y, floor=0.3, rise=0.03, rest=0.0):
    """Without the hiss between one chirp, crackle or drop and the next: what
    is under `floor` of the loudest fades away to `rest` of itself, over `rise`
    seconds."""
    window = np.hanning(int(rise * SR))
    window /= window.sum()
    smooth = np.sqrt(np.convolve(y**2, window, "same"))
    share = np.clip(smooth / smooth.max() / floor - 1, 0, 1)
    return y * (rest + (1 - rest) * np.convolve(share, window, "same"))


def bed(name, seconds, *moments):
    """A loop of `seconds`: its moments (samples, when s, share), each as loud
    as its share says, and nothing else. What goes on all through it runs past
    the end, by MEET at most, and fades into the start."""
    whole = np.zeros(int((seconds + MEET) * SR))
    for y, at, share in moments:
        i = int(at * SR)
        if at + len(y) / SR > seconds + MEET:
            raise ValueError(f"{name}: the moment at {at} s runs over the end")
        whole[i:i + len(y)] += share * even(y)
    mean = np.sqrt(np.mean(whole[:int(seconds * SR)] ** 2))
    cut.save_loop(f"story-bed-{name}", whole, MEET, level=LOUDEST / loudest(whole) * mean / BED_RMS)


def swell(path, peak, rise, fall, above, run=1.0):
    """What comes up to `peak` (s) in a recording and goes again, at `run`
    times its speed: slowly in over `rise` s, and out over `fall`."""
    y = cut.load(path, peak - rise, peak + fall)
    return speed(fade(kept(y, above), rise * 0.95, fall * 0.95), run)


# Single waves: each comes in, hisses over the sand and leaves. Run a little
# slower: softer, and lower.
SURF = f"{AUSTRAL}/05_Ocean_Surf_Chuburna.mp3"
waves = [swell(SURF, peak, 1.7, 2.5, 550, 0.88) for peak in (198.5, 220.1, 226.0, 202.0)]
bed("surf", 32, (waves[0], 0.6, 1), (waves[1], 8.4, 0.75), (waves[2], 15.8, 0.9), (waves[3], 24.2, 0.7))
# Small water against stone, one lap at a time.
LAPS = [fade(kept(cut.load(f"wave_0{n}_cc0-11505__transitking__wavesound.flac"), 450), 0.35, 0.9) for n in (2, 3, 4)]
bed("lap", 28, (LAPS[0], 0.5, 1), (LAPS[1], 6.8, 0.7), (LAPS[2], 12.1, 0.85), (LAPS[1], 17.6, 0.8), (LAPS[2], 23.3, 0.65))

# Gusts over open stone.
STORM = "storm_arwen_2022.flac"
gusts = [swell(STORM, peak, rise, fall, 600) for peak, rise, fall in ((52.2, 1.5, 1.9), (59.3, 1.7, 1.8), (66.5, 1.5, 1.7))]
bed("wind", 36, (gusts[0], 0.6, 1), (gusts[1], 12.6, 0.7), (gusts[2], 24.8, 0.85))
# The same wind in a storm: gust after gust, and a breath between them.
bed("storm", 24, *((gusts[n], at, share) for n, at, share in (
    (0, 0.3, 1), (1, 6.2, 0.8), (2, 12.2, 0.95), (1, 18.4, 0.7))))


# Leaves that a breath of wind stirs: dry ones, moved by hand, many at once
# and a little way off, coming up and lying down again as one.
RUSTLES = cut.load("montageAudio-20120408_143301.mp3")


def stir(seconds, *takes):
    """Some of the rustles (from s, its length) over each other for `seconds`."""
    out = np.zeros(int(seconds * SR))
    step = (seconds - 1) / max(1, len(takes) - 1)
    for n, (start, length) in enumerate(takes):
        y = speed(RUSTLES[int(start * SR):int((start + length) * SR)], 0.8)
        y = even(fade(y, length * 0.45, length * 0.5))
        i = int(n * step * 0.8 * SR)
        part = y[:len(out) - i]
        out[i:i + len(part)] += part
    return fade(far(kept(out, 600, 5000), 0.2, 0.35)[:len(out)], seconds * 0.45, seconds * 0.5)


bed("leaves", 34, (stir(3.0, (5.3, 2.0), (8.9, 1.5), (3.6, 1.4)), 0.6, 1),
    (stir(2.4, (13.6, 1.3), (5.5, 1.7)), 12.3, 0.7),
    (stir(3.4, (9.0, 1.4), (11.2, 1.7), (19.0, 1.2), (5.3, 2.0)), 23.6, 0.85))

# Light rain: its drops, as they hit a gutter, and nothing of its rush nor of
# the two notes the gutter hums on (370 and 925 Hz).
drops = peaks(kept(cut.load("rain-gutter-loop_0.mp3", 12, 43), 1500, 6000), 0.14, 0.01, 0.03)
bed("rain", 28, (drops, 0, 1))
# A hearth: the wood crackling, without the fire's rush.
wood = [peaks(kept(cut.load(f), 600), 0.12, 0.008) for f in ("fire-1.wav", "fire-1_0.ogg")]
bed("hearth", 28, *((speed(wood[n], run), at, share) for n, at, run, share in (
    (0, 0.4, 1.0, 0.8), (1, 4.6, 0.9, 1.0), (0, 10.2, 0.85, 0.6), (1, 14.4, 1.05, 0.8),
    (0, 19.3, 1.1, 1.0), (1, 23.4, 0.95, 0.7))))
# A fountain's trickle: its small splashes over a thread of water, and not
# the rush under it.
FALLS = "x-sfx_100_v2/sfx100v2_loop_water_03.ogg"
splashes = peaks(kept(cut.load(FALLS), 1200, 5000), 0.25, 0.06, 0.25)
bed("trickle", 24, *((fade(speed(splashes, run), 0.4, 0.4)[:int(7 * SR)], at, share) for at, run, share in (
    (0, 1.0, 1), (6.6, 1.06, 0.9), (13.1, 0.96, 1), (19.9, 1.03, 0.9))))
# Under the ground: a drop, and after a long while another.
DRIPS = "atmosbasement.mp3_.flac"
drips = [far(fade(kept(cut.load(DRIPS, at, at + 0.7), 600), 0.01, 0.4), 0.6, 0.35) for at in (2.25, 5.5, 8.3)]
bed("drips", 32, (drips[0], 1.2, 1), (drips[1], 11.5, 0.7), (drips[2], 19.4, 0.85), (drips[1], 20.5, 0.45))
# A crowd, a way off: a cheer goes round the stands, and sinks again.
CROWD = "crowd_shouting_0.ogg"
bed("crowd", 32, *((swell(CROWD, peak, rise, fall, 500), at, share) for peak, rise, fall, at, share in (
    (9.6, 1.4, 2.2, 0.6, 1), (21.8, 1.3, 1.8, 11.6, 0.7), (12.2, 1.6, 2.0, 21.8, 0.85))))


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
