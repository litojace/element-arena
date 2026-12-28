"""What a match says besides its blows: rounds, pick-ups, a rite, the party's
ping, and the Spire's climb. Small and round: most come often, and none is a
danger, except the horns."""
from skill_sheet import Sheet, bell, noise, tone
from skill_sheets.recordings import POPS, SFX, SPELLS
from sound_cut import fade, highpass, lowpass, mix, speed

from .recordings import DINGS, GLASS, JINGLES, KENNEY
from .warning_shapes import grow


class Drum:
    """A steel drum, one recorded stroke of it (an E), tuned to any note."""

    E = 667

    def __init__(self, cut):
        self.stroke = fade(cut.load(JINGLES + "jingles_STEEL/jingles_STEEL07.ogg", 0, 0.185), 0, 0.09)

    def note(self, hz, n=0.4):
        """The stroke, and a small bell that lets it ring on."""
        return mix((speed(self.stroke, hz / self.E), 0, 0.8), (bell(hz, n, 0.2), 0, 0.3))

    def run(self, *notes, n=0.4):
        """One after another: (hz, starts at)."""
        return mix(*[(self.note(hz, n), at, 0.6) for hz, at in notes])


def horn(hz, n):
    """A little toy horn: a reed and its fifth."""
    return mix((tone(hz, hz * 1.01, n, 0.03, n * 1.6, "reed", (6, 0.006)), 0, 0.6), (tone(hz * 1.5, hz * 1.515, n, 0.04, n * 1.4, "soft"), 0, 0.3))


def rounds(sheet, cut, drum):
    # The knockout sounds first: a breath, and then how the round went.
    breath = grow(noise(500, 1500, 0.3, 0.2, 0.4, to=1.8), 0.2)
    ring = highpass(cut.load(DINGS + "ding.2.ogg", 0.12, 0.7), 500)
    sheet.once("round-won", mix(
        (breath, 0, 0.2), (drum.run((784, 0), (1047, 0.1), (1319, 0.2), n=0.55), 0.28, 0.9), (fade(ring, 0, 0.4), 0.48, 0.12),
    ))
    # "Aw": two notes down, never a buzzer.
    sheet.once("round-lost", mix(
        (breath, 0, 0.15), (drum.note(523, 0.25), 0.28, 0.6), (drum.note(415), 0.47, 0.6), (tone(415, 370, 0.4, 0.02, 0.4, "soft", (6, 0.015)), 0.47, 0.4),
    ))
    sheet.once("round-drawn", mix((breath, 0, 0.15), (drum.run((659, 0), (659, 0.18)), 0.28, 0.8)))


def pick_ups(sheet, cut, drum):
    pop = [highpass(cut.load(POPS + f"pop{i}.ogg", 0, 0.12), 250) for i in (1, 2, 3)]
    clink = highpass(cut.load(GLASS + "6.ogg", 0, 0.3), 500)
    coins = lowpass(highpass(cut.load(SPELLS + "item_coins_02.ogg", 0, 0.45), 400), 8000)
    # Something to fetch: health is a bubble, energy a spark of a note.
    sheet.once("orb", mix((speed(pop[0], 0.9), 0, 0.4), (bell(880, 0.3, 0.15), 0.03, 0.5)))
    sheet.once("orb-energy", mix((fade(clink, 0, 0.2), 0, 0.3), (bell(1319, 0.12, 0.3), 0, 0.4), (bell(1319, 0.28, 0.3), 0.09, 0.45)))
    sheet.once("gem", mix((fade(speed(clink, 0.9), 0, 0.2), 0, 0.4), (bell(1175, 0.35, 0.3), 0, 0.5)))
    # Taken: health is a warm gulp up, energy runs up quicker and brighter.
    for i, lift in enumerate((1.0, 1.06, 0.94)):
        sheet.once(f"heal-{i + 1}", mix(
            (speed(pop[i], 1.1), 0, 0.45), (tone(392 * lift, 784 * lift, 0.16, 0.02, 0.2, "soft"), 0, 0.5), (bell(1047 * lift, 0.26, 0.12), 0.12, 0.4),
        ))
    sheet.once("energy", mix(*[(tone(hz, hz * 1.03, 0.09, 0.004, 0.08, "square"), 0.055 * i, 0.3) for i, hz in enumerate((659, 988, 1319))], (bell(1319, 0.25, 0.3), 0.12, 0.35)))
    sheet.once("gem-pickup", mix((fade(speed(clink, 1.1), 0, 0.15), 0, 0.5), (bell(1568, 0.2, 0.3), 0.01, 0.4)))
    sheet.once("gem-bank", mix((fade(coins, 0, 0.2), 0, 0.6), (drum.run((1047, 0), (1568, 0.09)), 0.04, 0.6)))


