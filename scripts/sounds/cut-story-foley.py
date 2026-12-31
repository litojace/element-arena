"""Cut the small sounds of the story's comics (apps/client/src/sounds/):
steps, sitting down, cloth, a card, a stone, and what a place sounds now and
then (a bird, a far gull, a frog). Several takes of each, so none repeats
like a machine (story/comic/cues/takes.ts).

Sources, authors and licences: apps/client/src/sounds/CREDITS.md. Download
those files (unchanged) into one folder, unpack each archive there into
x-<its name without the ending>, and run:

    python3 scripts/sounds/cut-story-foley.py <downloads> <out>

Then set their levels with scripts/sounds/measure.spec.ts."""
import sys

from sound_cut import Cutter, fade, highpass, lowpass, mix, speed

cut = Cutter(sys.argv[1], sys.argv[2])
load, save = cut.load, cut.save

FANTOZZI = "x-Fantozzi-footsteps/Fantozzi-footsteps/ogg/Fantozzi"
KENNEY = "x-RPGsounds_Kenney/OGG"
WALKS = "x-%5Bkdd%5DDifferentSteps_0"
PAPER = "x-sounds_6/WAV/Paper Sound -"
WATER = "x-water-splash-slime-sfx"

# Paws on the ground: soft earth, stone, planks.
for n, take in enumerate(["SandL1", "SandR2", "SandL3"], 1):
    save(f"story-step-ground-{n}", fade(lowpass(load(f"{FANTOZZI}-{take}.ogg"), 5200), 0.005, 0.12))
for n, take in enumerate(["StoneL2", "StoneR1", "StoneL3"], 1):
    save(f"story-step-stone-{n}", fade(load(f"{FANTOZZI}-{take}.ogg"), 0.003, 0.12))
for n in (1, 2, 3):
    save(f"story-step-planks-{n}", fade(highpass(load(f"{WALKS}/wood0{n}.ogg"), 90), 0.003, 0.08))

# Somebody sits down: the ground gives, cloth or fur settles after it.
for n, (ground, cloth) in enumerate([("SandL2", "cloth3"), ("SandR3", "cloth1")], 1):
    save(
        f"story-sit-{n}",
        fade(
            mix(
                (speed(load(f"{FANTOZZI}-{ground}.ogg"), 0.72), 0, 1),
                (load(f"{KENNEY}/{cloth}.ogg"), 0.1, 1.6),
            ),
            0.01,
            0.2,
        ),
    )
# Lands from a leap: the same ground, quicker and harder.
for n, ground in enumerate(["SandR1", "SandL1"], 1):
    save(
        f"story-land-{n}",
        fade(
            mix(
                (speed(load(f"{FANTOZZI}-{ground}.ogg"), 0.8), 0, 1),
                (load(f"{KENNEY}/footstep00.ogg"), 0, 0.5),
            ),
            0.003,
            0.15,
        ),
    )
# A single stone comes down on stone: a big one, so slower.
for n, (stone, rate) in enumerate([("StoneL1", 0.62), ("StoneR2", 0.7)], 1):
    save(f"story-stone-lands-{n}", fade(speed(load(f"{FANTOZZI}-{stone}.ogg"), rate), 0.003, 0.2))
# A paw set on wood: a door, a boat's side.
for n, tap in enumerate(["wood02", "wood03"], 1):
    save(f"story-paw-on-wood-{n}", fade(speed(load(f"{WALKS}/{tap}.ogg"), 1.35), 0.003, 0.08))
# A card or a letter turned over in the paws.
save("story-card-1", fade(load(f"{PAPER} 1.wav"), 0.02, 0.12))
save("story-card-2", fade(load(f"{PAPER} 3.wav"), 0.02, 0.16))
# Cloth, or a body turning round in it.
save("story-cloth-1", fade(load(f"{KENNEY}/cloth1.ogg", 0.04), 0.01, 0.1))
save("story-cloth-2", fade(load(f"{KENNEY}/cloth2.ogg", 0.04), 0.01, 0.1))
# Feet into shallow water.
save("story-paddle-1", fade(load(f"{WATER}/splash_03.ogg", 0.01, 0.5), 0.004, 0.2))
save("story-paddle-2", fade(load(f"{WATER}/splash_12.ogg", 0.03, 0.55), 0.004, 0.2))
# A few leaves stir.
save("story-rustle-1", fade(highpass(load(f"{WALKS}/leaves01.ogg"), 300), 0.06, 0.15))
save("story-rustle-2", fade(highpass(load(f"{WALKS}/leaves02.ogg"), 300), 0.06, 0.2))

# A small bird, near enough to pick out: three of them.
for n, (a, b) in enumerate([(6.74, 8.1), (1.44, 2.96), (5.04, 5.52)], 1):
    save(f"story-bird-{n}", fade(highpass(load("birds-isaiah658_0.ogg", a, b), 900), 0.03, 0.12))
# Gulls a long way out: the top of the call lost on the way.
for n, (call, a, b) in enumerate([("5", 0.1, 1.3), ("4", 0.08, 0.85), ("7", 0.02, 0.76)], 1):
    save(f"story-far-gull-{n}", fade(lowpass(load(f"Seagull%20Ambient%20{call}.wav", a, b), 4200), 0.06, 0.2))
# Frogs in the reeds.
for n, call in enumerate(["croak_02", "croak_03", "croak_04"], 1):
    save(f"story-reed-frog-{n}", fade(highpass(load(f"{call}.mp3", 0, 0.7 if n == 2 else None), 200), 0.005, 0.06))
