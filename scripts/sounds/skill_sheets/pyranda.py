"""Pyranda, a shy red panda with a mortar: soft "pomf"s, popcorn and embers.
Its motif is a falling whistle."""
import numpy as np

from skill_sheet import Sheet, even, loop, noise, tone
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .recordings import (
    BANGS, BREAKING, FIRE, FLARE, POPS, SPELLS, WOOD_METAL,
)


def whistle(start, end, n):
    """A chestnut coming down: a breathy whistle that falls and swells."""
    y = tone(start, end, n, n * 0.75, n, "sine", (8, 0.008))
    air = noise(end * 0.8, start * 1.1, n, n * 0.7, n)
    return mix((y, 0, 0.8), (air, 0, 0.18))


def crackling(cut, n):
    """`n` seconds of the fire's own crackle, without its room."""
    whole = highpass(cut.load(FIRE), 260)
    return np.tile(whole, int(np.ceil(n * SR / len(whole))))[: int(n * SR)]


def make(cut):
    sheet = Sheet("pyranda")
    flame = cut.load(SPELLS + "spell_fire_06.ogg", 0, 0.95)
    gust = cut.load(SPELLS + "spell_fire_07.ogg", 0.05, 0.52)
    pops = [cut.load(POPS + f"pop{i}.ogg") for i in (3, 5, 6, 7)]
    snaps = [cut.load(WOOD_METAL + f"wood_cracking_0{i}.ogg") for i in (1, 2, 3, 4)]
    booms = [cut.load(BANGS + name) for name in ("bang_07.ogg", "bang_01.ogg", "bang_09.ogg")]
    crumbs = [cut.load(BREAKING + f"bfh1_rock_falling_0{i}.ogg") for i in (2, 6, 7)]

    # A soft "pomf" and a lick of flame.
    for i, rate in enumerate((1.0, 1.1, 0.92)):
        sheet.once(f"lob-{i + 1}", mix(
            (speed(cut.load(BANGS + "shot_01.ogg", 0, 0.2), rate), 0, 0.8),
            (tone(330 * rate, 150 * rate, 0.12, 0.003, 0.1, "soft"), 0, 0.6),
            (fade(speed(gust, 1.9 * rate), 0.01, 0.12), 0.01, 0.55),
        ))

    # "THOOMP" out of the tube, and the chestnut whistles all the way down
    # (it flies 0.6 s).
    thoomp = speed(cut.load(BANGS + "cannon_02.ogg", 0, 0.7), 1.25)
    sheet.once("mortar-launch", mix(
        (fade(thoomp, 0, 0.3), 0, 0.9),
        (tone(300, 85, 0.18, 0.003, 0.15, "soft"), 0, 0.6),
        (whistle(1900, 880, 0.46), 0.12, 0.3),
    ))
    for i, (boom, crumb) in enumerate(zip(booms[:2], crumbs)):
        sheet.once(f"mortar-land-{i + 1}", mix(
            (boom, 0, 0.9),
            (snaps[i + 1], 0.0, 0.5),
            (fade(flame, 0.0, 0.6), 0.03, 0.75),
            (crumb, 0.16, 0.25),
        ))

    # Coals tossed out: a rattle of nuts, and the fire takes.
    sheet.once("coals-scatter", mix(
        (highpass(crumbs[0], 300), 0, 0.6),
        (snaps[1], 0.06, 0.5),
        (snaps[3], 0.15, 0.4),
        (pops[0], 0.02, 0.5), (pops[2], 0.11, 0.45), (pops[3], 0.19, 0.4),
        (fade(flame, 0.05, 0.6)[: int(0.7 * SR)], 0.04, 0.7),
    ))
    embers = crackling(cut, 3.3)
    glow = highpass(np.tile(cut.load(SPELLS + "spell_fire_03.ogg", 0.35, 1.25), 4), 500)
    sheet.bed("coals-glow", loop(
        mix((even(embers, 0.1, 0.45), 0, 1.0), (even(glow[: len(embers)], 0.2, 0.9), 0, 0.22)),
        2.7, 0.5,
    ))
    # Every half second the coals flare: a kernel pops.
    for i, (pop, snap) in enumerate(zip(pops, snaps)):
        sheet.once(f"coals-pop-{i + 1}", mix(
            (speed(pop, 1.1 + 0.12 * i), 0, 0.9),
            (speed(snap, 1.2), 0.004, 0.4),
            (fade(speed(gust, 2.0), 0.01, 0.12), 0.01, 0.35),
        ))
    sheet.once("coals-out", mix(
        (noise(2500, 6500, 0.55, 0.03, 0.45, to=0.6), 0, 0.5),
        (fade(crackling(cut, 0.5), 0, 0.45), 0, 0.5),
    ))

    # "FWOOM": the curtain goes up.
    sheet.once("curtain-rise", mix(
        (fade(cut.load(SPELLS + "spell_fire_04.ogg", 0.05, 1.0), 0, 0.5), 0, 0.8),
        (speed(gust, 0.8), 0, 0.7),
        (tone(95, 210, 0.45, 0.08, 0.4, "reed"), 0, 0.18),
    ))
    roar = np.concatenate([cut.load(SPELLS + "spell_fire_03.ogg", 0.25, 1.35)] * 3)
    low = noise(220, 700, len(roar) / SR, 0, 1e6)
    sheet.bed("curtain-burn", loop(
        mix((even(roar, 0.15, 0.95), 0, 0.8), (low, 0, 0.3), (even(crackling(cut, len(roar) / SR), 0.1, 0.4), 0, 0.5)),
        2.2, 0.6,
    ))
    # Somebody touches it.
    for i, rate in enumerate((1.0, 1.15)):
        sheet.once(f"curtain-scorch-{i + 1}", mix(
            (fade(speed(flame, 1.5 * rate), 0, 0.3), 0, 0.8),
            (speed(cut.load(BREAKING + "bfh1_hit_08.ogg"), rate), 0, 0.5),
        ))
    # A shot burns up in it: "fsst!"
    for i, rate in enumerate((1.7, 2.0)):
        sheet.once(f"curtain-eat-{i + 1}", mix(
            (fade(speed(cut.load(FLARE, 0.42, 0.86), rate), 0.004, 0.15), 0, 0.7),
            (speed(pops[1], 1.3), 0.02, 0.5),
        ))
    sheet.once("curtain-out", mix(
        (fade(speed(gust, 1.1), 0.02, 0.3), 0, 0.8),
        (noise(900, 3200, 0.4, 0.05, 0.32, to=0.4), 0.02, 0.35),
    ))

    # The big one: a fuse, a rack of chestnuts dropping in ("clack-clack")...
    clack = cut.load(WOOD_METAL + "wood_hit_08.ogg")
    sheet.once("storm-load", mix(
        (fade(cut.load(FLARE, 0.2, 0.52), 0.1, 0.05), 0, 0.5),
        (speed(clack, 1.3), 0.0, 0.8),
        (speed(clack, 1.5), 0.12, 0.8),
    ))
    # ...and five go up together, five whistles on their way down.
    volley = [(fade(speed(thoomp, 1.0 + 0.06 * i), 0, 0.2), 0.055 * i, 0.7) for i in range(5)]
    falls = [(whistle(2050 - 90 * i, 900 - 40 * i, 0.44), 0.16 + 0.05 * i, 0.16) for i in range(5)]
    sheet.once("storm-volley", mix(*volley, *falls))
    # Five blasts walking away from you, each deeper.
    for i in range(5):
        sheet.once(f"storm-blast-{i + 1}", mix(
            (speed(booms[i % 3], 1.12 - 0.07 * i), 0, 0.95),
            (snaps[i % 4], 0, 0.4),
            (fade(speed(flame, 1.2 - 0.05 * i), 0, 0.45), 0.02, 0.6),
            (crumbs[i % 3], 0.14, 0.22),
        ))
    sheet.once("storm-embers", mix(
        (fade(crackling(cut, 1.2), 0.02, 1.0), 0, 0.8),
        (fade(cut.load(SPELLS + "spell_fire_03.ogg", 0.6, 1.8), 0.05, 0.9), 0, 0.5),
        (lowpass(crumbs[0], 5000), 0.05, 0.4),
    ))
    return sheet
