"""Tidelotl, all water. So far what its Spire captain borrows: bubbles."""
from skill_sheet import noise, tone
from skill_sheets.recordings import POPS, WATER
from sound_cut import SR, fade, highpass, mix, speed
from .boss_sheet import BossSheet


def make(cut):
    sheet = BossSheet("tidelotl")
    gurgle = highpass(cut.load(WATER + "bubble_02.ogg"), 250)
    # A short one: "blub-blub-blub-BLUB", climbing out of the deep.
    n = 0.9
    blubs = [(tone(210 + 70 * i, 430 + 130 * i, 0.13, 0.008, 0.11, "soft"), 0.02 + 0.215 * i, 0.6 + 0.13 * i) for i in range(4)]
    sheet.warning("bubbles", fade(mix(
        *blubs, (fade(gurgle, 0.02, 0.1)[: int(n * SR)], 0, 0.4), (noise(400, 1300, n, 0.05, 1e6, to=1.6), 0, 0.12),
    ), 0.01, 0.04))
    for i, (pop, hz) in enumerate(((3, 520), (7, 600), (10, 460))):
        sheet.once(f"pop-{i + 1}", mix(
            (cut.load(POPS + f"pop{pop}.ogg"), 0, 0.8), (tone(hz, hz * 1.9, 0.08, 0.002, 0.07, "soft"), 0, 0.6),
            (speed(gurgle, 1.8)[: int(0.1 * SR)], 0.01, 0.2),
        ))
    return sheet
