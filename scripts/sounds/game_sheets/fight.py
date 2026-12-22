"""What a fight sounds like besides the skills: hits, falls, your own moves,
the count, and what a raid's party needs to hear.

Told apart with the eyes closed: a hit you land is a dry "pap", one you take
a hollow, falling "bonk", one between others a pillow's thud."""
import numpy as np

from skill_sheet import Sheet, bell, noise, tone
from skill_sheets.recordings import BREAKING, SFX, SWISHES, WOOD_METAL
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .recordings import DINGS, KENNEY, PUNCHES


def body(start, end, n):
    """A cartoon hit's body: a note that drops at once."""
    return tone(start, end, n, 0.002, n * 0.8, "soft")


def knock(cut, name, rate, low=250):
    """A short knock on wood, its rumble gone (a phone can't play it)."""
    return highpass(speed(cut.load(WOOD_METAL + name), rate), low)


# The weight of a hit you land, felt under its "pap" (option C, the owner's
# pick): one short drop, the same under all, by how far its peak stands over
# the clip's loudness. From 200 Hz, so it leaves a boss's warnings alone.
THUMP = tone(200, 62, 0.155, 0.002, 0.05)[: int(0.0618 * SR)]
LIGHT_THUMP, HEAVY_THUMP = 14.7, 14.2
# What the two need so as not to pass full scale; the game turns it back up.
THUMP_ROOM = 12.04


def hits(sheet, cut):
    slap = cut.load(BREAKING + "bfh1_hit_08.ogg", 0, 0.16)
    books = [cut.load(KENNEY + f"{name}.ogg", 0, 0.2) for name in ("bookClose", "bookPlace1", "bookPlace3")]
    paps = [(slap, 1.15), (books[0], 1.35), (books[1], 1.5), (slap, 1.4)]
    for i, (y, rate) in enumerate(paps):
        sheet.once(f"land-light-{i + 1}", mix(
            (fade(speed(highpass(y, 200), rate), 0, 0.05), 0, 0.9),
            (body(520 + 35 * i, 260, 0.05), 0, 0.45),
        ))
        sheet.weigh(f"land-light-{i + 1}", THUMP, LIGHT_THUMP, THUMP_ROOM)
    # A heavy one is a real punch, longer and lower.
    punches = [("hit12", 0.28), ("hit14", 0.36), ("hit15", 0.27), ("hit18", 0.3)]
    for i, (name, start) in enumerate(punches):
        whole = cut.load(PUNCHES + f"{name}.mp3.flac")
        top = int(np.argmax(np.abs(whole)))
        punch = whole[max(0, top - int(0.012 * SR)): top + int(0.24 * SR)]
        punch = punch / np.max(np.abs(punch))
        sheet.once(f"land-heavy-{i + 1}", mix(
            (fade(punch, 0.002, 0.16), 0, 0.9),
            (body(430 - 25 * i, 120, 0.15), 0.004, 0.7),
            (fade(speed(books[i % 3], 1.0), 0, 0.08), 0.004, 0.4),
        ))
        sheet.weigh(f"land-heavy-{i + 1}", THUMP, HEAVY_THUMP, THUMP_ROOM)
    # You: a hollow "bonk" that falls, all in what a phone plays.
    hollow = ["wooden_01.ogg", "wooden_02.ogg", "wooden_01.ogg", "wooden_03.ogg"]
    for i, name in enumerate(hollow):
        shell = highpass(cut.load(SFX + name, 0, 0.22), 200)
        sheet.once(f"taken-{i + 1}", mix(
            (fade(speed(shell, (1.25, 0.72, 1.45, 0.62)[i]), 0, 0.12), 0, 0.6),
            (body(780 - 40 * i, 330 - 15 * i, 0.17), 0, 0.85),
            (fade(speed(slap, 0.9), 0, 0.08), 0, 0.7),
        ))
    for i, rate in enumerate((0.9, 1.0, 1.12)):
        sheet.once(f"others-{i + 1}", fade(lowpass(speed(books[i], rate), 1400), 0, 0.08))
    # Blinded: a swing through the air, up and gone.
    for i, rate in enumerate((2.4, 2.8)):
        whiff = speed(cut.load(SWISHES + f"swish-{(7, 9)[i]}.wav"), rate)
        sheet.once(f"miss-{i + 1}", mix((whiff, 0, 0.6), (noise(900, 2600, 0.17, 0.05, 0.12, to=1.7), 0, 0.7)))
    sheet.once("combo", mix((bell(784, 0.2, 0.2), 0, 0.7), (bell(1175, 0.28, 0.2), 0.055, 0.8)))
    sheet.once("ambush", mix(
        (tone(700, 175, 0.2, 0.004, 0.18, "reed"), 0, 0.5),
        (knock(cut, "wood_hit_05.ogg", 1.0), 0, 0.8),
    ))


