"""The seven Keepers, each holding its own note in its own body, for ever: a
voice that goes round. Everything in it (its waves, its quiver, its breath)
comes back after PERIOD to where it began, so a loop has no seam to hide."""
import numpy as np
from throat import SR, bump

PERIOD = 6.0
N = int(PERIOD * SR)
T = np.arange(N) / SR


def turning(hz):
    """The nearest pitch or pace that fits a whole number of times in PERIOD."""
    return round(hz * PERIOD) / PERIOD


def drift(rng, lowest, highest):
    """Something alive, about 0 and about 1 at most, that comes round again."""
    turns = np.arange(max(1, int(lowest * PERIOD)), int(highest * PERIOD) + 1)
    y = sum(rng.normal() * np.sin(2 * np.pi * k * T / PERIOD + rng.uniform(0, 7)) for k in turns)
    return y / (2 * np.std(y) + 1e-9)


def let_through(f, size, mouth):
    """What a shut or half open mouth on a throat of `size` lets through at `f` Hz."""
    f = np.atleast_1d(f) * size
    peaks = bump(f, 430 + 330 * mouth, 150 + 60 * mouth) ** .35 * bump(f, 1120 + 520 * mouth, 300 + 40 * mouth) ** .75 * bump(f, 2500 + 250 * mouth, 480) ** .45
    dip = 1 - .7 * (1 - .8 * mouth) * np.exp(-(((f - (760 + 300 * mouth)) / 130) ** 2))
    return peaks * dip / np.sqrt(1 + (f / (1900 + 2000 * mouth)) ** 4)


def level(y):
    return np.sqrt(np.mean(y**2))


def round_(hz, size, mouth=.15, soft=.2, quiver=(5, 9), sway=5, air=.05, seed=0, tremble=None, moves=0., glass=0.):
    """One voice on `hz`, one PERIOD of it, its level 1.

    `quiver` (times a second, cents); `sway` how its loudness moves (dB,
    slowly); `air` its breath, of its voice; `tremble` (times a second, depth)
    a purr's, a gravel's, a flame's; `moves` how far its mouth does; `glass`
    its overtones glinting one after another."""
    rng = np.random.default_rng(seed)
    hz = turning(hz)
    cents = quiver[1] * np.sin(2 * np.pi * turning(quiver[0]) * T + .8 * drift(rng, .2, .8)) + 2.5 * drift(rng, .3, 2)
    phase = 2 * np.pi * np.cumsum(hz * 2 ** ((cents - cents.mean()) / 1200)) / SR
    phase *= hz * PERIOD * 2 * np.pi / phase[-1]
    mouths, steps = np.clip(mouth + moves * drift(rng, .3, 3), 0, 1), np.linspace(0, 1, 9)
    y = np.zeros(N)
    for k in range(1, int(5200 / hz) + 1):
        through = np.interp(mouths, steps, [let_through(k * hz, size, m)[0] for m in steps])
        source = (max(k * hz * size, 200) / 400) ** -(1 + soft)
        glint = 1 + (glass * 1.1 * drift(rng, .3, 1.5) if k > 1 else 0)
        y += through * source * np.maximum(glint, 0) * np.sin(k * phase + rng.uniform(0, 7))
    # Its breath: a ring of noise through the same throat.
    f = np.fft.rfftfreq(N, 1 / SR)
    color = let_through(f, size, mouth + .2) / np.sqrt(1 + (f / 2600) ** 4) * (f > 120)
    breath = np.fft.irfft(np.fft.rfft(rng.normal(size=N)) * color, N)
    y = (y / level(y) + air * breath / level(breath)) * 10 ** (sway * .5 * drift(rng, .16, .7) / 20)
    if tremble:
        pace, depth = tremble
        y *= 1 - depth * (.5 + .5 * np.sin(2 * np.pi * turning(pace) * T + 1.1 * drift(rng, .5, 3))) ** 1.6
    return y / level(y)


# Who they are: each body keeps its own throat on every note it sings.
VOICES = {
    # Cragmuff, a boulder with a heart: deep, a little gravel in it.
    "do": [(0, 1, dict(size=1.9, mouth=.12, soft=.05, quiver=(4, 5), sway=1.5, air=.07, tremble=(23, .30), seed=300))],
    # Crabalot, under water: its mouth never stops moving.
    "re": [(0, 1, dict(size=1.45, mouth=.35, soft=.1, quiver=(5.5, 8), sway=2, moves=.38, tremble=(3.5, .22), seed=301))],
    # Inkpurr sings on a purr.
    "mi": [(0, 1, dict(size=1.0, mouth=.10, soft=.35, quiver=(5, 6), sway=1.5, tremble=(25, .48), seed=302))],
    # Snoozaku, huge and half asleep: it swells like a sleeper's side.
    "fa": [(0, 1, dict(size=2.3, mouth=.10, soft=.10, quiver=(3, 7), sway=4.5, air=.16, seed=303))],
    # Prismell in its crystal: clear, and it glints.
    "sol": [(0, 1, dict(size=1.35, mouth=.30, soft=-.15, quiver=(4.5, 3), sway=1, air=.02, glass=.8, seed=304))],
    # Lumiwick, a flame behind paper: warm, open, and it flickers.
    "la": [(0, 1, dict(size=1.15, mouth=.45, soft=.35, quiver=(6, 10), sway=2, air=.08, tremble=(7.5, .20), seed=305))],
    # The Storm Twins, a hair apart (Hz): Fizz bright and quick, Crackle broader, with a crackle.
    "ti": [
        (1, 1, dict(size=.85, mouth=.35, soft=.6, quiver=(7, 8), sway=2, air=.025, seed=320)),
        (-1, .9, dict(size=1.25, mouth=.12, soft=.6, quiver=(5, 6), sway=2, air=.035, tremble=(30, .22), seed=321)),
    ],
}
# The eighth note's: the player, in nobody's voice but a plain small one.
PLAYER = dict(size=1.12, mouth=.2, soft=.15, quiver=(5.5, 9), sway=2.5, air=.08, seed=330)


def keeper(name, hz):
    """One PERIOD of a Keeper's voice at `hz`, its level 1."""
    y = sum(share * round_(hz + off, **who) for off, share, who in VOICES[name])
    return y / level(y)
