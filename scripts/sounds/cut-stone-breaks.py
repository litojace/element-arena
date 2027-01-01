"""Cut the sounds of Terradon's stone coming off it, chapter 1's opening
(owner, 31 Dec: "lúc rùa rả đá xuống hiện ra có âm thanh rã đất đá nữa").

Short ones, each for one thing seen: a pebble, a crack, a piece that lets go,
a piece that lands, the dust after the last. The game plays them on the
picture's own times (story/comic/stone-sounds.ts), so none is longer than what
it belongs to, and together they last as long as the picture does.

Sources and licences: apps/client/src/sounds/CREDITS.md. Download those files
(unchanged) into one folder, unpack each archive there into x-<its name
without the ending>, and run:

    python3 scripts/sounds/cut-stone-breaks.py <downloads> <out>

Then set their levels with scripts/sounds/measure.spec.ts."""
import sys

import numpy as np
from sound_cut import SR, Cutter, fade, far_off, highpass, mix, speed

cut = Cutter(sys.argv[1], sys.argv[2])
load, save = cut.load, cut.save

ROCK = "x-sfx_breaking_and_falling/bfh1_rock_{}.ogg"
STONES = "x-80-CC0-RPG-SFX_0/stones_0{}.ogg"
STEP = "x-Fantozzi-footsteps/Fantozzi-footsteps/ogg/Fantozzi-Stone{}.ogg"
CAVE_IN = "cave_in_-_starninjas_0.ogg"


def full(y):
    """At full height, whatever the recording's was."""
    return y / np.abs(y).max()


def struck(y, dies):
    """From its first blow on, dying away in `dies` seconds: what is heard
    starts with the picture, and its own echo never covers it."""
    first = int(np.argmax(np.abs(y) > 0.3 * np.abs(y).max()))
    y = y[max(0, first - int(0.001 * SR)):]
    return full(y * np.exp(-np.arange(len(y)) / (dies / 3 * SR)))


def grit(start, seconds, factor=0.8):
    """Small stones running, `start` seconds into a handful of them poured."""
    return full(speed(load(STONES.format(3), start, start + seconds * factor), factor))


# A pebble on the road: one tap, and its little bounce.
for n, (stones, start, end) in enumerate([(4, 0.01, 0.1), (1, 0.18, 0.27), (1, 0.04, 0.14)], 1):
    tap = struck(speed(load(STONES.format(stones), start, end), 0.85), 0.1)
    save(f"story-stone-pebble-{n}", fade(far_off(tap, 2600), 0.001, 0.05))

# The stone splits: one dry crack, run slower, as a big stone's.
CRACKS = [("falling_02", 0.0, 0.1, 0.72), ("hit_01", 0.0, 0.1, 0.5), ("breaking_02", 0.44, 0.54, 0.5)]
for n, (take, start, end, factor) in enumerate(CRACKS, 1):
    split = struck(speed(load(ROCK.format(take), start, end), factor), 0.16)
    save(f"story-stone-crack-{n}", fade(far_off(split, 2800), 0.001, 0.06))

# A piece lets go: earth and stone crumble where it was, and run after it.
for n, (start, stones) in enumerate([(0.75, 0.02), (1.7, 0.16), (2.6, 0.3)], 1):
    earth = full(far_off(load(CAVE_IN, start, start + 0.4), 2400))
    save(
        f"story-stone-loose-{n}",
        fade(far_off(mix((earth, 0, 0.7), (grit(stones, 0.36), 0.02, 0.8)), 2800), 0.02, 0.3),
    )

# A piece lands: a heavy knock of stone, and its grit running after.
KNOCKS = [("L1", "falling_02", 0.46, 0.08), ("R2", "falling_04", 0.4, 0.2), ("L3", "falling_08", 0.42, 0.3)]
for n, (step, rock, factor, stones) in enumerate(KNOCKS, 1):
    body = struck(speed(load(STEP.format(step)), 0.55), 0.2)
    hit = struck(speed(load(ROCK.format(rock), 0.0, 0.12), factor), 0.16)
    knock = mix((highpass(body, 70), 0, 0.9), (hit, 0, 1), (grit(stones, 0.3), 0.06, 0.16))
    save(f"story-stone-knock-{n}", fade(far_off(knock, 2800)[: int(0.36 * SR)], 0.001, 0.2))

# The dust after the last of them: fine earth, settling.
save("story-stone-dust", fade(far_off(load(CAVE_IN, 3.1, 3.75), 1500), 0.06, 0.5))
