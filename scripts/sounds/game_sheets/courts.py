"""What a PvP court's hazards sound like: a warning for who may be caught,
then the strike. One short sound for one danger, and nothing goes on after it:
a court has no background sound.

Each court is one thing: gas and a flame, pond water, a neon wire, toy wood,
sand on the wind."""
import numpy as np

from skill_sheet import noise, tone
from skill_sheets.recordings import POPS, SPELLS, SWISHES, WATER, WOOD_METAL
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .boss_sheet import BossSheet
from .recordings import SHORTS
from .warning_shapes import grow, pulses


def full(y):
    """As loud as it can be, so its level in a mix is only its own."""
    return y / np.max(np.abs(y))


def burners(sheet, cut):
    """Sweet Kitchen: the lighter clicks, faster and faster; "fwoomp"."""
    click = full(lowpass(highpass(cut.load(WOOD_METAL + "lock_open_01.ogg", 0, 0.08), 700), 4000))
    n = 1.1
    sheet.warning("burner", mix(
        (pulses(lambda k: fade(speed(click, 1.0 + 0.3 * k), 0, 0.02), n, 0.17, 0.07, 0.8), 0, 0.8),
        (grow(noise(700, 1900, n, 0.05, 1e6), 0.4), 0, 0.12),
    )[: int(n * SR)])
    whoosh = full(lowpass(highpass(cut.load(SPELLS + "spell_fire_05.ogg"), 200), 5000))
    for i, rate in enumerate((1.1, 1.25, 0.98)):
        sheet.once(f"burner-{i + 1}", mix(
            (fade(speed(whoosh, rate)[: int(0.5 * SR)], 0, 0.3), 0, 0.8),
            (tone(460 * rate, 170, 0.2, 0.003, 0.17, "soft"), 0, 0.75),
            (full(noise(450, 1400, 0.42, 0.008, 0.25, to=0.6)), 0, 0.6),
        ))


def ponds(sheet, cut):
    """Lily Marsh: bubbles come up, quicker and higher; a splash."""
    pops = [cut.load(POPS + f"pop{i}.ogg", 0, 0.12) for i in (1, 2, 3)]
    gurgle = highpass(cut.load(WATER + "bubble_02.ogg"), 250)
    n = 1.2
    sheet.warning("pond", mix(
        (pulses(lambda k: speed(pops[int(k * 9) % 3], 0.7 + 0.5 * k), n, 0.2, 0.08, 0.75), 0, 0.7),
        (grow(np.resize(gurgle, int(n * SR)), 0.6), 0, 0.5),
        (grow(tone(230, 480, n, 0.05, 1e6, "soft", (9, 0.05)), 0.5), 0, 0.25),
    )[: int(n * SR)])
    splash = lowpass(cut.load(WATER + "splash_07.ogg"), 7000)
    plunge = highpass(cut.load(WATER + "splash_04.ogg"), 160)
    for i, rate in enumerate((1.15, 1.3, 1.02)):
        sheet.once(f"pond-{i + 1}", mix(
            (fade(speed(splash, rate)[: int(0.6 * SR)], 0, 0.3), 0, 0.8),
            (fade(speed(plunge, rate)[: int(0.5 * SR)], 0, 0.3), 0, 0.6),
            (tone(300 * rate, 760 * rate, 0.13, 0.003, 0.12, "soft"), 0, 0.5),
        ))


def rails(sheet, cut):
    """Neon Rooftop: a hum charges up in beats; a zap."""
    crackle = full(lowpass(highpass(cut.load(SHORTS + "crackleelectricityloop.wav", 0, 0.45), 400), 6000))
    n = 1.2
    t = np.arange(int(n * SR)) / SR
    hum = tone(294, 588, n, 0.03, 1e6, "square") * (0.6 + 0.4 * np.sin(2 * np.pi * (6 * t + 5 * t**2)))
    sheet.warning("rails", mix(
        (grow(lowpass(hum, 2400), 0.7), 0, 0.45),
        (pulses(lambda k: tone(1175 + 590 * k, 1175 + 590 * k, 0.04, 0.003, 0.035, "soft"), n, 0.2, 0.08, 0.7), 0, 0.3),
    )[: int(n * SR)])
    for i, rate in enumerate((1.0, 1.15, 0.9)):
        sheet.once(f"rails-{i + 1}", mix(
            (fade(speed(crackle, rate), 0, 0.25), 0, 0.7),
            (tone(1500 * rate, 240, 0.16, 0.002, 0.14, "square"), 0, 0.3),
            (tone(330, 130, 0.18, 0.003, 0.16, "soft"), 0, 0.35),
        ))


def winds(sheet, cut):
    """Sandstorm Canyon: a breath drawn in; the gust, about a second."""
    n = 1.2
    grit = noise(2500, 5500, n, 0.05, 1e6)
    sheet.warning("gust", mix(
        (grow(noise(350, 900, n, 0.05, 1e6, to=2.6), 0.5), 0, 0.8),
        (grow(tone(300, 760, n, 0.08, 1e6, "sine", (5, 0.02)), 0.5), 0, 0.3),
        (grow(grit, 0.2), 0, 0.1),
    )[: int(n * SR)])
    for i, (take, rate) in enumerate(((4, 0.62), (7, 0.55))):
        swish = full(speed(cut.load(SWISHES + f"swish-{take}.wav"), rate))
        sheet.once(f"gust-{i + 1}", mix(
            (fade(full(noise(500, 1900, 1.1, 0.1, 1.6, to=0.5)), 0, 0.6), 0, 0.8),
            (swish, 0, 0.5), (fade(full(noise(2600, 5200, 0.9, 0.12, 1.4)), 0, 0.5), 0.05, 0.12),
            (tone(700, 330, 0.8, 0.12, 0.6, "sine", (4, 0.03)), 0, 0.2),
        ))


def block(sheet, cut):
    """Toy Box: the block rattles in its pit, clacks up, and slides away."""
    taps = [highpass(cut.load(WOOD_METAL + f"wood_hit_0{i}.ogg", 0, 0.16), 250) for i in (5, 7, 8)]
    n = 1.0
    sheet.warning("block", pulses(lambda k: fade(speed(taps[int(k * 11) % 2], 1.5 + 0.35 * k), 0, 0.03), n, 0.13, 0.06, 0.75)[: int(n * SR)])
    sheet.once("block-up", mix(
        (speed(taps[2], 0.95), 0.1, 0.9), (speed(taps[0], 1.2), 0.13, 0.6),
        (tone(260, 620, 0.12, 0.01, 0.12, "reed"), 0, 0.4), (tone(520, 390, 0.22, 0.003, 0.2, "soft", (16, 0.05)), 0.11, 0.4),
    ))
    sheet.once("block-down", mix(
        (tone(480, 230, 0.26, 0.01, 0.26, "reed"), 0, 0.4), (speed(taps[2], 0.8), 0.24, 0.8),
    ))


def make(cut):
    sheet = BossSheet("courts")
    burners(sheet, cut)
    ponds(sheet, cut)
    rails(sheet, cut)
    winds(sheet, cut)
    block(sheet, cut)
    return sheet