def party(sheet, cut, drum):
    book = cut.load(KENNEY + "bookClose.ogg", 0, 0.3)
    # A step of what the boss asks is done.
    sheet.once("step", drum.run((587, 0), (1175, 0.06), n=0.3))
    # A rite or a blessing taken: a stamp, and its glow.
    sheet.once("chosen", mix((fade(speed(book, 1.15), 0, 0.12), 0, 0.8), (drum.run((784, 0), (1175, 0.05)), 0.04, 0.5)))
    ding = fade(highpass(cut.load(DINGS + "ding.4.ogg", 0.01, 0.3), 800), 0, 0.2)
    sheet.once("ping", mix(*[(mix((ding, 0, 0.3), (bell(1397, 0.2, 0.25), 0, 0.5)), at, 0.8) for at in (0, 0.11)]))
    # The raid runs out of patience: a gong, and a low horn that leans up.
    gong = highpass(speed(cut.load(SFX + "gong_01.ogg", 0, 0.8), 0.7), 200)
    sheet.once("enrage", mix((fade(gong, 0, 0.5), 0, 0.5), (tone(233, 262, 0.95, 0.08, 1.6, "reed", (5, 0.012)), 0, 0.7), (tone(349, 392, 0.95, 0.1, 1.5, "reed"), 0, 0.4)))


def spire(sheet, cut, drum):
    # An Echo is coming: a note that rises into a bell played
    # backwards, as long as its ring.
    swell = bell(659, 0.78, 0.2)[::-1]
    gong = highpass(cut.load(SFX + "gong_01.ogg", 0, 0.78), 300)[::-1]
    sheet.once("echo-soon", mix((gong, 0, 0.3), (swell, 0, 0.45), (grow(tone(330, 659, 0.78, 0.06, 1e6, "soft"), 0.25), 0, 0.4), (grow(noise(600, 1600, 0.78, 0.3, 1e6, to=1.6), 0.1), 0, 0.12)))
    pop = [highpass(cut.load(POPS + f"pop{i}.ogg", 0, 0.12), 250) for i in (4, 5, 6)]
    for i, y in enumerate(pop):
        rate = (1.0, 1.12, 0.9)[i]
        sheet.once(f"echo-beaten-{i + 1}", mix(
            (speed(y, rate), 0, 0.5), (noise(500, 1700, 0.32, 0.004, 0.36, to=0.6), 0, 0.9), (tone(740 * rate, 330 * rate, 0.2, 0.004, 0.18, "soft"), 0, 0.3),
        ))
    sheet.once("wave-cleared", drum.run((784, 0), (1175, 0.11)))
    # The floor is clear and the stairs open: up the steps.
    sheet.once("floor-cleared", mix(
        *[(horn(hz, n), at, 0.45) for hz, at, n in ((392, 0, 0.16), (523, 0.15, 0.16), (659, 0.3, 0.16), (784, 0.45, 0.6))],
        (drum.run((1047, 0), (1319, 0.1), (1568, 0.2), n=0.55), 0.5, 0.7),
    ))
    # The captain calls its escorts: "ta-daa", lower than yours.
    sheet.once("escorts", mix((horn(294, 0.16), 0, 0.7), (horn(294, 0.12), 0.18, 0.6), (horn(392, 0.42), 0.31, 0.8)))


def make(cut):
    sheet = Sheet("match")
    drum = Drum(cut)
    for part in (rounds, pick_ups, party, spire):
        part(sheet, cut, drum)
    return sheet
