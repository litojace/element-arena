"""Snoozaku, a dream-eater fast asleep: breath and little chimes.

Its warnings have the shapes every boss's share (warning_shapes.py). Its
dream climbs one scale, a note a right step, so a wrong one sounds sour."""
from skill_sheet import bell, noise, tone
from skill_sheets.recordings import CREATURES, POPS
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .boss_sheet import BossSheet
from .recordings import BOOM
from .warning_shapes import double, falling, grow, pulses, snap_up, trembling

# G major pentatonic, from G4.
SCALE = [392.0, 440.0, 493.9, 587.3, 659.3, 784.0]


class Sleep:
    """What Snoozaku is made of."""

    def __init__(self, cut):
        self.snore = highpass(cut.load(CREATURES + "snore.ogg"), 160)
        self.breath = highpass(cut.load(CREATURES + "breath.ogg"), 250)
        self.nose = highpass(cut.load(CREATURES + "nose.ogg"), 200)
        self.sigh = cut.load(CREATURES + "ooh.ogg")
        self.boom = highpass(cut.load(BOOM, 0, 1.2), 90)
        self.pops = [cut.load(POPS + f"pop{i}.ogg") for i in (2, 6, 9)]

    def inhale(self, n, low=350, high=1500, to=1.9):
        return grow(noise(low, high, n, 0.05, 1e6, to=to), 0.2)


def chime(hz, n=0.5):
    return mix((bell(hz, n, 0.3), 0, 1.0), (bell(hz * 2, n * 0.6, 0.15), 0.012, 0.25))


def warnings(sheet, sleep):
    # Jump: one long breath in, and a chime glides up with it.
    n = 1.1
    sheet.warning("lullaby", mix(
        (snap_up(n, 330, 554, 560, (1, 0.2, 0.05)), 0, 0.5), (chime(659.3, 0.6), 0, 0.35), (sleep.inhale(n), 0, 0.18),
    ))
    # Lane: it snuffles nearer and nearer, faster and faster.
    n = 1.25
    snuffle = lambda k: fade(speed(sleep.nose, 0.9 + 0.5 * k)[: int(0.13 * SR)], 0.004, 0.05)
    sheet.warning("trunk", mix(
        (pulses(snuffle, n, 0.3, 0.075), 0, 0.9),
        (grow(tone(175, 360, n, 0.03, 1e6, "reed", (13, 0.03)), 0.35), 0, 0.22),
    ))
    # A short one: a breath blown into bubbles, "bloop-bloop-bloop".
    n = 0.9
    blow = [(tone(300 + 90 * i, 560 + 150 * i, 0.12, 0.01, 0.1, "soft"), 0.14 + 0.22 * i, 0.6 + 0.13 * i) for i in range(4)]
    sheet.warning("bubbles", fade(mix(*blow, (sleep.inhale(n, 500, 1800, 1.2), 0, 0.22)), 0.01, 0.05))
    # Circle, from above: ting-ting, and stars whistle down.
    n = 1.4
    ting = fade(mix((chime(784, 0.2), 0, 1.0), (tone(420, 300, 0.08, 0.002, 0.07, "soft"), 0, 0.7)), 0, 0.04)
    twinkles = [(bell(1568 * 0.89**i, 0.14, 0.2), 0.42 + 0.115 * i, 0.16 + 0.02 * i) for i in range(8)]
    sheet.warning("stars", mix((double(ting), 0, 0.9), (falling(n - 0.36, 1650, 560, (7, 0.02)), 0.36, 0.3), *twinkles))
    # Room, and it hurts from the first moment: two huge snores, each loud at
    # once and rattling ("KHRRRR... shoooo"), with a rest between them and an
    # end to hear coming. Nothing in it rises, as what you jump does.
    snores = []
    for start, level in ((0.0, 1.0), (2.0, 0.9)):
        drag = trembling(tone(260, 190, 0.9, 0.02, 1e6, "reed") * 0.6 + noise(300, 900, 0.9, 0.02, 1e6, to=0.7) * 0.6, 21)
        snores += [
            (fade(drag, 0.01, 0.1), start, 0.8 * level),
            *[(speed(sleep.snore, 0.62 + 0.03 * i), start + 0.4 * i, 0.7 * level) for i in range(2)],
            (tone(430, 200, 0.7, 0.05, 0.65, "soft", (6, 0.03)), start + 1.05, 0.35 * level),
            (noise(500, 1700, 0.7, 0.05, 0.6, to=0.55), start + 1.05, 0.22 * level),
        ]
    sheet.warning("snore", mix(*snores))


