"""Lumiwick, a paper lantern with wings: flames, cloth and a warm bell.

Its warnings have the shapes every boss's share (warning_shapes.py)."""
from skill_sheet import bell, noise, tone
from skill_sheets.recordings import SPELLS, SWISHES
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .boss_sheet import BossSheet
from .recordings import BOOM, KENNEY
from .warning_shapes import double, falling, grow, pulses, quickening, snap_up, swelling, trembling


class Lantern:
    """What Lumiwick is made of."""

    def __init__(self, cut):
        self.flame = highpass(cut.load(SPELLS + "spell_fire_03.ogg", 0, 1.0), 200)
        self.flap = cut.load(SWISHES + "swish-7.wav")
        self.whoosh = highpass(cut.load(SPELLS + "spell_fire_05.ogg"), 200)
        self.catch = lowpass(highpass(cut.load(SPELLS + "spell_fire_06.ogg", 0, 0.7), 250), 7000)
        self.puff = highpass(cut.load(SPELLS + "spell_fire_07.ogg"), 200)
        self.cloth = highpass(cut.load(KENNEY + "cloth2.ogg"), 250)
        self.boom = highpass(cut.load(BOOM, 0, 1.2), 90)


def dive(lantern, n):
    """Lane: wings beating faster and faster over a flame that climbs."""
    wing = lambda k: mix(
        (fade(speed(lantern.flap, 0.75 + 0.35 * k)[: int(0.14 * SR)], 0.004, 0.05), 0, 0.9), (tone(330 + 160 * k, 190, 0.08, 0.004, 0.07, "soft"), 0, 0.7),
    )
    return mix(
        (pulses(wing, n, 0.27, 0.075), 0, 0.8), (grow(tone(200, 450, n, 0.03, 1e6, "reed", (11, 0.03)), 0.3), 0, 0.14),
        (grow(noise(350, 1200, n, 0.05, 1e6, to=1.9), 0.15), 0, 0.24),
    )[: int(n * SR)]


def captain(sheet, lantern):
    """What its Spire captain borrows, as long as the captain's wind-up."""
    sheet.warning("dive", dive(lantern, 1.55))
    # "FWOOSH" down the lane, and a thump at its end.
    sheet.once("dive-hit", mix(
        (fade(lantern.flame, 0, 0.4), 0, 0.8), (speed(lantern.flap, 0.7), 0, 0.7), (tone(700, 150, 0.35, 0.01, 0.33, "reed", (17, 0.03)), 0, 0.3),
        (tone(420, 110, 0.18, 0.002, 0.15, "soft"), 0.3, 0.7),
    ))


def warnings(sheet, lantern):
    sheet.warning("dive-short", dive(lantern, 1.05))
    puh = fade(mix((lantern.puff[: int(0.12 * SR)], 0, 0.8), (tone(460, 280, 0.09, 0.002, 0.08, "soft"), 0, 0.9)), 0, 0.03)
    # Circle, from above: "puh-puh", and embers whistle down in twos and threes.
    n = 1.2
    embers = [(falling(0.3, 1150 - 110 * i, 520 - 40 * i, (11, 0.03)), 0.34 + 0.11 * i, 0.3 + 0.03 * i) for i in range(6)]
    sheet.warning("rain", mix((double(puh), 0, 0.95), *embers)[: int(n * SR)])
    # Room: it breathes in, wider and wider, its paper rattling.
    n = 1.1
    rattle = [(speed(lantern.cloth, 1.4)[: int(0.09 * SR)], 0.11 * i, 0.25 + 0.05 * i) for i in range(10)]
    wide = [(swelling(tone(hz, hz * 1.06, n, 0.04, 1e6, "soft", (5, 0.015))), 0, 0.2) for hz in (587.3, 740, 880)]
    sheet.warning("gust", mix((swelling(noise(900, 3200, n, 0.04, 1e6, to=0.55)), 0, 0.6), *wide, *rattle)[: int(n * SR)])
    # Jump: a flame turned up and up.
    n = 1.0
    sheet.warning("ring", mix((snap_up(n, 330, 600, 640, (1, 0.12)), 0, 0.5), (grow(trembling(noise(1200, 3000, n, 0.03, 1e6, to=1.3), 19), 0.1), 0, 0.12)))
    # Circle, from below: the ground crackles and glows.
    n = 1.23
    glow = trembling(noise(420, 1500, n - 0.34, 0.03, 1e6, to=1.3) * 0.6 + tone(210, 270, n - 0.34, 0.03, 1e6, "reed") * 0.5, 12)
    sheet.warning("scorch", mix((double(speed(puh, 0.8)), 0, 0.95), (grow(glow, 0.45), 0.34, 0.5)))
    # Its own, on you alone: a fuse that ticks faster and faster. Get away!
    n = 2.64
    tick = lambda k: mix((tone(560 + 320 * k, 420 + 240 * k, 0.05, 0.002, 0.045, "soft"), 0, 1.0), (bell(560 + 320 * k, 0.09, 0.3), 0, 0.4))
    sheet.warning("fuse", mix((pulses(tick, n, 0.34, 0.07), 0, 0.9), (grow(noise(900, 2600, n, 0.03, 1e6, to=1.3), 0.4), 0, 0.17))[: int(n * SR)])


