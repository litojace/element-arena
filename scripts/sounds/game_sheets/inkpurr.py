"""Inkpurr, a cat of ink and paper: rustles, blots and a purr.

Its copies pop with the same clips whichever was hit, and nothing here is
the real one's alone: a sound never says which it is."""
from skill_sheet import bell, noise, tone
from skill_sheets.recordings import CREATURES, SPELLS, SWISHES, WATER, WOOD_METAL
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .boss_sheet import BossSheet
from .recordings import BOOM
from .warning_shapes import double, falling, grow, pulses, quickening, snap_up, swelling, trembling


class Paper:
    """What Inkpurr is made of."""

    def __init__(self, cut):
        self.page = highpass(cut.load(SPELLS + "book_02.ogg"), 300)
        self.ink = highpass(cut.load(WATER + "slime_09.ogg"), 200)
        self.blot = highpass(cut.load(WATER + "slime_16.ogg"), 200)
        self.leaf = highpass(cut.load(SPELLS + "book_04.ogg"), 300)
        self.swipe = cut.load(SWISHES + "swish-9.wav")
        self.brass = highpass(cut.load(WOOD_METAL + "metal_hit_02.ogg", 0, 0.3), 400)
        self.flame = highpass(cut.load(SPELLS + "spell_fire_07.ogg"), 250)
        self.mew = highpass(cut.load(CREATURES + "cute_04.ogg"), 250)
        self.boom = highpass(cut.load(BOOM, 0, 1.0), 90)

    def scratch(self, k):
        """One stroke of claws over paper."""
        return mix((fade(speed(self.page[int(0.3 * SR):], 1.2 + 0.4 * k)[: int(0.1 * SR)], 0.004, 0.05), 0, 0.9), (tone(420 + 180 * k, 260, 0.06, 0.003, 0.05, "reed"), 0, 0.4))

    def rip(self, n, rate=1.0):
        return fade(lowpass(speed(self.leaf, rate), 7000)[: int(n * SR)], 0.005, 0.05)


def purr(n, low, high):
    """A cat's: a low note in quick beats."""
    return trembling(tone(low, high, n, 0.03, 1e6, "reed"), 24)


def captain(sheet, paper):
    """What its Spire captain borrows."""
    # Room: the whole floor whispers and swells; paper rustles all round.
    n = 1.4
    choir = sum(tone(hz, hz * 1.12, n, 0.05, 1e6, "soft", (5, 0.012)) for hz in (294, 349.2, 440)) / 3
    leaves = [(fade(speed(paper.page, 1.1 + 0.12 * i), 0.01, 0.05)[: int(0.24 * SR)], 0.24 * i, 0.25 + 0.1 * i) for i in range(5)]
    sheet.warning("hands", mix((swelling(choir), 0, 0.7), (grow(noise(600, 2000, n, 0.05, 1e6, to=1.5), 0.1), 0, 0.28), *leaves)[: int(n * SR)])
    # The hands close: a wet slap and a page slammed shut.
    sheet.once("hands-hit", mix(
        (speed(paper.ink, 0.9), 0, 0.7), (speed(paper.page, 0.8), 0, 0.6), (tone(430, 120, 0.2, 0.002, 0.17, "soft"), 0, 0.9),
        (tone(300, 90, 0.18, 0.002, 0.15, "soft"), 0.07, 0.6),
    ))


