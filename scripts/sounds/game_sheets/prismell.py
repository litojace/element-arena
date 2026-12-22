"""Prismell, all glass: taps, chimes and light that hums.

The light relay climbs one scale, a note for each it reaches, so a longer
chain is heard; the shield breaks on the last."""
from skill_sheet import bell, noise, tone
from skill_sheets.recordings import BREAKING, SFX
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .boss_sheet import BossSheet
from .recordings import BOOM, GLASS
from .warning_shapes import double, falling, grow, pulses, swelling

# D major pentatonic, from D5.
SCALE = [587.3, 659.3, 740.0, 880.0, 987.8, 1174.7]


class Glass:
    """What Prismell is made of."""

    def __init__(self, cut):
        self.clink = lowpass(highpass(cut.load(GLASS + "6.ogg", 0, 0.7), 500), 7000)
        self.breaking = lowpass(highpass(cut.load(BREAKING + "bfh1_glass_breaking_01.ogg", 0, 1.0), 400), 7000)
        self.shards = lowpass(highpass(cut.load(BREAKING + "bfh1_glass_falling_01.ogg", 0, 1.0), 500), 7000)
        self.click = highpass(cut.load(SFX + "switch_01.ogg"), 300)
        self.boom = highpass(cut.load(BOOM, 0, 1.0), 90)


def beam(hz, n=0.24):
    """Light let go: "TSHING"."""
    return mix((tone(hz, hz * 0.32, n, 0.002, n * 0.85, "soft"), 0, 0.7), (noise(1100, 3600, n, 0.002, n * 0.7, to=0.6), 0, 0.25))


def lance(n):
    """Lane: a glass tapped faster and faster as the light runs up it."""
    tap = lambda k: bell(620 * (1 + 0.45 * k), 0.13, 0.4)
    return mix(
        (pulses(tap, n, 0.24, 0.06), 0, 0.7), (grow(tone(310, 620, n, 0.03, 1e6, "reed"), 0.25), 0, 0.16),
        (grow(noise(1200, 3000, n, 0.05, 1e6, to=1.3), 0.15), 0, 0.12),
    )[: int(n * SR)]


def captain(sheet, glass):
    """What its Spire captain borrows, as long as the captain's wind-up."""
    sheet.warning("lance", lance(1.45))
    # Three beams at once: "TSHING".
    sheet.once("lance-hit", mix(
        (tone(1500, 480, 0.24, 0.002, 0.2, "soft"), 0, 0.6), (bell(988, 0.45, 0.5), 0, 0.6), (bell(1318, 0.35, 0.4), 0.02, 0.4),
        (fade(speed(glass.clink, 1.1), 0, 0.3), 0.01, 0.6), (tone(420, 160, 0.14, 0.002, 0.12, "soft"), 0, 0.6),
    ))


def warnings(sheet, glass):
    sheet.warning("lance-short", lance(1.1))
    # Room: a fan of light opens, ray by ray, each a chime of one chord.
    n = 1.45
    hum = sum(tone(hz, hz, n, 0.05, 1e6, "soft", (5, 0.008)) for hz in (293.7, 440, 587.3)) / 3
    rays = [(bell(hz, 0.3, 0.3), 0.15 * i, 0.3 + 0.05 * i) for i, hz in enumerate((440, 493.9, 587.3, 659.3, 740, 880, 987.8, 1108.7, 1174.7))]
    sheet.warning("fan", mix((swelling(hum), 0, 0.75), *rays)[: int(n * SR)])
    # Its own: look away! Two notes back and forth, brighter and brighter.
    n = 1.58
    back_and_forth = [(tone(hz, hz, 0.15, 0.008, 0.2, "reed"), 0.158 * i, 0.5 + 0.05 * i) for i, hz in enumerate((440, 659.3) * 5)]
    sheet.warning("glare", mix(*back_and_forth, (grow(noise(900, 2600, n, 0.05, 1e6, to=1.6), 0.1), 0, 0.2))[: int(n * SR)])
    # Circle, from above: ting-ting, and a ring of glass sinks round you.
    n = 1.54
    ting = fade(mix((bell(784, 0.16, 0.4), 0, 1.0), (speed(glass.clink, 1.3)[: int(0.1 * SR)], 0, 0.5), (tone(420, 320, 0.07, 0.002, 0.06, "soft"), 0, 0.6)), 0, 0.03)
    rest = n - 0.36
    ring = falling(rest, 1050, 390, (6, 0.015)) * 0.6 + falling(rest, 700, 260, (6, 0.015)) * 0.6
    sheet.warning("halo", mix((double(ting), 0, 0.9), (ring, 0.36, 0.45)))


