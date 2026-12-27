"""Sunbara, a capybara sunbathing with a yuzu on its head: warm, cosy, never
in a hurry. Its motif is a soft major third up, C6 then E6."""
import numpy as np

from skill_sheet import Sheet, bell, even, loop, noise, tone
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .recordings import BREAKING, POPS, SFX, WATER

LOW, HIGH = 1046.5, 1318.5
# The link's chord, under the motif: C5, E5, G5.
CHORD = (523.3, 659.3, 784.0)


def third(level=1.0, apart=0.12):
    return mix((bell(LOW, 0.45, 0.15), 0, level), (bell(HIGH, 0.6, 0.15), apart, level))


def round_bubble(hz, n=0.12):
    """A fat, slow bubble: it closes as it rises."""
    return tone(hz * 0.7, hz * 1.2, n, 0.01, n, "sine")


def make(cut):
    sheet = Sheet("sunbara")
    pots = cut.load(WATER + "loop_bubbles_1.ogg")
    pour = cut.load(WATER + "loop_water_01.ogg")

    # A cork, warm.
    for i, (pop, rate) in enumerate((("pop6", 0.95), ("pop7", 1.08), ("pop5", 0.88))):
        sheet.once(f"seed-{i + 1}", mix(
            (speed(cut.load(POPS + f"{pop}.ogg"), rate), 0, 0.8),
            (bell(LOW * rate, 0.13, 0.15), 0.005, 0.35),
        ))

    # A juicy "boing" off its head.
    sheet.once("yuzu-throw", mix(
        (tone(300, 760, 0.2, 0.01, 0.18, "soft", (18, 0.07)), 0, 0.6),
        (cut.load(POPS + "pop8.ogg"), 0, 0.5),
        (fade(cut.load(WATER + "splash_10.ogg"), 0, 0.15), 0.01, 0.3),
    ))
    # It bursts where it lands: juice, and a note of the motif.
    for i, rate in enumerate((1.0, 1.12)):
        sheet.once(f"yuzu-splash-{i + 1}", mix(
            (speed(cut.load(WATER + "splash_14.ogg"), rate), 0, 0.7),
            (speed(cut.load(WATER + "slime_16.ogg"), 1.1 * rate), 0, 0.6),
            (bell(HIGH, 0.3, 0.15), 0.02, 0.3),
        ))

    # A plop, and the motif over the water; flat stones roll out and lie down
    # round it by 0.3 s.
    pebbles = [cut.load(BREAKING + f"bfh1_rock_falling_0{n}.ogg") for n in (2, 6, 7)]
    sheet.once("spring-open", mix(
        (cut.load(SFX + "plop_01.ogg"), 0, 0.8),
        (fade(lowpass(cut.load(WATER + "splash_05.ogg", 0, 0.7), 5000), 0, 0.4), 0.02, 0.4),
        (third(), 0.06, 0.4),
        *(
            (lowpass(fade(speed(pebbles[i % 3], 1.5 + 0.12 * i)[: int(0.09 * SR)], 0, 0.05), 5000), at, 1.5 - 0.1 * i)
            for i, at in enumerate((0.17, 0.2, 0.225, 0.25, 0.28))
        ),
    ))
    # Cosy bubbling, warm water under it.
    simmer = mix(
        (even(lowpass(speed(pots, 0.85), 4000)[: int(3.6 * SR)], 0.25, 0.6), 0, 0.9),
        (even(lowpass(np.tile(pour, 2), 2400)[: int(3.6 * SR)], 0.2, 0.8), 0, 0.5),
    )
    # (Turned, so it starts between two bubbles and not on one.)
    sheet.bed("spring-simmer", np.roll(loop(highpass(simmer, 220), 2.6, 0.7), int(1.2 * SR)))
    # One fat bubble with each heal.
    for i, hz in enumerate((660, 760, 590)):
        sheet.once(f"spring-bubble-{i + 1}", mix(
            (round_bubble(hz), 0, 0.8),
            (bell(LOW, 0.2, 0.1), 0.05, 0.16),
        ))
    # A last sigh of steam.
    sheet.once("spring-sigh", mix(
        (noise(1200, 4200, 0.5, 0.06, 0.4, to=0.6), 0, 0.5),
        (round_bubble(470, 0.14), 0.02, 0.4),
        (round_bubble(390, 0.14), 0.2, 0.25),
    ))

    # Day breaks at once: a soft, bright burst and the whole chord.
    glow = mix(*((bell(hz, 0.9, 0.3), i * 0.02, 0.32) for i, hz in enumerate((*CHORD, LOW, HIGH))))
    sheet.once("day-burst", mix(
        (noise(1500, 6500, 0.35, 0.004, 0.28, to=0.7), 0, 0.7),
        (tone(330, 200, 0.2, 0.004, 0.18, "reed"), 0, 0.5),
        (glow, 0, 0.8),
    ))

    # The sun catches: the motif, climbing on into the chord.
    sheet.once("link-catch", mix(
        (third(apart=0.09), 0, 0.7),
        (bell(1568, 0.6, 0.15), 0.18, 0.5),
        (tone(523.3, LOW, 0.3, 0.05, 0.25, "soft"), 0, 0.3),
        (noise(3500, 7500, 0.5, 0.05, 0.4), 0.02, 0.12),
    ))
    # Warm light along the link, beating with its healing (4 a second).
    n = 3.0
    t = np.arange(int(n * SR)) / SR
    beat = 0.72 + 0.28 * np.cos(2 * np.pi * 4 * t)
    light = mix(*((tone(hz, hz, n, 0, 1e6, "soft", (0.5, 0.004)) * beat, 0, 0.3) for hz in CHORD))
    drops = np.random.default_rng(11)
    glitter = [
        (bell(hz, 0.25, 0.1), at, 0.1)
        for hz, at in zip(drops.choice((2093, 2637, 3136), 14), np.sort(drops.uniform(0, 2.7, 14)))
    ]
    sheet.bed("link-light", loop(mix((light, 0, 1), *glitter)[: len(t)], 2.0, 0.9))
    # It lets go: the motif, falling.
    sheet.once("link-off", mix(
        (bell(HIGH, 0.35, 0.15), 0, 0.7),
        (bell(LOW, 0.55, 0.15), 0.12, 0.7),
        (tone(784, 523.3, 0.3, 0.01, 0.28, "soft"), 0, 0.2),
    ))
    return sheet