def warnings(sheet, paper):
    # Lane: claws over paper, faster and faster, and a purr that climbs.
    n = 1.2
    sheet.warning("lunge", mix((pulses(paper.scratch, n, 0.25, 0.07), 0, 0.95), (grow(purr(n, 170, 340), 0.25), 0, 0.2))[: int(n * SR)])
    # Circle, from above: "tink-tink" on the lantern, and its light sinks.
    tink = fade(mix((paper.brass, 0, 0.7), (bell(880, 0.12, 0.3), 0, 0.7), (tone(440, 330, 0.07, 0.002, 0.06, "soft"), 0, 0.6)), 0, 0.03)
    for name, n in (("snuff", 1.38), ("snuff-quick", 0.83)):
        rest = n - 0.34
        sheet.warning(name, mix((double(tink), 0, 0.9), (falling(rest, 900, 300, (13, 0.03)), 0.34, 0.4), (grow(noise(500, 1600, rest, 0.03, 1e6, to=0.6), 0.4), 0.34, 0.25)))
    # Circle, on you: two blots of ink, and it whispers up your back.
    n = 1.0
    drip = mix((paper.blot[: int(0.12 * SR)], 0, 0.8), (tone(380, 190, 0.1, 0.002, 0.09, "soft"), 0, 0.9))
    whisper = trembling(noise(700, 1900, n - 0.36, 0.03, 1e6, to=1.4) * 0.5 + tone(233, 311, n - 0.36, 0.03, 1e6, "reed") * 0.5, 17)
    sheet.warning("curse", mix((double(fade(drip, 0, 0.03), 0.16), 0, 0.95), (grow(whisper, 0.45), 0.36, 0.5)))
    # Its own: a sheet torn in two, tear by tear.
    n = 1.2
    tears = [(paper.rip(0.13, 1.1 + 0.35 * at / n), at, 0.7 + 0.3 * at / n) for at in quickening(n, 0.22, 0.08)]
    sheet.warning("split", mix(*tears, (grow(tone(311, 233, n / 2, 0.03, 1e6, "reed", (6, 0.02)), 0.5), 0, 0.2), (grow(tone(311, 415, n / 2, 0.03, 1e6, "reed", (6, 0.02)), 0.6), n / 2, 0.22))[: int(n * SR)])
    # Jump: one long "mrrow?" that winds up and springs.
    n = 1.4
    sheet.warning("pulse", mix((snap_up(n, 390, 640, 620, (1, 0.1)), 0, 0.5), (snap_up(n, 195, 320, 310, (1, 0.1)), 0, 0.35)))


def blows(sheet, paper):
    for i, rate in enumerate((0.95, 1.08, 0.86)):
        sheet.once(f"lunge-hit-{i + 1}", mix(
            (speed(paper.swipe, rate), 0, 0.9), (paper.rip(0.22, 1.3 * rate), 0.03, 0.7), (tone(480 * rate, 150, 0.16, 0.002, 0.14, "soft"), 0.02, 0.8),
        ))
    # The tiles change places: one card turned over.
    sheet.once("flip", mix((speed(paper.page, 1.5), 0, 0.8), (tone(330, 494, 0.09, 0.003, 0.08, "soft"), 0.1, 0.7), (tone(494, 330, 0.09, 0.003, 0.08, "soft"), 0.2, 0.7)))
    # "Pff": out goes the light, and the dark has it.
    sheet.once("snuff-hit", mix(
        (fade(noise(500, 2600, 0.3, 0.004, 0.22, to=0.4), 0, 0.05), 0, 0.8), (tone(660, 165, 0.32, 0.004, 0.3, "soft"), 0, 0.7), (paper.brass, 0.02, 0.35),
    ))
    sheet.once("relit", mix((fade(speed(paper.flame, 1.3), 0, 0.15), 0, 0.7), (bell(587.3, 0.4), 0.04, 0.6), (bell(880, 0.45), 0.13, 0.65)))
    # The curse has you: the whisper laughs.
    sheet.once("haunted", mix(
        *[(tone(hz, hz * 0.8, 0.15, 0.005, 0.14, "reed", (9, 0.03)), 0.13 * i, 0.5) for i, hz in enumerate((466.2, 392, 329.6))],
        (speed(paper.ink, 0.75), 0, 0.6), (fade(noise(500, 1700, 0.55, 0.05, 0.5, to=0.6), 0, 0.1), 0.1, 0.3),
    ))
    # One is four: cards dealt round the yard.
    deal = [(speed(paper.page[int(0.3 * SR): int(0.55 * SR)], 1.2 + 0.1 * i), 0.09 * i, 0.8 - 0.08 * i) for i in range(4)]
    sheet.once("split-hit", mix(*deal, (speed(paper.ink, 1.1), 0, 0.6), (tone(520, 160, 0.22, 0.002, 0.19, "soft"), 0, 0.8)))
    # A copy pops: a paper bag, and ink runs out.
    for i, rate in enumerate((1.0, 1.12, 0.9)):
        sheet.once(f"copy-{i + 1}", mix(
            (paper.rip(0.16, 1.5 * rate), 0, 0.8), (tone(600 * rate, 200, 0.12, 0.002, 0.1, "soft"), 0, 0.9), (speed(paper.blot, rate), 0.05, 0.6),
        ))
    sheet.once("pulse-hit", mix(
        (fade(speed(paper.boom, 1.5), 0, 0.4), 0, 0.7), (tone(500, 110, 0.26, 0.002, 0.22, "soft"), 0, 0.9), (fade(noise(450, 1800, 0.45, 0.02, 0.4, to=0.5), 0, 0.1), 0.02, 0.4),
        (speed(paper.ink, 0.8), 0.02, 0.5),
    ))


