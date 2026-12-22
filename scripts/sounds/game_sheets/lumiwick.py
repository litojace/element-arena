"""Lumiwick, fire and cloth. So far what its Spire captain borrows: a dive."""
from skill_sheet import noise, tone
from skill_sheets.recordings import SPELLS, SWISHES
from sound_cut import SR, fade, highpass, mix, speed

from .boss_sheet import BossSheet
from .warning_shapes import grow, pulses


def make(cut):
    sheet = BossSheet("lumiwick")
    flame = highpass(cut.load(SPELLS + "spell_fire_03.ogg", 0, 1.0), 200)
    flap = cut.load(SWISHES + "swish-7.wav")
    # Lane: wings beating faster and faster over a flame that climbs.
    # (As long as the captain's wind-up; the raid's is 1.15 s.)
    n = 1.55
    wing = lambda k: mix(
        (fade(speed(flap, 0.75 + 0.35 * k)[: int(0.14 * SR)], 0.004, 0.05), 0, 0.9), (tone(330 + 160 * k, 190, 0.08, 0.004, 0.07, "soft"), 0, 0.7),
    )
    sheet.warning("dive", mix(
        (pulses(wing, n, 0.27, 0.075), 0, 0.8), (grow(tone(200, 450, n, 0.03, 1e6, "reed", (11, 0.03)), 0.3), 0, 0.14),
        (grow(noise(350, 1200, n, 0.05, 1e6, to=1.9), 0.15), 0, 0.24),
    )[: int(n * SR)])
    # "FWOOSH" down the lane, and a thump at its end.
    sheet.once("dive-hit", mix(
        (fade(flame, 0, 0.4), 0, 0.8), (speed(flap, 0.7), 0, 0.7), (tone(700, 150, 0.35, 0.01, 0.33, "reed", (17, 0.03)), 0, 0.3),
        (tone(420, 110, 0.18, 0.002, 0.15, "soft"), 0.3, 0.7),
    ))
    return sheet
