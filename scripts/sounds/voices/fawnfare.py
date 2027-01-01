"""Everything Fawnfare says in the story, one performance a place.

The voice is the owner's choice of three (1 Jan 2027: "Nai con giọng 1"): a
real kitten-small mew, sung again at the story's notes with the mouth a little
open. Each place has its own feeling and its own take, so no two are copies.
The pitches are the plot's: MM is the note every small hum is on, DO the
Keepers' C5. How flat it sings is the story's too."""
from throat import SR, Animal, Take, resung

MM = 480.0
DO = 523.25
TEMPER = dict(shakes=.5, opens=1.5, ajar=.38)
on = lambda semitones: MM * 2 ** (semitones / 12)
note = lambda semitones: DO * 2 ** (semitones / 12)

# Shapes that come back: (share of the take, value).
SHUT = [(0, 0), (.4, .08), (1, 0)]
A_LITTLE = [(0, 0), (.4, .2), (.8, .1), (1, 0)]
SOFT = [(0, 0), (.14, .85), (.5, 1), (.78, .65), (1, 0)]
STOPPED = [(0, 0), (.18, .95), (.72, 1), (.86, .2), (1, 0)]
AIRY = [(0, .45), (.2, .2), (.7, .25), (1, .6)]
CALM = [(0, .1), (.5, .3), (1, .4)]
AFRAID = [(0, .3), (.4, .7), (1, .9)]
STILL = [(0, 0), (1, 0)]


def act(hz, seconds, seed, pitch, level, mouth, air, quiver, rate=8.5):
    """How a feeling goes: pitch (semitones off `hz`), how hard it blows, its
    mouth, its breath, how much it shakes and how fast."""
    return dict(hz=hz, seconds=seconds, seed=seed, rate=rate, pitch=pitch, level=level, mouth=mouth, air=air, quiver=quiver)


