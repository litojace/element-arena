"""The story's other mouths, each its own body, all made here and recorded by
nobody: the Sproutlings, Snoozaku's and Lumoth's yawns, a held breath, a street
that gasps, two of them talking behind a wall, the twins, and the world's own
hum with the wrong note in it. `size` is a throat's length, a newborn fawn's
being 1."""
import numpy as np
from scipy.signal import butter, sosfiltfilt
from throat import SR, air, mix, voice

MM = 480.0
# The hum as it was first recorded, and as the premiere tunes it (film.ts HUM_ON_DO).
WORLD_HZ = 212.0
# The Keepers' TI, and the twins' bell (ding.1.ogg), measured.
TI, BELL_HZ = 493.883, 266.35


def sprout(seed, lift):
    """A seed's hollow little body. It hums its one note all day and means it:
    straight on, hardly a quiver, a small lift where it likes it."""
    return voice(
        .82, .5, dict(shakes=.35, airy=.6), hz=MM, seconds=.84, seed=seed, rate=5.5,
        pitch=[(0, -.9), (.1, .1), (.5, 0), (.72, lift), (1, -.3)],
        level=[(0, 0), (.07, .9), (.5, 1), (.85, .8), (1, 0)],
        mouth=[(0, 0), (.5, .1), (1, 0)], air=[(0, .2), (1, .2)], quiver=[(0, .2), (1, .5)],
    )


def yawn(seconds, seed):
    """Snoozaku, huge and soft: the air goes in, the voice falls out of it with
    the jaw all the way down, and it shuts on a hum."""
    into, held = .30 * seconds, .70 * seconds
    size = 2.3
    drawn = air(into * 1.35, [(0, 0), (.3, .6), (.62, 1), (.75, .6), (1, 0)], [(0, 500), (.6, 900), (1, 1300)], 1.9, seed, [(0, .2), (1, 1)])
    sung = voice(
        size, 0, dict(shakes=.55, throb=2.2), hz=190, seconds=held, seed=seed, rate=4.5,
        pitch=[(0, -3), (.10, 5), (.26, 7), (.5, 3.5), (.72, -.5), (.88, -4), (1, -6)],
        level=[(0, 0), (.08, .7), (.24, 1), (.55, .85), (.76, .5), (.9, .42), (1, 0)],
        mouth=[(0, .3), (.15, .9), (.5, 1), (.7, .55), (.8, .08), (1, 0)],
        air=[(0, .8), (.12, .4), (.5, .35), (.75, .5), (1, .7)], quiver=[(0, .1), (.4, .5), (1, .4)],
    )
    out = air(held, [(0, 0), (.1, .4), (.5, 1), (.75, .35), (1, 0)], [(0, 1100), (.5, 800), (1, 420)], 1.9, seed + 1, [(0, .6), (.5, 1), (.78, 0), (1, 0)])
    return mix((drawn, 0, .34), (sung, into * .93, 1), (out, into * .93, .20))


def small_yawn(seed=6):
    """Lumoth, tiny and woolly: most of it is a squeak it can't help at the top."""
    drawn = air(.58, [(0, 0), (.4, .7), (.66, 1), (.8, .5), (1, 0)], [(0, 1100), (1, 2200)], .8, seed, [(0, .2), (1, .9)])
    sung = voice(
        .78, .15, dict(shakes=.8), hz=560, seconds=1.15, seed=seed, rate=8,
        pitch=[(0, -5), (.14, 3), (.3, 6), (.42, 4.5), (.66, 0), (.84, -4), (1, -6)],
        level=[(0, 0), (.1, .6), (.28, 1), (.5, .7), (.74, .35), (.86, .3), (1, 0)],
        mouth=[(0, .2), (.2, .9), (.45, 1), (.68, .5), (.78, .05), (1, 0)],
        air=[(0, .6), (.25, .35), (.6, .5), (1, .8)], quiver=[(0, .1), (.5, .5), (1, .3)],
    )
    return mix((drawn, 0, .22), (sung, .41, 1))


def held_breath():
    """The newborn stops its breath: in, quick and small, and held. No voice."""
    return air(.3, [(0, 0), (.12, .5), (.62, 1), (.74, .25), (1, 0)], [(0, 1300), (.7, 2500), (1, 2700)], .85, 9, [(0, .15), (.6, .7), (1, .1)])


# (size, Hz) of nine in the street, big and small.
STREET = [(1.0, 400), (.85, 520), (1.2, 330), (1.4, 265), (.95, 450), (1.1, 360), (1.6, 230), (.8, 590), (1.25, 300)]


