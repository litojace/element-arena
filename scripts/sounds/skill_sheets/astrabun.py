"""Astrabun, a moon rabbit with a mochi mallet: bouncy, hollow wood and
squishy mochi. Its motif is an octave "boing", C5 up to C6."""
from skill_sheet import Sheet, bell, body, noise, tone
from sound_cut import SR, fade, lowpass, mix, speed

from .recordings import BREAKING, SFX, SPELLS, SWISHES, WATER, WOOD_METAL

LOW, HIGH = 523.3, 1046.5


def boing(low=LOW, high=HIGH, n=0.26):
    """A spring let go: it leaps an octave and trembles there."""
    leap = tone(low, high, n * 0.45, 0.004, 1e6, "soft")
    hold = tone(high, high, n, 0.004, n * 0.8, "soft", (17, 0.05))
    return mix((fade(leap, 0, 0.01), 0, 1), (hold, n * 0.44, 0.9))


def make(cut):
    sheet = Sheet("astrabun")
    mallet = cut.load(WOOD_METAL + "wood_hammer_01.ogg")
    hollow = cut.load(WOOD_METAL + "wood_hit_07.ogg")
    squish = [cut.load(WATER + f"slime_{n}.ogg") for n in ("16", "04", "13")]

    # A hollow "bonk".
    for i, rate in enumerate((1.0, 1.12, 0.9)):
        sheet.once(f"bonk-{i + 1}", mix(
            (fade(speed(mallet, 1.1 * rate), 0, 0.08), 0, 0.7),
            (tone(720 * rate, 520 * rate, 0.09, 0.002, 0.08, "soft"), 0, 0.5),
        ))

    # "Boing" up, a sparkle, soft feet down.
    sheet.once("hop", mix(
        (boing(), 0, 0.7),
        (fade(speed(cut.load(SFX + "spring_01.ogg"), 1.3)[: int(0.4 * SR)], 0, 0.25), 0, 0.35),
        (bell(2093, 0.3, 0.2), 0.12, 0.25),
        (fade(lowpass(cut.load(BREAKING + "bfh1_hit_06.ogg"), 1800), 0, 0.2), 0.16, 0.35),
    ))

    # Mochi under the mallet: one, two, and the big one.
    for i, (rate, size) in enumerate(((1.15, 0.0), (1.0, 0.4), (0.8, 1.0))):
        layers = [
            (speed(squish[i], rate), 0, 0.8),
            (speed(hollow, 0.95 * rate), 0, 0.55),
            (tone(420 * rate, 170 * rate, 0.16, 0.002, 0.14, "reed", (28, 0.08)), 0, 0.5),
        ]
        if size == 1:
            layers += [
                (lowpass(cut.load(BREAKING + "bfh1_hit_01.ogg"), 3000), 0, 0.5),
                (boing(LOW / 2, HIGH / 2, 0.3), 0.06, 0.45),
            ]
        sheet.once(f"pound-{i + 1}", mix(*layers))

    # A gloopy lob.
    sheet.once("mochi-throw", mix(
        (speed(cut.load(SWISHES + "swish-7.wav"), 0.9), 0, 0.5),
        (tone(300, 520, 0.16, 0.01, 0.14, "soft", (22, 0.1)), 0, 0.55),
        (fade(cut.load(WATER + "slime_12.ogg"), 0, 0.1), 0, 0.4),
    ))
    # "Splat", and it stretches.
    for i, rate in enumerate((1.0, 1.13)):
        sheet.once(f"mochi-splat-{i + 1}", mix(
            (speed(cut.load(SPELLS + "creature_slime_03.ogg", 0.03), rate), 0, 0.7),
            (tone(560 * rate, 260 * rate, 0.1, 0.002, 0.09, "reed"), 0, 0.45),
            (tone(250 * rate, 560 * rate, 0.24, 0.05, 0.16, "soft", (13, 0.08)), 0.11, 0.35),
        ))

    # Up to the moon: a spring wound tighter and tighter.
    clicks = [(fade(speed(mallet, 1.7 + i * 0.12)[: int(0.03 * SR)], 0, 0.02), at, 0.3)
              for i, at in enumerate((0, 0.1, 0.18, 0.24, 0.29, 0.33))]
    sheet.once("moon-wind", mix(
        (tone(262, HIGH, 0.37, 0.02, 1e6, "soft", (24, 0.05)), 0, 0.5),
        *clicks,
    ))
    # It lands: a giant soft crash, the "boing", sparkles raining.
    rain = [(bell(hz, 0.3, 0.2), 0.22 + i * 0.09, 0.2 - i * 0.02)
            for i, hz in enumerate((2093, 1568, 2637, 1760, 2093, 1319))]
    sheet.once("moon-crash", mix(
        (lowpass(speed(cut.load(BREAKING + "bfh1_falling_04.ogg", 0.03), 0.9), 3600), 0, 0.7),
        (cut.load(BREAKING + "bfh1_hit_02.ogg"), 0, 0.6),
        (tone(460, 110, 0.35, 0.003, 0.3, "reed"), 0, 0.6),
        (boing(n=0.42), 0.05, 0.6),
        (noise(900, 4200, 0.5, 0.004, 0.4, to=0.5), 0, 0.3),
        *rain,
    ))
    # The "bonk" lands: its weight (last, so no clip before it moves).
    sheet.once("bonk-body", body())
    return sheet
