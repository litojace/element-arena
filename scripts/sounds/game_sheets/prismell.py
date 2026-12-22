"""Prismell, all glass. So far what its Spire captain borrows: lances."""
from skill_sheet import bell, noise, tone
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .boss_sheet import BossSheet
from .recordings import GLASS
from .warning_shapes import grow, pulses


def make(cut):
    sheet = BossSheet("prismell")
    glass = lowpass(highpass(cut.load(GLASS + "6.ogg", 0, 0.7), 500), 7000)
    # Lane: a glass tapped faster and faster as the light runs up it.
    # (As long as the captain's wind-up; the raid's is 1.1 s.)
    n = 1.45
    tap = lambda k: bell(620 * (1 + 0.45 * k), 0.13, 0.4)
    sheet.warning("lance", mix(
        (pulses(tap, n, 0.24, 0.06), 0, 0.7), (grow(tone(310, 620, n, 0.03, 1e6, "reed"), 0.25), 0, 0.16),
        (grow(noise(1200, 3000, n, 0.05, 1e6, to=1.3), 0.15), 0, 0.12),
    )[: int(n * SR)])
    # Three beams at once: "TSHING".
    sheet.once("lance-hit", mix(
        (tone(1500, 480, 0.24, 0.002, 0.2, "soft"), 0, 0.6), (bell(988, 0.45, 0.5), 0, 0.6), (bell(1318, 0.35, 0.4), 0.02, 0.4),
        (fade(speed(glass, 1.1), 0, 0.3), 0.01, 0.6), (tone(420, 160, 0.14, 0.002, 0.12, "soft"), 0, 0.6),
    ))
    return sheet