def crowd_gasp(seed=12):
    """A breath in, then an "ooh", none of them quite together."""
    rng = np.random.default_rng(seed)
    parts = []
    for i, (size, hz) in enumerate(STREET):
        at = rng.uniform(0, .13)
        color = [(0, 900 / size**.5), (1, 1700 / size**.5)]
        parts.append((air(.46, [(0, 0), (.25, .7), (.6, 1), (.75, .5), (1, 0)], color, size, 40 + i, [(0, .2), (1, .8)]), at, .16))
        seconds, up = rng.uniform(.8, 1.15), rng.uniform(2, 4.5)
        ooh = voice(
            size, .35, dict(airy=1.3, shakes=.6), hz=hz, seconds=seconds, seed=60 + i, rate=rng.uniform(5, 7),
            pitch=[(0, -2), (.18, up * .6), (.4, up), (.75, up * .3), (1, -3)],
            level=[(0, 0), (.2, .9), (.5, 1), (.8, .5), (1, 0)],
            mouth=[(0, .1), (.3, .45), (.7, .35), (1, .1)], air=[(0, .5), (.3, .25), (1, .6)], quiver=[(0, .1), (1, .4)],
        )
        parts.append((ooh, at + .33 + rng.uniform(0, .12), rng.uniform(.28, .5)))
    return mix(*parts)


def muffled(seconds=2.2, seed=31):
    """Two of them on the other side of a wall: the tune of talk, no words."""
    rng = np.random.default_rng(seed)
    bodies = [(1.7, 175), (1.25, 250)]
    parts, t = [], .05
    for who, syllables in ((0, 4), (1, 3), (0, 3)):
        size, hz = bodies[who]
        for k in range(syllables):
            long, fall = rng.uniform(.13, .24), -3.5 * k / syllables
            said = voice(
                size, .1, hz=hz, seconds=long, seed=int(rng.integers(999)), rate=5,
                pitch=[(0, fall + rng.uniform(-1, 1)), (.4, fall + rng.uniform(0, 2.5)), (1, fall - rng.uniform(1, 3))],
                level=[(0, 0), (.25, 1), (.7, .8), (1, 0)], mouth=[(0, 0), (.4, rng.uniform(.3, 1)), (1, 0)],
                air=[(0, .2), (1, .3)], quiver=[(0, .1), (1, .1)],
            )
            parts.append((said, t, rng.uniform(.6, 1)))
            t += long + rng.uniform(-.02, .03)
        t += .12
    y = np.resize(np.append(mix(*parts), np.zeros(int(seconds * SR))), int(seconds * SR))
    return sosfiltfilt(butter(3, 520, fs=SR, output="sos"), y)


# Big bodies under the ground: (times the note, size, level, cents off). The
# same again a little flat, so it beats; octaves over it, for a phone's speaker.
WORLD = [(1, 2.3, 1, 0), (1, 2.0, .8, -35), (2, 1.7, .5, 3), (2, 1.5, .35, -33), (3, 1.3, .16, 0), (4, 1.1, .10, 2)]


def world(seconds, pitch, level, seed):
    return mix(*[
        (voice(
            size, .15, dict(shakes=.3, throb=1.5, airy=.7), hz=WORLD_HZ * times * 2 ** (cents / 1200), seconds=seconds, seed=seed + i, rate=4,
            pitch=pitch, level=level, mouth=[(0, 0), (.45, .22), (1, 0)], air=[(0, .3), (.4, .15), (1, .35)], quiver=[(0, .1), (.5, .3), (1, .2)],
        ), 0, loud)
        for i, (times, size, loud, cents) in enumerate(WORLD)
    ])


def hum():
    """The Vale's hum, swelling once."""
    return world(1.6, [(0, -.6), (.15, 0), (.85, 0), (1, -.5)], [(0, 0), (.1, .35), (.25, .45), (.42, .95), (.55, 1), (.7, .55), (.84, .35), (1, 0)], 70)


def sour():
    """The wrong note: the same hum, bending 90 cents flat."""
    return world(1.02, [(0, 0), (.25, 0), (.75, -.9), (1, -1)], [(0, 0), (.07, .9), (.6, 1), (.8, .5), (1, 0)], 80)


def two_throats(bell, seconds=2.6):
    """The twins' one note and one bell: Fizz small and bright, Crackle broader."""
    rate = 2 * TI / BELL_HZ
    rung = np.interp(np.arange(0, len(bell) - 1, rate), np.arange(len(bell)), bell)
    held = dict(
        hz=TI, seconds=2.5, pitch=[(0, -.7), (.06, 0), (1, 0)], level=[(0, 0), (.05, 1), (.45, .8), (1, 0)], quiver=[(0, .1), (1, .5)],
    )
    fizz = voice(.88, -.1, dict(shakes=.35), seed=90, rate=6.5, mouth=[(0, .1), (.2, .5), (1, .15)], air=[(0, .2), (1, .25)], **held)
    crackle = voice(1.35, .1, dict(shakes=.5), seed=95, rate=5, mouth=[(0, 0), (.2, .25), (1, .05)], air=[(0, .3), (1, .35)], **held)
    return mix((rung, 0, .8), (fizz, .02, .6), (crackle, .05, .6))[: int(seconds * SR)]