def blows(sheet, lantern):
    # Soft: there are many of them.
    for i, hz in enumerate((420, 480, 370)):
        sheet.once(f"ember-{i + 1}", mix((fade(speed(lantern.puff, 1.2 + 0.1 * i), 0, 0.1), 0, 0.6), (tone(hz, 150, 0.12, 0.002, 0.1, "soft"), 0, 0.9)))
    sheet.once("gust-hit", mix((speed(lantern.whoosh, 1.1), 0, 0.8), (fade(noise(450, 2000, 0.6, 0.03, 0.5, to=0.5), 0, 0.1), 0, 0.5), (speed(lantern.flap, 0.6), 0, 0.6), (tone(400, 170, 0.3, 0.01, 0.28, "reed", (9, 0.03)), 0, 0.3)))
    # The ring leaves: a hoop of fire let go.
    sheet.once("ring-hit", mix((lantern.catch, 0, 0.8), (tone(260, 620, 0.2, 0.004, 0.19, "soft"), 0, 0.6), (tone(440, 130, 0.2, 0.002, 0.17, "soft"), 0, 0.7), (fade(noise(500, 2200, 0.5, 0.05, 0.42), 0, 0.1), 0.03, 0.3)))
    # The floor catches; its burning is not heard.
    sheet.once("scorch-hit", mix((fade(lantern.flame, 0, 0.5), 0, 0.8), (tone(360, 110, 0.24, 0.002, 0.2, "soft"), 0, 0.9), (fade(speed(lantern.boom, 1.8), 0, 0.3), 0, 0.4)))
    sheet.once("fuse-hit", mix(
        (fade(speed(lantern.boom, 1.35), 0, 0.5), 0, 0.8), (lantern.catch, 0, 0.7), (tone(560, 110, 0.24, 0.002, 0.2, "soft"), 0, 0.9), (noise(600, 3200, 0.22, 0.002, 0.15, to=0.5), 0, 0.4),
    ))


def flight(sheet, lantern):
    # Off it goes: three beats of its wings, and up.
    beats = [(speed(lantern.flap, 0.7 + 0.12 * i), 0.17 * i, 0.8) for i in range(3)]
    sheet.once("takeoff", mix(*beats, (tone(280, 660, 0.6, 0.05, 0.6, "reed", (6, 0.02)), 0.05, 0.35), (speed(lantern.cloth, 1.0), 0.3, 0.5)))
    # A brazier catches: one, two, three make a chord.
    for i, hz in enumerate((523.3, 659.3, 784.0)):
        sheet.once(f"lit-{i + 1}", mix((fade(speed(lantern.catch, 1.1), 0, 0.3), 0, 0.6), (bell(hz, 0.55, 0.3), 0.03, 0.8), (bell(hz * 1.5, 0.4, 0.2), 0.09, 0.3)))
    # And burns out: "fsss", the note sags.
    sheet.once("burnt-out", mix((fade(noise(700, 2600, 0.4, 0.004, 0.33, to=0.5), 0, 0.05), 0, 0.45), (tone(523.3, 330, 0.36, 0.005, 0.34, "soft"), 0, 0.7)))