def falls(sheet, cut):
    """A knockout's own sound; its finish has its own (other work)."""
    thump = cut.load(BREAKING + "bfh1_hit_06.ogg", 0, 0.4)
    # Yours: the blow, then a bright "ta-da" a fourth up.
    sheet.once("ko-yours", mix(
        (highpass(thump, 150), 0, 0.9), (body(420, 95, 0.22), 0, 0.7),
        (bell(988, 0.3, 0.25), 0.09, 0.4), (bell(1319, 0.5, 0.25), 0.17, 0.5),
    ))
    # You fall: the blow, then a slide down that lands.
    sheet.once("ko-you", mix(
        (highpass(thump, 150), 0, 0.9), (body(520, 120, 0.2), 0, 0.7),
        (tone(620, 230, 0.42, 0.03, 0.5, "reed", (7, 0.015)), 0.12, 0.42),
        (speed(thump, 1.3), 0.52, 0.35),
    ))
    sheet.once("ko-other", mix((lowpass(thump, 1800), 0, 0.9), (body(330, 110, 0.16), 0, 0.5)))


def moves(sheet, cut):
    for i, (n, rate) in enumerate(((4, 1.5), (7, 1.35), (9, 1.7))):
        swish = speed(cut.load(SWISHES + f"swish-{n}.wav"), rate)
        air = noise(420 + 60 * i, 1500 + 150 * i, 0.2, 0.05, 0.14, to=1.6)
        sheet.once(f"dash-{i + 1}", mix((swish, 0.01, 0.7), (air, 0, 0.5)))
    cloth = highpass(cut.load(KENNEY + "cloth2.ogg", 0.02, 0.24), 200)
    for i, hz in enumerate((330, 350, 311)):
        sheet.once(f"jump-{i + 1}", mix(
            (tone(hz, hz * 1.75, 0.085, 0.006, 0.08, "soft"), 0, 0.6),
            (fade(speed(cloth, 1.3 + 0.1 * i), 0, 0.08), 0, 0.5),
        ))
    for i, n in enumerate((0, 1, 8)):
        step = cut.load(KENNEY + f"footstep0{n}.ogg", 0, 0.2)
        sheet.once(f"land-{i + 1}", mix((fade(speed(step, 1.15), 0, 0.06), 0, 0.9), (body(300, 170, 0.06), 0, 0.35)))


def calls(sheet, cut):
    """The count, and what is ready."""
    block = knock(cut, "wood_hit_07.ogg", 1.25)
    sheet.once("count", mix((block, 0, 0.9), (tone(860, 820, 0.09, 0.002, 0.08, "soft"), 0, 0.45)))
    # "Fight!": both blocks and a bright chord that opens.
    chord = [(bell(hz, 0.42, 0.22), 0.012 * i, 0.32) for i, hz in enumerate((523, 784, 1047))]
    sheet.once("go", mix(
        (speed(block, 1.5), 0, 0.9), (body(520, 180, 0.12), 0, 0.5), *chord,
        (noise(1200, 4200, 0.25, 0.02, 0.2), 0, 0.14),
    ))
    # Ultimate ready: a sweep up into two struck bells, like nothing else here.
    ring = highpass(cut.load(DINGS + "ding.2.ogg", 0, 0.7), 400)
    sheet.once("ult-ready", mix(
        (tone(392, 1175, 0.2, 0.12, 0.2, "soft"), 0, 0.4),
        (noise(700, 2200, 0.22, 0.17, 0.05, to=1.8), 0, 0.22),
        (bell(1175, 0.35, 0.3), 0.19, 0.6), (bell(1568, 0.5, 0.25), 0.27, 0.55),
        (fade(ring, 0, 0.5), 0.19, 0.25),
    ))
    sheet.once("ex-armed", mix((bell(784, 0.14, 0.3), 0, 0.6), (bell(1175, 0.24, 0.3), 0.06, 0.6)))


def party(sheet, cut):
    """A raid's party: open, down, being helped, back up."""
    crack = cut.load(BREAKING + "bfh1_breaking_03.ogg", 0, 0.32)
    # "OPEN!": something cracks, then two quick calls up, twice: hit it now.
    call = mix((tone(698, 698, 0.09, 0.004, 0.09, "square"), 0, 0.4), (tone(1047, 1047, 0.13, 0.004, 0.12, "square"), 0.085, 0.45))
    sheet.once("open", mix((highpass(crack, 300), 0, 0.7), (call, 0.08, 0.75), (call, 0.34, 0.6)))
    sheet.once("down-you", mix(
        (tone(440, 415, 0.22, 0.01, 0.22, "reed"), 0, 0.6), (tone(330, 220, 0.5, 0.02, 0.5, "reed", (6, 0.02)), 0.2, 0.7),
    ))
    # A mate is down: a small "uh-oh", then again, softer.
    uhoh = mix((tone(587, 587, 0.1, 0.008, 0.1, "soft"), 0, 0.7), (tone(440, 430, 0.17, 0.008, 0.17, "soft"), 0.12, 0.7))
    sheet.once("down-mate", mix((uhoh, 0, 0.9), (uhoh, 0.38, 0.5)))
    # Each quarter of a revive, a step up; then the chord they lead to.
    for i, hz in enumerate((392, 494, 587)):
        sheet.once(f"reviving-{i + 1}", mix((bell(hz, 0.26, 0.2), 0, 0.8), (noise(500, 1500, 0.2, 0.08, 0.1), 0, 0.12)))
    sheet.once("revived", mix(*[(bell(hz, 0.5, 0.25), 0.07 * i, 0.5) for i, hz in enumerate((587, 784, 988, 1175))]))


def make(cut):
    sheet = Sheet("fight")
    hits(sheet, cut)
    falls(sheet, cut)
    moves(sheet, cut)
    calls(sheet, cut)
    party(sheet, cut)
    return sheet