ACTS = {
    # Chapter 2, in the dark: a first try, low, and it stops. Then once more, on the note but for a
    # hair.
    "starts": act(
        on(-.5), .32, 101,
        [(0, -2.5), (.4, -.2), (1, -.8)],
        STOPPED, SHUT,
        AIRY, CALM, 8.5,
    ),
    "starts-again": act(
        on(-.15), .84, 102,
        [(0, -2), (.2, -.3), (.5, .2), (.8, 0), (1, -.9)],
        SOFT, A_LITTLE,
        AIRY, CALM, 8.5,
    ),
    # Chapter 3: it feels for the note from under it. Nearer. Got it, an octave too high and far too
    # loud.
    "misses": act(
        on(2), .74, 5,
        [(0, -3.2), (.25, -1.1), (.5, .5), (.72, -.2), (1, -1.2)],
        [(0, 0), (.15, .5), (.45, .9), (.7, .7), (1, 0)], [(0, 0), (.45, .18), (.8, .02), (1, 0)],
        [(0, .45), (.3, .2), (1, .45)], [(0, .1), (.5, .35), (1, .5)], 7.5,
    ),
    "closer": act(
        on(4), .56, 8,
        [(0, -1.6), (.14, .1), (.6, 0), (.85, .6), (1, 1.6)],
        [(0, 0), (.1, .9), (.55, 1), (.85, .6), (1, 0)], [(0, .02), (.4, .25), (.75, .2), (1, .05)],
        [(0, .3), (.2, .12), (1, .3)], [(0, .1), (.5, .25), (1, .2)], 8.5,
    ),
    "got-it": act(
        on(16), .44, 13,
        [(0, -5), (.16, .4), (.5, .2), (.8, -.3), (1, -3)],
        [(0, 0), (.1, 1), (.6, 1), (.82, .7), (1, 0)], [(0, .1), (.25, .6), (.6, .75), (1, .3)],
        [(0, .3), (.2, .1), (1, .3)], [(0, .2), (.3, .6), (1, .6)], 12,
    ),
    # Chapter 4: it knows how now, and likes it. The third breaks off: voices.
    "pleased": act(
        on(0), .84, 111,
        [(0, -1.5), (.12, .2), (.5, .1), (.8, .7), (1, .2)],
        SOFT, A_LITTLE,
        AIRY, CALM, 8.5,
    ),
    "pleased-2": act(
        on(0), .78, 112,
        [(0, -1), (.15, .4), (.4, -.1), (.7, .2), (1, -.8)],
        SOFT, A_LITTLE,
        AIRY, CALM, 7.5,
    ),
    "breaks-off": act(
        on(0), .42, 113,
        [(0, -1.5), (.25, .2), (.7, .1), (1, 1.2)],
        STOPPED, SHUT,
        AIRY, [(0, .1), (.7, .3), (1, .8)], 8.5,
    ),
    "behind-the-nest": act(
        on(0), .84, 114,
        [(0, -2), (.2, .1), (.6, 0), (1, -1.4)],
        SOFT, SHUT,
        AIRY, CALM, 7,
    ),
    # Chapter 5: under the bench, caught, and trying to be small. That night: is anybody there? And
    # again, smaller.
    "hides": act(
        on(5), .66, 3,
        [(0, -2.2), (.14, .5), (.45, .1), (.75, -.1), (1, -1.6)],
        [(0, 0), (.1, .9), (.35, .75), (.55, .8), (.8, .3), (1, 0)], [(0, 0), (.3, .08), (.6, .05), (1, 0)],
        [(0, .5), (.15, .22), (.7, .3), (1, .7)], [(0, .2), (.4, .6), (1, .9)], 10.5,
    ),
    "checks": act(
        on(0), .8, 121,
        [(0, -1.8), (.2, 0), (.55, -.1), (.85, 1.3), (1, 1.8)],
        SOFT, SHUT,
        AIRY, AFRAID, 8.5,
    ),
    "checks-again": act(
        on(0), .66, 122,
        [(0, -1.4), (.2, .1), (.6, -.3), (1, -1.6)],
        [(0, 0), (.2, .8), (.5, .8), (.75, .4), (1, 0)], SHUT,
        [(0, .6), (.25, .3), (1, .8)], AFRAID, 8.5,
    ),
    # Chapter 6, in the wall, near somebody warm.
    "in-the-wall": act(
        on(9), .68, 131,
        [(0, -2.5), (.14, .3), (.5, 0), (1, -1.5)],
        SOFT, SHUT,
        AIRY, AFRAID, 11,
    ),
    # Chapter 7: inside the rail. Cut off mid-hum. And where it heard them and shrinks away.
    "in-the-rail": act(
        on(0), .84, 141,
        [(0, -1.5), (.18, .1), (.5, .2), (1, -.8)],
        SOFT, SHUT,
        AIRY, CALM, 8.5,
    ),
    "cut-off": act(
        on(0), .36, 143,
        [(0, -1.5), (.3, .2), (1, .6)],
        STOPPED, SHUT,
        AIRY, AFRAID, 8.5,
    ),
    "hears-them": act(
        on(0), 1.1, 142,
        [(0, -1.5), (.12, .1), (.45, .1), (.64, -.2), (1, -2)],
        [(0, 0), (.1, .9), (.5, .95), (.64, .7), (.82, .22), (1, 0)], SHUT,
        [(0, .4), (.15, .2), (.6, .3), (1, .9)], AFRAID, 8.5,
    ),
    # The night of the answer: it stops itself. It can't help it. And it answers: it climbs, its voice
    # cracks, and it holds a third of a semitone flat, as loud as it can.
    "stops-itself": act(
        on(0), .27, 144,
        [(0, -1.5), (.4, .1), (1, .4)],
        STOPPED, SHUT,
        AIRY, CALM, 8.5,
    ),
    "cant-help-it": act(
        on(0), .84, 145,
        [(0, -2.2), (.25, 0), (.6, .3), (.85, .8), (1, .3)],
        [(0, 0), (.3, .5), (.65, 1), (.85, .8), (1, 0)], A_LITTLE,
        AIRY, CALM, 8.5,
    ),
    "answers": act(
        note(-.35), 1.96, 146,
        [(0, -3), (.08, -2.6), (.28, -.5), (.31, 1.9), (.335, -1.3), (.37, 0), (.9, 0), (1, -.5)],
        [(0, 0), (.06, .4), (.27, .7), (.31, .25), (.36, .75), (.7, 1), (.92, .9), (1, 0)], [(0, 0), (.3, .2), (.45, .35), (.8, .6), (1, .3)],
        [(0, .4), (.1, .2), (.3, .5), (.36, .12), (1, .25)], [(0, .1), (.5, .3), (1, .6)], 7.5,
    ),
    # The finale: out between two hooves, which press harder. A hiccup: one small jump of the voice.
    "slips-out": act(
        on(0), .84, 21,
        [(0, -1.8), (.16, .2), (.42, .5), (.7, -.6), (1, -2.4)],
        [(0, 0), (.14, .85), (.4, 1), (.58, .5), (.72, .55), (1, 0)], [(0, 0), (.4, .06), (1, 0)],
        [(0, .5), (.2, .25), (.6, .35), (1, .8)], [(0, .15), (.45, .45), (1, .8)], 9,
    ),
    "hic": act(
        on(5), .17, 34,
        [(0, -4), (.35, 1.5), (.6, 3), (1, 6)],
        [(0, 0), (.12, 1), (.5, .9), (.72, .25), (1, 0)], [(0, .1), (.5, .5), (1, .2)],
        [(0, .15), (.5, .2), (1, .7)], STILL, 8,
    ),
    "hic-2": act(
        on(5), .17, 35,
        [(0, -3), (.3, 2), (.6, 2.5), (1, 7)],
        [(0, 0), (.1, 1), (.45, .8), (.7, .3), (1, 0)], [(0, .1), (.5, .6), (1, .1)],
        [(0, .15), (.5, .2), (1, .8)], STILL, 8.5,
    ),
    # Hm? One hoof off its mouth.
    "asks": act(
        on(4), .42, 151,
        [(0, -2.5), (.3, -.6), (.55, -.2), (1, 4)],
        [(0, 0), (.15, .8), (.5, .75), (.8, 1), (1, 0)], [(0, 0), (.5, .1), (.85, .45), (1, .3)],
        AIRY, [(0, .1), (1, .2)], 8.5,
    ),
    # To itself, content, round and round its own note. HMMM! That one: a breath, up over the note,
    # its mouth coming open.
    "to-itself": act(
        on(4), .72, 55,
        [(0, -1.5), (.2, .3), (.45, -.4), (.7, .5), (1, -.7)],
        [(0, 0), (.14, .9), (.6, .95), (.82, .6), (1, 0)], [(0, 0), (.3, .15), (.55, .05), (.75, .15), (1, 0)],
        [(0, .3), (.2, .14), (1, .35)], [(0, .2), (1, .35)], 6,
    ),
    "loves-it": act(
        on(4), .86, 89,
        [(0, -5), (.1, -3.5), (.27, 1.2), (.42, .2), (.72, .1), (.88, 1.3), (1, 3.2)],
        [(0, 0), (.06, .35), (.22, .95), (.45, 1), (.78, .95), (.92, .55), (1, 0)], [(0, .05), (.2, .1), (.5, .5), (.75, .8), (1, .55)],
        [(0, .95), (.1, .6), (.22, .12), (.8, .1), (1, .35)], [(0, 0), (.3, .25), (.7, .7), (1, .4)], 9.5,
    ),
    # Everybody sits down, and it hums, easy.
    "sits": act(
        note(0), .95, 171,
        [(0, -1.5), (.14, 0), (.5, .1), (.8, -.1), (1, -.6)],
        SOFT, A_LITTLE,
        AIRY, CALM, 8.5,
    ),
    "sits-2": act(
        note(0), .95, 172,
        [(0, -1), (.12, .1), (.45, -.1), (.75, .3), (1, -.2)],
        SOFT, A_LITTLE,
        AIRY, CALM, 7.5,
    ),
    # The last page: somebody new, and it tips its head.
    "tips-its-head": act(
        on(0), .84, 161,
        [(0, -2), (.15, .3), (.35, -.5), (.55, .6), (.75, -.5), (1, 1.5)],
        SOFT, A_LITTLE,
        AIRY, [(0, .3), (1, .5)], 5.5,
    ),
}

# The Octave: each Keeper's note, flat, a little less so and a little surer
# each time (octave-sounds.ts plays them in this order).
TRIES = {"do": (0, .8), "re": (2, .66), "mi": (4, .52), "fa": (5, .4), "sol": (7, .28), "la": (9, .17), "ti": (11, .08)}
for i, (name, (above, flat)) in enumerate(TRIES.items()):
    sure = i / 6
    ACTS[f"tries-{name}"] = act(
        note(above - flat), .95, 181 + i,
        [(0, -2.6 + 1.4 * sure), (.22 - .1 * sure, 0), (.75, 0), (1, -.7 + .6 * sure)],
        SOFT, [(0, 0), (.4, .12 + .25 * sure), (1, 0)], AIRY,
        [(0, .1), (.5, .45 - .25 * sure), (1, .4 - .2 * sure)], 8,
    )


def performances(mew):
    """(name, its samples) for each, from the cat's recording."""
    throat = Animal(mew, lowest=420)
    for name, a in ACTS.items():
        yield name, resung(throat, Take(**a, temper=TEMPER))[: int(a["seconds"] * SR)]
