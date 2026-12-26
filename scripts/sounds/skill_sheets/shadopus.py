"""Shadopus, a midnight octopus that hides in its own ink: wet, inky, sneaky.
Its motif is a slide down, A5 to D5."""
import numpy as np

from skill_sheet import Sheet, even, loop, noise, tone
from sound_cut import SR, fade, lowpass, mix, speed

from .recordings import BREAKING, POPS, SFX, SPELLS, SWISHES, WATER


def slide(n=0.28):
    """Its motif, slipping away."""
    return tone(880, 587.3, n, 0.02, n * 0.9, "soft")


def sucker(rate=1.0):
    """A sucker letting go."""
    return tone(420 * rate, 1150 * rate, 0.045, 0.003, 0.04, "soft")


def make(cut):
    sheet = Sheet("shadopus")
    wet = cut.load(WATER + "slime_07.ogg", 0.03)

    # A wet "thwap".
    for i, (n, rate) in enumerate((("02", 1.1), ("07", 1.2), ("14", 0.95))):
        sheet.once(f"lash-{i + 1}", mix(
            (fade(speed(cut.load(WATER + f"slime_{n}.ogg", 0.03, 0.3), rate), 0, 0.12), 0, 0.7),
            (tone(620 * rate, 260 * rate, 0.08, 0.002, 0.07, "reed"), 0, 0.5),
            (speed(cut.load(SWISHES + "swish-11.wav"), 1.1), 0, 0.3),
        ))

    # A squirt, a gloop behind it.
    sheet.once("ink-squirt", mix(
        (fade(cut.load(WATER + "splash_06.ogg", 0.01, 0.35), 0, 0.2), 0, 0.6),
        (tone(1250, 480, 0.13, 0.003, 0.11, "soft"), 0, 0.45),
        (tone(300, 190, 0.16, 0.02, 0.13, "reed", (21, 0.12)), 0.1, 0.45),
    ))

    # It bursts into a blot: a fat wet splat.
    for i, rate in enumerate((1.0, 1.12)):
        sheet.once(f"ink-splat-{i + 1}", mix(
            (fade(speed(cut.load(WATER + "slime_16.ogg"), 1.1 * rate), 0, 0.15), 0, 0.7),
            (fade(speed(cut.load(WATER + "slime_13.ogg", 0, 0.3), rate), 0, 0.2), 0.01, 0.6),
            (tone(420 * rate, 190 * rate, 0.14, 0.003, 0.12, "reed"), 0, 0.35),
        ))

    # A swish, a sneaky stab, eight suckers popping off.
    sheet.once("strike", mix(
        (speed(cut.load(SWISHES + "swish-12.wav"), 1.1), 0, 0.6),
        (wet, 0.03, 0.75),
        (tone(760, 210, 0.15, 0.002, 0.13, "reed"), 0.03, 0.55),
        *((sucker(0.9 + 0.12 * i), 0.14 + 0.035 * i, 0.22) for i in range(4)),
    ))

    # "Poof", and it slips away.
    sheet.once("cloud-poof", mix(
        (noise(500, 2600, 0.42, 0.006, 0.36, to=0.45), 0, 0.7),
        (lowpass(cut.load(POPS + "pop4.ogg"), 3000), 0, 0.5),
        (slide(), 0.05, 0.5),
        (slide(0.22), 0.26, 0.18),
    ))
    # Under its own ink, nothing but water: for its own player alone.
    deep = mix(
        (even(lowpass(cut.load(WATER + "loop_water_02.ogg"), 900)[: int(4 * SR)], 0.3, 0.8), 0, 0.9),
        (tone(294, 294, 4.0, 0, 1e6, "soft", (0.8, 0.02)), 0, 0.1),
        (tone(440, 440, 4.0, 0, 1e6, "sine", (0.6, 0.02)), 0, 0.06),
    )
    sheet.bed("cloud-hush", loop(deep, 3.0, 0.9))
    # A drip: you show again.
    sheet.once("cloud-drip", mix(
        (cut.load(SFX + "plop_01.ogg"), 0, 0.6),
        (tone(587.3, 880, 0.12, 0.004, 0.11, "soft"), 0.02, 0.4),
    ))

    # Tentacles gather.
    sheet.once("kraken-coil", mix(
        (fade(cut.load(WATER + "slime_03.ogg", 0.04, 0.34), 0.05, 0.03), 0, 0.7),
        (tone(200, 520, 0.27, 0.02, 1e6, "reed", (19, 0.07)), 0, 0.45),
    ))
    # They shoot out all together: the motif, big.
    sheet.once("kraken-reach", mix(
        (speed(cut.load(SWISHES + "swish-9.wav", 0.02), 0.7), 0, 0.6),
        (cut.load(SPELLS + "creature_slime_02.ogg", 0.05), 0, 0.7),
        (tone(520, 140, 0.35, 0.003, 0.3, "reed"), 0, 0.6),
        (slide(0.4), 0.04, 0.5),
    ))
    # Held tight: rubber stretching.
    n = int(1.6 * SR)
    pull = 0.6 + 0.4 * np.sin(2 * np.pi * 5 * np.arange(n) / SR)
    slimes = np.concatenate([cut.load(WATER + f"slime_{k}.ogg", 0.08, 0.38) for k in ("05", "09", "03", "10", "05", "09")])
    stretch = mix(
        (even(slimes[:n], 0.08, 0.8), 0, 0.7),
        (tone(330, 330, 1.6, 0, 1e6, "reed", (5, 0.16)) * pull, 0, 0.3),
    )
    sheet.bed("kraken-stretch", loop(stretch, 1.1, 0.4))
    # Hurled, and slammed down.
    sheet.once("kraken-slam", mix(
        (speed(cut.load(SWISHES + "swish-7.wav", 0.02), 0.8), 0, 0.4),
        (lowpass(cut.load(BREAKING + "bfh1_hit_01.ogg"), 4000), 0, 0.7),
        (speed(cut.load(WATER + "splash_04.ogg", 0.0, 0.8), 0.9), 0, 0.5),
        (tone(430, 95, 0.4, 0.003, 0.34, "reed"), 0, 0.7),
        (sucker(), 0.3, 0.2),
        (sucker(1.2), 0.38, 0.15),
    ))
    return sheet
