"""Glacelle, a sea angel from the ice shelf: glassy, crystalline, a cold
breath. Its motif is a falling minor third, B6 then G#6 ("ting-ting")."""
import numpy as np

from skill_sheet import Sheet, bell, even, loop, noise, tone
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .recordings import BREAKING, FREEZE, ICE, SFX_2, WIND

HIGH, LOW = 1975.5, 1661.2


def tings(level=1.0):
    return mix((bell(HIGH, 0.4, 0.2), 0, level), (bell(LOW, 0.6, 0.2), 0.13, level))


def from_attack(y):
    """The recording from its first crack: these ones open on silence."""
    return y[np.nonzero(np.abs(y) > 0.1 * np.max(np.abs(y)))[0][0]:]


def make(cut):
    sheet = Sheet("glacelle")
    glass = cut.load(SFX_2 + "sfx100v2_glass_06.ogg")
    frost = lowpass(cut.load(FREEZE, 0.25, 1.9), 7000)
    shatter = [from_attack(lowpass(cut.load(ICE + f"LedasLuzta{n}.ogg"), 7500)) for n in ("", "2", "33", "4", "5")]
    gust = cut.load(WIND, 0.3, 3.9)

    # A crystal "tink".
    for i, rate in enumerate((1.0, 1.12, 0.92)):
        sheet.once(f"shard-{i + 1}", mix(
            (bell(1760 * rate, 0.14, 0.3), 0, 0.6),
            (fade(speed(glass, 1.15 * rate), 0, 0.12), 0, 0.5),
            (noise(1800, 5200, 0.05, 0.002, 0.04), 0, 0.18),
        ))

    # A creak underfoot.
    sheet.once("ice-creak", mix(
        (tone(380, 620, 0.17, 0.08, 0.12, "reed", (38, 0.06)), 0, 0.5),
        (fade(shatter[1][: int(0.17 * SR)], 0.05, 0.05), 0, 0.4),
    ))
    # It races out over the floor.
    sheet.once("ice-spread", mix(
        (shatter[3], 0, 0.6),
        (tone(2100, 700, 0.36, 0.01, 0.32, "soft"), 0, 0.3),
        (bell(LOW, 0.35, 0.2), 0.05, 0.25),
        (fade(frost[: int(0.45 * SR)], 0.02, 0.25), 0, 0.4),
    ))
    # Thin ice complaining.
    creaks = [
        (tone(420 * r, 560 * r, 0.22, 0.05, 0.18, "reed", (31, 0.07)), at, 0.26)
        for r, at in ((1.0, 0.1), (1.3, 0.75), (0.85, 1.25), (1.12, 1.65), (1.0, 2.3))
    ]
    thin = mix(
        (even(lowpass(frost, 4500), 0.15, 0.8), 0, 0.5),
        (even(lowpass(frost[::-1], 4500), 0.15, 0.8), 1.2, 0.5),
        *creaks,
    )
    sheet.bed("ice-groan", loop(thin, 2.0, 0.5))
    # Frost bites at each pulse.
    for i, rate in enumerate((1.0, 1.15, 0.9)):
        sheet.once(f"ice-nip-{i + 1}", mix(
            (fade(speed(shatter[0], 1.2 * rate)[: int(0.22 * SR)], 0, 0.12), 0, 0.6),
            (bell(1480 * rate, 0.12, 0.25), 0, 0.35),
        ))
    # It breaks up.
    sheet.once("ice-break", mix(
        (fade(lowpass(shatter[4], 5500)[int(0.33 * SR):], 0.01, 0.2), 0, 0.7),
        (tone(900, 420, 0.22, 0.01, 0.2, "soft"), 0, 0.2),
    ))

    # Drawn in, to where it will bloom.
    sheet.once("bloom-seed", mix(
        (noise(1500, 4200, 0.2, 0.15, 0.05, to=1.4), 0, 0.35),
        (bell(988, 0.2, 0.2), 0, 0.4),
    ))
    # Petals of frost crackle open, one after another, up to the freeze.
    petals = [(bell(hz, 0.2, 0.25), 0.02 + i * 0.075, 0.24 + i * 0.03)
              for i, hz in enumerate((988, 1108.7, 1318.5, 1480, 1661.2, 1975.5))]
    sheet.once("bloom-open", mix(
        (fade(frost[int(0.1 * SR): int(0.58 * SR)], 0.12, 0.06), 0, 0.7),
        *petals,
    )[: int(0.5 * SR)])
    # Frozen solid: crack, "ting-ting".
    for i, rate in enumerate((1.0, 1.1)):
        sheet.once(f"bloom-freeze-{i + 1}", mix(
            (speed(shatter[2], 0.9 * rate)[: int(0.7 * SR)], 0, 0.8),
            (tone(620 * rate, 200 * rate, 0.14, 0.002, 0.12, "reed"), 0, 0.4),
            (tings(), 0.03, 0.45),
        ))

    # A breath out, and she keeps blowing.
    sheet.once("breath-out", mix(
        (noise(700, 2600, 0.36, 0.05, 0.28, to=1.5), 0, 0.7),
        (tone(1318.5, 1661.2, 0.26, 0.06, 0.2, "sine"), 0.02, 0.22),
    ))
    # Frost on the breath, and a shiver in it (Voltkit's glide is plain wind).
    n = int(1.75 * SR)
    rime = frost[int(0.15 * SR): int(1.15 * SR)]
    shiver = 0.62 + 0.38 * np.sin(2 * np.pi * 9 * np.arange(n) / SR)
    airy = mix(
        (highpass(even(np.concatenate([rime, rime[::-1]])[:n], 0.06, 0.9), 900) * shiver, 0, 0.9),
        (noise(1500, 3800, 1.75, 0, 1e6), 0, 0.14),
        (tone(HIGH, HIGH, 1.75, 0, 1e6, "sine", (9, 0.02)) * shiver, 0, 0.09),
        (tone(2489, 2489, 1.75, 0, 1e6, "sine", (7, 0.02)), 0, 0.05),
    )
    sheet.bed("breath-blow", loop(airy, 1.3, 0.45))
    for i, rate in enumerate((1.0, 1.12, 1.26)):
        sheet.once(f"breath-chill-{i + 1}", mix(
            (bell(1760 * rate, 0.12, 0.3), 0, 0.5),
            (fade(speed(shatter[1], 1.3 * rate)[: int(0.12 * SR)], 0, 0.08), 0, 0.4),
        ))
    sheet.once("breath-end", mix(
        (noise(2000, 4200, 0.22, 0.02, 0.18, to=0.4), 0, 0.5),
        (bell(LOW, 0.25, 0.2), 0.04, 0.2),
    ))

    # The cold drawn in from the whole court.
    sheet.once("white-inhale", mix(
        (noise(500, 1600, 0.38, 0.33, 0.04, to=2.4), 0, 0.7),
        (tone(494, 1318.5, 0.38, 0.3, 0.2, "sine"), 0, 0.35),
    ))
    # The first gust: it cracks, "ting-ting".
    sheet.once("white-gust", mix(
        (fade(speed(gust, 1.3)[: int(1.2 * SR)], 0.04, 0.8), 0, 0.8),
        (shatter[2][: int(0.6 * SR)], 0, 0.8),
        (tings(), 0.08, 0.5),
    ))
    # The blizzard: a soft howl, up and down.
    n = int(3.6 * SR)
    sway = 0.75 + 0.25 * np.sin(2 * np.pi * np.arange(n) / (1.3 * SR))
    howl = mix(
        (even(speed(gust, 0.98)[:n], 0.2, 0.8), 0, 0.9),
        (tone(740, 740, 3.6, 0, 1e6, "sine", (0.77, 0.09)), 0, 0.13),
        (even(np.tile(lowpass(frost, 6000), 3)[:n], 0.2, 0.7), 0, 0.16),
    )
    sheet.bed("white-howl", loop(howl[:n] * sway, 2.6, 0.8))
    # Each gust stings with ice.
    for i, rate in enumerate((1.0, 1.1, 0.9)):
        sheet.once(f"white-sting-{i + 1}", mix(
            (noise(700 * rate, 2600 * rate, 0.26, 0.04, 0.2, to=1.3), 0, 0.5),
            (fade(speed(shatter[3], 1.1 * rate)[int(0.14 * SR): int(0.44 * SR)], 0.02, 0.15), 0.01, 0.6),
            (bell(LOW * rate, 0.16, 0.2), 0.02, 0.22),
        ))
    # Snow settles, the motif far off.
    sheet.once("white-settle", mix(
        (fade(lowpass(gust[int(0.6 * SR): int(1.6 * SR)], 3000), 0.05, 0.85), 0, 0.5),
        (tings(), 0.18, 0.3),
    ))
    # The first gust freezes: flowers of thin ice spring up.
    sheet.once("white-freeze", mix(
        (noise(900, 3200, 0.26, 0.04, 0.2, to=1.3), 0, 0.4),
        (fade(speed(shatter[3], 1.25)[int(0.12 * SR): int(0.42 * SR)], 0.01, 0.15), 0.01, 0.6),
        (fade(lowpass(cut.load(BREAKING + "bfh1_glass_falling_01.ogg", 0.01), 7000), 0, 0.2), 0.02, 0.4),
        (bell(LOW * 2, 0.4, 0.3), 0.02, 0.25),
        (bell(LOW * 3, 0.35, 0.2), 0.07, 0.18),
    ))
    return sheet