def voices(sheet, paper):
    # A new chapter: "mrrr-OW", and the book turns its page.
    mrr = purr(0.4, 200, 290), tone(330, 620, 0.2, 0.02, 1e6, "reed", (6, 0.02)), tone(620, 260, 0.36, 0.005, 0.36, "reed", (6, 0.02))
    sheet.once("chapter", mix((mrr[0], 0, 0.4), (fade(mrr[1], 0.01, 0.01), 0.36, 0.42), (mrr[2], 0.55, 0.45), (speed(paper.mew, 0.7), 0.36, 0.4), (speed(paper.page, 0.8), 0.75, 0.8)))
    # Beaten: a small sorry mew, ink down the drain, the book shuts.
    sheet.once("beaten", mix(
        (tone(560, 300, 0.5, 0.03, 0.5, "reed", (5, 0.03)), 0, 0.42), (speed(paper.mew, 0.6), 0, 0.4), (tone(330, 130, 0.8, 0.05, 0.8, "soft", (7, 0.05)), 0.45, 0.5),
        (speed(paper.ink, 0.6), 0.5, 0.7), (speed(paper.page, 0.7), 1.0, 0.8), (fade(speed(paper.boom, 1.4), 0, 0.4), 1.45, 0.7), (tone(380, 100, 0.2, 0.002, 0.17, "soft"), 1.45, 0.8),
        (bell(587.3, 0.6), 1.62, 0.4),
    ))


def ascendant(sheet, paper):
    """Its Ascendant form's own; the rest is the raid's."""
    # Room: night comes down in long steps, and a small bell in each pool of
    # moonlight says where to be.
    n = 1.7
    night = sum(tone(hz, hz * 0.62, n, 0.05, 1e6, "soft", (4, 0.015)) for hz in (440, 523.3, 659.3)) / 3
    moon = [(bell(hz, 0.5, 0.25), 0.42 * i, 0.35 + 0.06 * i) for i, hz in enumerate((880, 987.8, 880, 1174.7))]
    sheet.warning("night", mix((swelling(night), 0, 0.75), *moon, (grow(noise(900, 2400, n, 0.05, 1e6, to=0.35), 0.15), 0, 0.25))[: int(n * SR)])
    sheet.once("night-hit", mix(
        (fade(speed(paper.boom, 1.2), 0, 0.6), 0, 0.7), (tone(560, 90, 0.4, 0.003, 0.36, "soft"), 0, 0.8), (fade(noise(500, 2000, 0.6, 0.01, 0.5, to=0.35), 0, 0.1), 0, 0.4),
        (bell(880, 0.7, 0.25), 0.16, 0.4),
    ))
    # Circle, from above: "mrr-mrr", and something with claws is in the air.
    n = 1.16
    mrr = fade(mix((purr(0.12, 330, 420), 0, 0.8), (paper.scratch(0.6), 0, 0.5)), 0.004, 0.02)
    sheet.warning("pounce", mix((double(mrr, 0.16), 0, 0.95), (falling(n - 0.34, 1050, 380, (9, 0.05)), 0.34, 0.42), (grow(noise(600, 1700, n - 0.34, 0.03, 1e6, to=0.7), 0.2), 0.34, 0.2)))
    for i, rate in enumerate((1.0, 1.15, 0.88)):
        sheet.once(f"pounce-hit-{i + 1}", mix(
            (tone(430 * rate, 110, 0.18, 0.002, 0.15, "soft"), 0, 0.9), (speed(paper.ink, 1.1 * rate), 0, 0.6), (speed(paper.swipe, 1.2 * rate), 0, 0.5), (paper.rip(0.18, 1.2 * rate), 0.03, 0.4),
        ))


def make(cut):
    sheet, paper = BossSheet("inkpurr"), Paper(cut)
    captain(sheet, paper)
    warnings(sheet, paper)
    blows(sheet, paper)
    voices(sheet, paper)
    ascendant(sheet, paper)
    return sheet