def blows(sheet, glass):
    # The lance, and off the mirror a moment later, higher.
    for i, hz in enumerate((1250, 1560)):
        sheet.once(f"beam-{i + 1}", mix(
            (beam(hz), 0, 0.9), (bell(SCALE[3 + i], 0.4, 0.4), 0, 0.5), (fade(speed(glass.clink, 1.0 + 0.15 * i), 0, 0.3), 0.01, 0.5), (tone(420, 160, 0.13, 0.002, 0.11, "soft"), 0, 0.6),
        ))
    # A slice of light slams down.
    chord = [(bell(hz, 0.5, 0.4), 0.012 * i, 0.4) for i, hz in enumerate((587.3, 740, 880))]
    sheet.once("fan-hit", mix(*chord, (beam(1100, 0.3), 0, 0.7), (fade(speed(glass.boom, 1.7), 0, 0.3), 0, 0.6), (tone(480, 130, 0.18, 0.002, 0.15, "soft"), 0, 0.8)))
    # "PAFF": a flash bulb, and it rings in your eyes a moment.
    sheet.once("glare-hit", mix(
        (noise(600, 4200, 0.28, 0.002, 0.18, to=0.6), 0, 0.7), (tone(700, 210, 0.16, 0.002, 0.13, "soft"), 0, 0.8), (tone(880, 830, 0.6, 0.02, 0.55, "soft", (6, 0.01)), 0.04, 0.35),
    ))
    # The ring shuts: "clack", like a glass set on a table too hard.
    sheet.once("halo-hit", mix(
        (glass.clink, 0, 0.8), (tone(620, 170, 0.18, 0.002, 0.15, "soft"), 0, 0.9), (fade(speed(glass.boom, 1.9), 0, 0.25), 0, 0.5), (bell(784, 0.35, 0.5), 0, 0.5),
        (fade(speed(glass.shards, 1.2), 0, 0.3), 0.03, 0.4),
    ))


def light(sheet, glass):
    for i, hz in enumerate(SCALE):
        sheet.once(f"link-{i + 1}", mix((bell(hz, 0.45, 0.3), 0, 0.9), (tone(hz / 2, hz / 2, 0.3, 0.02, 0.28, "soft"), 0, 0.35)))
    # The shield goes, all of it at once.
    sheet.once("shield", mix(
        (glass.breaking, 0, 0.9), (fade(speed(glass.boom, 1.4), 0, 0.4), 0, 0.6), (tone(520, 120, 0.22, 0.002, 0.19, "soft"), 0, 0.8),
        *[(bell(hz, 0.5, 0.4), 0.05 * i, 0.35) for i, hz in enumerate((1174.7, 880, 587.3))], (fade(glass.shards, 0.02, 0.3), 0.2, 0.5),
    ))
    for i, hz in enumerate((740, 830)):
        sheet.once(f"turn-{i + 1}", mix((glass.click, 0, 0.8), (bell(hz, 0.16, 0.3), 0.01, 0.6), (tone(330, 260, 0.05, 0.002, 0.04, "soft"), 0, 0.7)))
    # They turn back by themselves: a ratchet running down.
    back = [(speed(glass.click, 1.2 - 0.06 * i), 0.07 * i, 0.8) for i in range(5)]
    sheet.once("scramble", mix(*back, *[(bell(hz, 0.16, 0.3), 0.07 * i, 0.45) for i, hz in enumerate((880, 784, 698.5, 622.3, 554.4))]))


