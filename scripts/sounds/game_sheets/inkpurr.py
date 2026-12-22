"""Inkpurr, ink and paper. So far what its Spire captain borrows: hands."""
from skill_sheet import noise, tone
from skill_sheets.recordings import SPELLS, WATER
from sound_cut import SR, fade, highpass, mix, speed

from .boss_sheet import BossSheet
from .warning_shapes import grow, swelling


def make(cut):
    sheet = BossSheet("inkpurr")
    page = highpass(cut.load(SPELLS + "book_02.ogg"), 300)
    ink = highpass(cut.load(WATER + "slime_09.ogg"), 200)
    # Room: the whole floor whispers and swells; paper rustles all round.
    n = 1.4
    choir = sum(tone(hz, hz * 1.12, n, 0.05, 1e6, "soft", (5, 0.012)) for hz in (294, 349.2, 440)) / 3
    leaves = [(fade(speed(page, 1.1 + 0.12 * i), 0.01, 0.05)[: int(0.24 * SR)], 0.24 * i, 0.25 + 0.1 * i) for i in range(5)]
    sheet.warning("hands", mix((swelling(choir), 0, 0.7), (grow(noise(600, 2000, n, 0.05, 1e6, to=1.5), 0.1), 0, 0.28), *leaves)[: int(n * SR)])
    # The hands close: a wet slap and a page slammed shut.
    sheet.once("hands-hit", mix(
        (speed(ink, 0.9), 0, 0.7), (speed(page, 0.8), 0, 0.6), (tone(430, 120, 0.2, 0.002, 0.17, "soft"), 0, 0.9),
        (tone(300, 90, 0.18, 0.002, 0.15, "soft"), 0.07, 0.6),
    ))
    return sheet
