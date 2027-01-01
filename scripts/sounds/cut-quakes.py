"""Cut the story's three earthquakes (apps/client/src/sounds/): far off,
underfoot, and the big one (owner, 31 Dec: "tiếng nghe ko giống động đất").

Each is the ground's growl, which swells up to the picture's jolt and dies
away with its dust, and over it, quieter, the pebbles and the sand it
shakes loose. Sources and licences: apps/client/src/sounds/CREDITS.md.
Download those files (unchanged) into one folder, unpack each archive there
into x-<its name without the ending>, and run:

    python3 scripts/sounds/cut-quakes.py <downloads> <out>

Then set their levels with scripts/sounds/measure.spec.ts."""
import sys

import numpy as np
from sound_cut import SR, Cutter, highpass, lowpass, mix, speed

cut = Cutter(sys.argv[1], sys.argv[2])
load, save = cut.load, cut.save
FALLING = "x-sfx_breaking_and_falling/bfh1_rock_falling_0{}.ogg"
PEBBLES = [load(FALLING.format(n)) for n in (1, 3, 5, 7, 8, 9)]
PEBBLES = [p / np.abs(p).max() for p in PEBBLES]


def even(y):
    """At one level, whatever the recording's was."""
    return y / np.sqrt(np.mean(y ** 2))


def swell(seconds, jolt, sharp):
    """In slowly, hardest at `jolt` seconds, then away to nothing."""
    t = np.arange(int(seconds * SR)) / SR
    rise = np.sin(np.pi / 2 * np.minimum(1, t / jolt)) ** sharp
    left = np.clip((seconds - t) / (seconds - jolt), 0, 1)
    return rise * left ** 1.6


def unsteady(n, rng, deep):
    """Shudders, never two alike: some 9 a second, on a slower heave."""
    def wander(rate):
        knots = rng.uniform(0, 1, int(n / SR * rate) + 3)
        return np.interp(np.arange(n) * rate / SR, np.arange(len(knots)), knots)
    return 1 - deep + deep * (0.65 * wander(18) ** 1.5 + 0.35 * wander(5)) * 1.8


def growl(seconds, jolt, rng, deep, top, drive, sharp):
    """The ground: a deep roll with thunder in it, driven until its overtones
    sound, as a phone's speaker plays nothing under some 200 Hz."""
    n = int(seconds * SR)
    roll = load("rumble.wav", 5.0, 5.5 + seconds)[:n]
    thunder = speed(load("x-sfx_100_v2/sfx100v2_thunder_01.ogg", 0.75, 3.2), 0.72)
    thunder = np.pad(thunder, (0, max(0, n - len(thunder))))[:n]
    deepest = even(roll) + 0.5 * even(thunder)
    deepest = deepest * unsteady(n, rng, deep) * swell(seconds, jolt, sharp)
    driven = np.tanh(drive * deepest) + 0.25 * np.tanh(drive * deepest) ** 2
    y = 0.3 * even(lowpass(highpass(deepest, 45), 200)) + even(
        lowpass(highpass(driven, 210), top)
    )
    return y * swell(seconds, jolt, 0.5) ** 0.5


def loose(seconds, jolt, rng, stones, size):
    """Pebbles hopping where it shakes, most at the jolt, and after it."""
    out = np.zeros(int((seconds + 1) * SR))
    when = jolt + rng.gamma(2.0, seconds / 9, stones) - 0.12
    for at in when[when < seconds - 0.25]:
        pebble = speed(PEBBLES[rng.integers(len(PEBBLES))], rng.uniform(*size))
        pebble = pebble[: int(0.35 * SR)]
        pebble = pebble * np.linspace(1, 0, len(pebble)) ** 0.5
        i = int(max(0, at) * SR)
        out[i:i + len(pebble)] += pebble * rng.uniform(0.25, 1)
    return out[: int(seconds * SR)]


def sand(seconds, jolt):
    """What trickles down after the jolt: a cave-in's hiss, no stones."""
    hiss = highpass(load("cave_in_-_starninjas_0.ogg", 0.6, 0.6 + seconds), 1800)
    return even(hiss) * swell(seconds, min(seconds * 0.45, jolt + 0.3), 1)


def quake(name, seed, seconds, jolt, ground, pebbles=None, trickle=0):
    """One size: its growl, and what it shakes loose: pebbles (their level,
    how many, how fast they run) and sand, at a level."""
    rng = np.random.default_rng(seed)
    low = growl(seconds, jolt, rng, **ground)
    low = low / np.abs(low).max()
    parts = [(low, 0, 1)]
    if pebbles:
        level, *how = pebbles
        parts.append((loose(seconds, jolt, rng, *how), 0, level))
    if trickle:
        parts.append((sand(seconds, jolt), 0, trickle))
    y = mix(*parts)
    end = int(0.25 * SR)
    y[-end:] *= np.cos(np.linspace(0, np.pi / 2, end)) ** 2
    save(name, y)


# The mountain, a long way off: slow to come, its top lost on the way.
quake("story-quake-far", 11, 2.3, 0.6,
      dict(deep=0.65, top=420, drive=1.1, sharp=2))
# Underfoot: pebbles hop, sand trickles.
quake("story-quake", 7, 2.5, 0.35,
      dict(deep=0.8, top=560, drive=1.6, sharp=1.5), (0.3, 16, (0.9, 1.4)), 0.022)
# The mountain shakes.
quake("story-quake-big", 23, 3.1, 0.4,
      dict(deep=0.9, top=700, drive=2.4, sharp=1.2), (0.42, 30, (0.6, 1.2)), 0.035)
