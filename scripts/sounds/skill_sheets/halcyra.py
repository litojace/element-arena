"""Halcyra, a kingfisher archer: whistling quills and a line drawn tight. Its
motif is the kingfisher's "kee-kee"."""
import numpy as np

from skill_sheet import Sheet, bell, noise, tone
from sound_cut import SR, fade, lowpass, mix, speed

from .recordings import BANGS, BREAKING, SWISHES, WOOD_METAL


def kee(rate=1.0):
    """One short bright cry."""
    return mix(
        (tone(2050 * rate, 2650 * rate, 0.035, 0.004, 1e6, "soft"), 0, 0.8),
        (tone(2650 * rate, 2250 * rate, 0.055, 0.002, 0.05, "soft"), 0.033, 1),
    )


def narrowing(start, end, n):
    """A tone and a band of air closing in on one line."""
    return mix(
        (tone(start, end, n, n * 0.6, 1e6, "soft", (12, 0.012)), 0, 0.7),
        (tone(start * 1.5, end, n, n * 0.6, 1e6), 0, 0.25),
        (noise(start, end, n, n * 0.6, 1e6), 0, 0.12),
    )


def shiver(n=0.34):
    """A thrown shaft stuck fast: it shakes, and stills."""
    t = np.arange(int(n * SR)) / SR
    return tone(330, 300, n, 0.004, n, "reed") * (0.5 + 0.5 * np.cos(2 * np.pi * 21 * t))


def make(cut):
    sheet = Sheet("halcyra")

    # A feather past the ear.
    for i, (take, rate) in enumerate((("4", 1.0), ("11", 1.1), ("12", 0.92))):
        sheet.once(f"quill-{i + 1}", mix(
            (speed(cut.load(SWISHES + f"swish-{take}.wav"), 1.45 * rate), 0, 0.5),
            (tone(2300 * rate, 1650 * rate, 0.09, 0.004, 0.08), 0, 0.55),
        ))

    # "Thwip": a heavier one.
    sheet.once("pin-thwip", mix(
        (speed(cut.load(SWISHES + "swish-12.wav"), 1.05), 0, 0.6),
        (tone(700, 420, 0.06, 0.002, 0.05, "reed"), 0, 0.6),
        (tone(1900, 1050, 0.16, 0.005, 0.14, "soft"), 0.01, 0.45),
    ))
    # "Thwack": pinned, and the leash rings.
    sheet.once("pin-thwack", mix(
        (cut.load(WOOD_METAL + "wood_hit_08.ogg"), 0, 0.6),
        (tone(520, 220, 0.1, 0.002, 0.09, "reed"), 0, 0.6),
        (tone(1568, 1480, 0.32, 0.003, 0.28, "soft", (24, 0.03)), 0.03, 0.4),
    ))

    # Its nib chips and a feather comes loose, wherever it lands.
    nib = cut.load(BREAKING + "bfh1_glass_hit_01.ogg")
    for i, rate in enumerate((0.85, 0.96)):
        sheet.once(f"pin-chip-{i + 1}", mix(
            (fade(speed(cut.load(WOOD_METAL + "wood_hit_08.ogg"), 1.2 * rate), 0, 0.1), 0, 0.6),
            (lowpass(speed(nib, rate), 6500), 0.01, 0.35),
        ))

    # She aims: a line, narrowing.
    sheet.once("focus-aim", narrowing(620, 2350, 0.39))
    # A crack, and a zing.
    sheet.once("focus-crack", mix(
        (lowpass(cut.load(BANGS + "shot_02.ogg"), 6000), 0, 0.6),
        (tone(620, 230, 0.1, 0.002, 0.09, "reed"), 0, 0.5),
        (tone(2900, 1300, 0.26, 0.002, 0.22, "soft"), 0.005, 0.5),
        (bell(2093, 0.3, 0.2), 0.02, 0.2),
        # The needle of glass splits at 0.1 s, and its pieces drop.
        (fade(cut.load(BREAKING + "bfh1_glass_breaking_01.ogg"), 0, 0.3), 0.1, 0.9),
        (speed(cut.load(BREAKING + "bfh1_glass_falling_01.ogg"), 1.1), 0.31, 0.6),
    ))

    # A shimmer played backwards, then "kee-kee" where she lands.
    back = mix(*((bell(hz, 0.3, 0.2), 0.05 * i, 0.4) for i, hz in enumerate((2637, 2093, 1568, 1047))))[::-1]
    back = back[-int(0.32 * SR):]
    sheet.once("rewind", mix(
        (fade(back, 0.004, 0.015), 0, 0.8),
        (tone(1047, 1568, 0.33, 0.012, 1e6, "soft", (14, 0.02)), 0, 0.22),
        (speed(cut.load(SWISHES + "swish-9.wav", 0.02), 1.0)[::-1][-int(0.3 * SR):], 0, 0.45),
        (kee(), 0.33, 0.7),
        (kee(1.03), 0.43, 0.75),
    ))

    # "Kee-kee": a line drawn tight for the whole wind-up, then nothing.
    sheet.once("lance-draw", mix(
        (kee(), 0, 0.7),
        (kee(1.03), 0.1, 0.7),
        (narrowing(440, 2600, 0.55), 0, 0.8),
    ))
    # It pierces the court, and rolls away over it; 0.07 s on it is in the
    # floor, crystal in stone, and its tail shivers.
    roll = noise(420, 1800, 1.1, 0.03, 0.85, to=0.4)
    t = np.arange(len(roll)) / SR
    sheet.once("lance-pierce", mix(
        (lowpass(cut.load(BANGS + "cannon_03.ogg", 0.03), 6500), 0, 0.7),
        (cut.load(BREAKING + "bfh1_glass_hit_02.ogg"), 0, 0.25),
        (tone(520, 120, 0.3, 0.002, 0.25, "reed"), 0, 0.7),
        (tone(3000, 900, 0.5, 0.002, 0.42, "soft"), 0, 0.5),
        (roll * (0.7 + 0.3 * np.sin(2 * np.pi * 6 * t)), 0.05, 0.4),
        (bell(1568, 0.7, 0.2), 0.05, 0.2),
        (cut.load(BREAKING + "bfh1_rock_hit_01.ogg", 0.01), 0.07, 1.1),
        (cut.load(BREAKING + "bfh1_glass_hit_01.ogg", 0.01), 0.07, 0.4),
        (shiver(), 0.08, 0.9),
    ))
    return sheet