def blows(sheet, sleep):
    # A ring leaves: one soft chime, "jump this".
    for i, hz in enumerate((587.3, 659.3, 523.3)):
        sheet.once(f"ring-{i + 1}", mix((chime(hz, 0.42), 0, 0.9), (noise(500, 1500, 0.3, 0.03, 0.25, to=1.5), 0, 0.25)))
    # A trunk like a pillow full of sand.
    sheet.once("trunk-hit", mix(
        (fade(speed(sleep.boom, 1.35), 0, 0.5), 0, 0.8), (tone(400, 95, 0.24, 0.002, 0.2, "soft"), 0, 0.9),
        (lowpass(noise(300, 1600, 0.3, 0.002, 0.2), 2500), 0, 0.5),
    ))
    # The stars come down in one twinkling crash.
    shards = [(bell(hz, 0.4, 0.4), 0.035 * i, 0.5 - 0.05 * i) for i, hz in enumerate((1175, 1568, 988, 1319, 880))]
    sheet.once("stars-hit", mix(
        *shards, (fade(speed(sleep.boom, 1.8), 0, 0.3), 0, 0.6), (tone(560, 170, 0.16, 0.002, 0.13, "soft"), 0, 0.7),
    ))
    for i, (pop, hz) in enumerate(zip(sleep.pops, (620, 700, 560))):
        sheet.once(f"pop-{i + 1}", mix((pop, 0, 0.8), (tone(hz, hz * 1.7, 0.07, 0.002, 0.06, "soft"), 0, 0.5)))


def dreams(sheet, sleep):
    sheet.once("dream", mix(
        *[(chime(hz, 0.7), 0.11 * i, 0.6) for i, hz in enumerate((392.0, 587.3, 784.0))],
        (sleep.inhale(0.6, 500, 1800, 1.7), 0, 0.2),
    ))
    for i, hz in enumerate(SCALE):
        sheet.once(f"step-{i + 1}", mix((chime(hz, 0.55), 0, 0.9), (chime(hz * 1.5, 0.4), 0.06, 0.35)))
    # The dream goes off, like milk: the chime sags, two notes that grate a little.
    sour = [(tone(hz, hz * 0.62, 0.62, 0.004, 0.6, "reed", (8, 0.02)), 0.0, 0.4) for hz in (392.0, 415.3)]
    sheet.once("nightmare", mix(*sour, (fade(speed(sleep.boom, 1.1), 0, 0.6), 0.02, 0.6), (speed(sleep.sigh, 0.7), 0.05, 0.5)))


def voices(sheet, sleep):
    # A new chapter: it turns over with a grumpy yawn.
    yawn = tone(260, 520, 0.4, 0.05, 1e6, "reed", (5, 0.03)), tone(520, 170, 0.6, 0.01, 0.6, "reed", (5, 0.03))
    sheet.once("chapter", mix((fade(yawn[0], 0.02, 0.03), 0, 0.35), (yawn[1], 0.38, 0.4), (speed(sleep.sigh, 0.75), 0.1, 0.8), (chime(392, 0.7), 0.95, 0.4)))
    # Beaten: a last yawn, a lullaby down the stairs, and a thump into bed.
    down = [(chime(hz, 0.6), 0.45 + 0.17 * i, 0.55) for i, hz in enumerate((784.0, 659.3, 587.3, 392.0))]
    sheet.once("beaten", mix(
        (tone(480, 200, 0.6, 0.04, 0.6, "reed", (5, 0.03)), 0, 0.35), (speed(sleep.sigh, 0.65), 0, 0.7), *down,
        (fade(speed(sleep.boom, 1.2), 0, 0.6), 1.2, 0.8), (tone(380, 100, 0.22, 0.002, 0.2, "soft"), 1.2, 0.7),
    ))


def ascendant(sheet, sleep):
    """Its Ascendant form's own; the rest is the raid's."""
    # Room: sleep floods in, breath by breath, each higher; one raider knows
    # the way, so there is room between them to hear a call.
    n = 3.4
    breaths = []
    for i in range(4):
        at, hz = 0.85 * i, 262 * 1.122**(2 * i)
        breaths += [
            (fade(tone(hz, hz * 1.5, 0.5, 0.06, 1e6, "soft", (5, 0.015)), 0.02, 0.1), at, 0.42 + 0.06 * i),
            (fade(noise(400, 1300, 0.55, 0.08, 1e6, to=1.7), 0.02, 0.1), at, 0.3 + 0.07 * i),
            (chime(hz * 2, 0.3), at + 0.45, 0.4 + 0.05 * i),
        ]
    sheet.warning("tide", mix(*breaths, (tone(393, 1100, 0.3, 0.02, 1e6, "soft"), n - 0.3, 0.3))[: int(n * SR)])
    sheet.once("tide-hit", mix(
        (fade(noise(300, 1500, 0.9, 0.03, 0.7, to=0.5), 0, 0.2), 0, 0.5), (tone(523, 131, 0.6, 0.004, 0.55, "soft", (4, 0.02)), 0, 0.7),
        (speed(sleep.sigh, 0.7), 0.02, 0.6), (chime(784, 0.7), 0.2, 0.5),
    ))


def make(cut):
    sheet, sleep = BossSheet("snoozaku"), Sleep(cut)
    warnings(sheet, sleep)
    blows(sheet, sleep)
    dreams(sheet, sleep)
    voices(sheet, sleep)
    ascendant(sheet, sleep)
    return sheet
