"""The song everybody in the Vale hums, DO RE MI SOL, as the premiere has it
(story/premiere/film.ts): the player coming along the meadow, two villagers by
the sea, a sheep that gives it all it has, and the one that hums it wrong.
Nothing here is recorded: every throat is made, as in mouths.py."""
import numpy as np
from mouths import WORLD, mix
from throat import voice

DO = 523.251
SONG = dict(do=0, re=2, mi=4, sol=7)
LAST = "sol"
# In nobody's voice: a plain small body, like the eighth note's (keepers.py).
PLAYER = dict(size=1.12, soft=.15, temper=dict(shakes=.35, airy=.7))
# The blue one by the water and the pink one beside it.
PUDDLE, CORAL = dict(size=1.45, soft=.2), dict(size=1.0, soft=.4)


def hummed(body, note, seconds, held, seed):
    """One "hm" of it: the nose opens it (h), the lips stay shut (m), and it
    leans up into its note. The last is held, and smiles."""
    temper = dict(shakes=.35, airy=.7) | body.get("temper", {})
    smile = .22 if held else .1
    return voice(
        body["size"], body["soft"], temper, hz=DO * 2 ** (SONG[note] / 12), seconds=seconds, seed=seed, rate=5.5,
        pitch=[(0, -1.6), (.18, .05), (.6, 0), (.85, 0 if held else -.1), (1, -.7)],
        level=[(0, 0), (.1, .55), (.24, 1), (.62, .85), (.84, .5), (1, 0)],
        mouth=[(0, .05), (.3, smile), (.8, smile / 2), (1, 0)],
        air=[(0, .75), (.14, .22), (.8, .2), (1, .5)], quiver=[(0, 0), (.5, .15), (1, .7 if held else .2)],
    )


def player(take):
    """Walking along, pleased with the day; `take` 0 or 1."""
    return {n: hummed(PLAYER, n, .74 if n == LAST else .38, n == LAST, 400 + 10 * take + i) for i, n in enumerate(SONG)}


def two_of_them():
    """Swaying, never quite together."""
    said = {}
    for i, n in enumerate(SONG):
        long = .95 if n == LAST else .56
        said[n] = mix((hummed(PUDDLE, n, long, n == LAST, 430 + i), 0, .8), (hummed(CORAL, n, long * .94, n == LAST, 440 + i), .035, .7))
    return said


def sheep(seed=450):
    """"mmMEHHhh~": it holds the hum in, and then the mouth falls open, on SOL
    an octave under the player's, and it shakes all over like wool."""
    return voice(
        1.45, -.05, dict(shakes=1, trill=8.5, throb=5.5), hz=DO / 2 * 2 ** (SONG["sol"] / 12), seconds=1.28, seed=seed,
        pitch=[(0, -2.5), (.12, -.4), (.24, 0), (.34, 1.3), (.5, .2), (.75, 0), (.9, -.8), (1, -2.5)],
        level=[(0, 0), (.06, .4), (.22, .5), (.32, 1), (.6, .95), (.78, .6), (.9, .25), (1, 0)],
        mouth=[(0, 0), (.22, .03), (.33, .85), (.6, .75), (.8, .5), (1, .25)],
        air=[(0, .2), (.3, .15), (.65, .25), (.85, .7), (1, .95)], quiver=[(0, .05), (.24, .1), (.36, .8), (.7, .9), (1, .5)],
    )


# A semitone over SOL and one under LA: in no Keeper's place.
NOWHERE = DO / 4 * 2 ** (8 / 12)


def wrong(seed=460):
    """"hMm... mm?", from far off: the world's own hum, sure of itself and
    wrong; then it asks."""
    def deep(seconds, pitch, level, first):
        return mix(*[
            (voice(size, .15, dict(shakes=.4, throb=1.5, airy=.8), hz=NOWHERE * times * 2 ** (cents / 1200), seconds=seconds, seed=first + i, rate=4,
                   pitch=pitch, level=level, mouth=[(0, 0), (.45, .25), (1, 0)], air=[(0, .5), (.3, .15), (1, .4)], quiver=[(0, .1), (1, .5)]), 0, loud)
            for i, (times, size, loud, cents) in enumerate(WORLD)
        ])
    sure = deep(.95, [(0, -1.5), (.2, -.1), (.45, .2), (.7, 0), (1, -.5)], [(0, 0), (.15, .35), (.45, 1), (.75, .6), (1, 0)], seed)
    asks = deep(.85, [(0, -.5), (.3, -.1), (.55, .1), (.8, 1.9), (1, 2.1)], [(0, 0), (.18, .7), (.5, .6), (.8, .55), (1, 0)], seed + 10)
    return mix((sure, 0, 1), (asks, 1.1, .62))


def performances():
    """Every one, by the name of its file."""
    said = {f"song-{n}": y for n, y in player(0).items()}
    said |= {f"song-{n}-2": y for n, y in player(1).items()}
    said |= {f"song-{n}-by-two": y for n, y in two_of_them().items()}
    return said | {"song-sheep": sheep(), "song-wrong": wrong()}