def voices(sheet, glass):
    # A new chapter: every facet of its shell rings.
    shake = [(bell(hz, 0.25, 0.4), 0.055 * i, 0.5) for i, hz in enumerate((880, 1174.7, 987.8, 1318.5, 880, 1174.7, 740, 987.8))]
    sheet.once("chapter", mix(*shake, (tone(440, 880, 0.4, 0.03, 1e6, "reed", (9, 0.02)), 0.1, 0.25), (tone(880, 587.3, 0.35, 0.005, 0.35, "reed", (9, 0.02)), 0.5, 0.35), (beam(1200, 0.35), 0.5, 0.6)))
    # Beaten: it cracks, falls down its own scale and settles in bits.
    down = [(bell(hz, 0.5, 0.35), 0.35 + 0.12 * i, 0.5) for i, hz in enumerate(reversed(SCALE))]
    sheet.once("beaten", mix((glass.clink, 0, 0.8), (glass.breaking, 0.12, 0.7), *down, (fade(speed(glass.boom, 1.3), 0, 0.5), 1.1, 0.7), (tone(380, 110, 0.2, 0.002, 0.18, "soft"), 1.1, 0.7), (glass.shards, 1.12, 0.5)))


def ascendant(sheet, glass):
    """Its Ascendant form's own; the rest is the raid's."""
    # Circle, where the light falls: ting-ting, and the sun is covered up, a
    # chord that darkens note by note.
    n = 1.6
    ting = fade(mix((bell(587.3, 0.16, 0.4), 0, 1.0), (tone(330, 260, 0.08, 0.002, 0.07, "soft"), 0, 0.7)), 0, 0.03)
    dark = [(fade(grow(tone(hz, hz * 0.7, n - 0.36 - 0.28 * i, 0.04, 1e6, "reed", (4, 0.012)), 0.4), 0.01, 0.01), 0.36 + 0.28 * i, 0.17) for i, hz in enumerate((880, 698.5, 554.4, 440))]
    sheet.warning("eclipse", mix((double(ting, 0.17), 0, 0.9), *dark)[: int(n * SR)])
    # The sun falls on the old window, and opens at the new one.
    sheet.once("eclipse-hit", mix(
        (fade(speed(glass.boom, 1.4), 0, 0.5), 0, 0.7), (tone(500, 110, 0.24, 0.002, 0.2, "soft"), 0, 0.9), (fade(glass.shards, 0, 0.4), 0.02, 0.4),
        *[(bell(hz, 0.5, 0.3), 0.3 + 0.07 * i, 0.5) for i, hz in enumerate((587.3, 880, 1174.7))],
    ))
    # A dark prism lodges on somebody: a clink the wrong way round.
    sheet.once("umbral", mix(
        (glass.clink, 0, 0.6), (tone(740, 311, 0.4, 0.004, 0.38, "reed", (6, 0.02)), 0.02, 0.45), (bell(311.1, 0.6, 0.4), 0.12, 0.6), (bell(293.7, 0.6, 0.4), 0.14, 0.45),
    ))
    # Its last two seconds: it cracks, crack by crack, higher.
    n = 2.0
    crack = lambda k: mix((speed(glass.clink, 1.0 + 0.5 * k)[: int(0.09 * SR)], 0, 0.7), (tone(311 + 311 * k, 233 + 200 * k, 0.07, 0.002, 0.06, "reed"), 0, 0.6))
    sheet.warning("umbral-last", mix((pulses(crack, n, 0.36, 0.09), 0, 0.9), (grow(tone(155, 311, n, 0.03, 1e6, "reed", (8, 0.02)), 0.3), 0, 0.2))[: int(n * SR)])
    # Handed the light: the dark goes out of it.
    sheet.once("cleansed", mix(*[(bell(hz, 0.45, 0.3), 0.06 * i, 0.7) for i, hz in enumerate((440, 659.3, 880, 1318.5))], (glass.click, 0, 0.5)))


def make(cut):
    sheet, glass = BossSheet("prismell"), Glass(cut)
    captain(sheet, glass)
    warnings(sheet, glass)
    blows(sheet, glass)
    light(sheet, glass)
    voices(sheet, glass)
    ascendant(sheet, glass)
    return sheet