def voices(sheet, lantern):
    # A new chapter: it flares up with a chirp.
    chirps = [(tone(hz, hz * 1.35, 0.1, 0.005, 0.1, "reed"), 0.13 * i, 0.5) for i, hz in enumerate((440, 523.3, 659.3))]
    sheet.once("chapter", mix(*chirps, (lantern.whoosh, 0.3, 0.9), (tone(330, 660, 0.4, 0.03, 0.42, "reed", (8, 0.02)), 0.4, 0.35), (bell(659.3, 0.6), 0.62, 0.4)))
    # Beaten: it flutters down, lands on its paper and glows, small.
    flutter = [(speed(lantern.flap, 1.05 - 0.05 * i), at, 0.65 - 0.06 * i) for i, at in enumerate(sorted(1.05 - q for q in quickening(1.05, 0.12, 0.24)))]
    sheet.once("beaten", mix(
        *flutter, (tone(700, 240, 1.0, 0.02, 1.0, "reed", (7, 0.04)), 0, 0.35), (fade(speed(lantern.boom, 1.5), 0, 0.4), 1.1, 0.6), (tone(380, 110, 0.2, 0.002, 0.18, "soft"), 1.1, 0.8),
        (lantern.cloth, 1.1, 0.7), (bell(523.3, 0.7), 1.35, 0.45), (bell(784, 0.7), 1.5, 0.35),
    ))


def ascendant(sheet, lantern):
    """Its Ascendant form's own; the rest is the raid's."""
    # Lane, and cold: gusts in quicker and quicker puffs, with a whistle.
    n = 1.52
    puff = lambda k: fade(noise(800 + 500 * k, 2600 + 900 * k, 0.12, 0.02, 0.1), 0.004, 0.03)
    whistle = lambda k: tone(620 + 330 * k, 700 + 420 * k, 0.09, 0.01, 0.08, "soft", (30, 0.02))
    sheet.warning("gale", mix((pulses(puff, n, 0.3, 0.085), 0, 0.6), (pulses(whistle, n, 0.3, 0.085), 0, 0.7), (grow(noise(500, 1500, n, 0.05, 1e6, to=1.6), 0.15), 0, 0.15))[: int(n * SR)])
    sheet.once("gale-hit", mix(
        (fade(noise(900, 3600, 0.6, 0.01, 0.45, to=0.5), 0, 0.1), 0, 0.5), (tone(1050, 420, 0.4, 0.01, 0.38, "soft", (12, 0.03)), 0, 0.5), (speed(lantern.flap, 0.7), 0, 0.7),
        (tone(400, 150, 0.18, 0.002, 0.15, "soft"), 0, 0.7),
    ))
    # Two rings bound by one fuse: a match struck, and a bell for each ring.
    sheet.once("wicks", mix(
        (fade(noise(1400, 4000, 0.22, 0.01, 0.16), 0, 0.05), 0, 0.35), (fade(speed(lantern.catch, 1.3), 0, 0.2), 0.1, 0.6),
        (bell(523.3, 0.5, 0.3), 0.22, 0.8), (bell(784, 0.5, 0.3), 0.4, 0.8), (bell(523.3, 0.5, 0.3), 0.58, 0.55), (bell(784, 0.5, 0.3), 0.58, 0.55),
    ))


def make(cut):
    sheet, lantern = BossSheet("lumiwick"), Lantern(cut)
    captain(sheet, lantern)
    warnings(sheet, lantern)
    blows(sheet, lantern)
    flight(sheet, lantern)
    voices(sheet, lantern)
    ascendant(sheet, lantern)
    return sheet
