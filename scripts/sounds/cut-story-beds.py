"""Cut the beds under the story's comics (apps/client/src/sounds/story-bed-*)
from CC0 field recordings: each a stretch with nothing in it that would be
noticed coming round again, looped without a seam (sound_cut.py, save_loop).

Every one is cut off below 180 Hz: a phone doesn't play it, and the Hum lives
there (docs/audio/story-soundscapes.md, "The Hum stays clear"). Sources,
authors and licences: apps/client/src/sounds/CREDITS.md. Download those files
(unchanged) into one folder, unpack each archive there into x-<its name
without the ending>, and run:

    python3 scripts/sounds/cut-story-beds.py <downloads> <out>"""
import sys

from sound_cut import Cutter, highpass, lowpass

cut = Cutter(sys.argv[1], sys.argv[2])
AUSTRAL = "x-australwaves_cc0_ambience_pack/AustralWaves_CC0_Ambience_Pack"
MEET = 3.0


def bed(name, path, start, seconds, above=180, below=9000):
    y = cut.load(path, start, start + seconds + MEET)
    cut.save_loop(f"story-bed-{name}", lowpass(highpass(y, above), below), MEET)


# Waves rolling in and drawing back, five or six to a loop.
bed("surf", f"{AUSTRAL}/05_Ocean_Surf_Chuburna.mp3", 171, 28)
# Small water close by, against stone.
bed("lap", f"{AUSTRAL}/06_Cavern_Waves_Pico.mp3", 30, 24)
# Night insects by a river; the thin whistle over 6 kHz left out.
bed("night", f"{AUSTRAL}/09_Night_River_Crickets_Frogs.mp3", 97, 24, below=5600)
# Wind in a wood's leaves.
bed("leaves", f"{AUSTRAL}/08_Autumn_Forest_Morasko.mp3", 139, 24)
# Rain, steady.
bed("rain", f"{AUSTRAL}/01_Rainy_Morning_Wyoming.mp3", 463, 24)
# Wind over open stone.
bed("wind", "storm_arwen_2022.flac", 6, 28)
# A meadow by day: small birds all round, none near.
bed("meadow", "park_ambience_birds.wav", 94, 28)
# A hearth, crackling.
bed("hearth", "fire.wav", 1, 24, above=350)
# A crowd, a way off.
bed("crowd", "crowd_shouting_0.ogg", 1, 22, above=250, below=1800)
