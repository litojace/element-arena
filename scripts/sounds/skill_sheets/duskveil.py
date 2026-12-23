"""Duskveil, a sweet ghost with an old lantern: breaths, a creak, a wail. Its
motif is a ghost's "oo-OO", A5 and C6."""
import numpy as np

from skill_sheet import Sheet, bell, even, loop, noise, tone
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .recordings import CREATURES, FIRE, FLAME, GHOST, POPS, SFX, SPELLS, SWISHES, WATER, WOOD_METAL

LOW, HIGH = 880.0, 1046.5


def oo(hz, n=0.25, sway=0.02):
    """"Oo": it slides in from under the note and hangs in the air."""
    return mix(
        (tone(hz * 0.86, hz, n * 0.35, 0.03, 1e6, "soft"), 0, 0.8),
        (tone(hz, hz * 0.97, n * 0.72, 0.02, n * 0.62, "soft", (6, sway)), n * 0.33, 1),
        (noise(hz, hz * 2.4, n, 0.05, n * 0.7), 0, 0.12),
    )


def make(cut):
    sheet = Sheet("duskveil")
    breath = cut.load(GHOST, 0.3, 3.0)
    flame = cut.load(FLAME)

    # A small puff with an airy tail.
    for i, rate in enumerate((1.0, 1.1, 0.92)):
        sheet.once(f"wisp-{i + 1}", mix(
            (fade(speed(breath[int(0.5 * SR): int(0.85 * SR)], 1.5 * rate), 0.004, 0.14), 0, 0.6),
            (tone(700 * rate, 980 * rate, 0.13, 0.006, 0.11, "soft"), 0, 0.6),
        ))

    # A whisper slithers out; a soft snap closes on them.
    n = 0.3
    t = np.arange(int(n * SR)) / SR
    slither = noise(700, 2200, n, 0.03, 1e6, to=1.5) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 11 * t)))
    sheet.once("crawl-whisper", mix(
        (slither, 0, 0.6),
        (tone(540, 260, n, 0.01, 1e6, "soft", (11, 0.08)), 0, 0.6),
        (fade(cut.load(SWISHES + "swish-10.wav"), 0, 0.1), 0, 0.3),
        (tone(480, 900, 0.06, 0.002, 0.05, "reed"), 0.29, 0.7),
    ))

    # Three little flames, each a step higher.
    sheet.once("ghostfire", mix(*(
        layer
        for i, hz in enumerate((LOW * 0.75, LOW, HIGH * 1.12))
        for layer in (
            (oo(hz, 0.17), 0.075 * i, 0.6),
            (fade(speed(flame, 1.2 + 0.12 * i)[: int(0.2 * SR)], 0.004, 0.12), 0.075 * i, 0.4),
        )
    )))

    # A little ghost lands: "poof", and a small cloud is all that is left.
    puff = lowpass(cut.load(CREATURES + "breath.ogg", 0.04), 4500)
    for i, rate in enumerate((1.0, 1.14)):
        sheet.once(f"ghost-poof-{i + 1}", mix(
            (fade(speed(puff, 1.3 * rate)[: int(0.24 * SR)], 0.004, 0.16), 0, 0.8),
            (tone(560 * rate, 250 * rate, 0.13, 0.004, 0.11, "soft"), 0, 0.25),
        ))

    # The lantern creaks onto its hook, and the ghost sings.
    sheet.once("lantern-hang", mix(
        (cut.load(WOOD_METAL + "wood_squeak_01.ogg", 0.07), 0, 0.5),
        (fade(cut.load(SPELLS + "chain_02.ogg"), 0, 0.2), 0.02, 0.2),
        (oo(LOW, 0.2), 0.03, 0.6),
        (oo(HIGH, 0.32), 0.2, 0.7),
    ))
    # A faint flame in old glass.
    fire = cut.load(FIRE)
    n = 3.2
    t = np.arange(int(n * SR)) / SR
    faint = mix(
        (even(lowpass(fire[: len(t)], 2600), 0.08, 0.6), 0, 0.6),
        (tone(440, 440, n, 0, 1e6, "soft", (3.75, 0.02)), 0, 0.3),
        (tone(660, 660, n, 0, 1e6, "sine", (2.5, 0.02)), 0, 0.12),
    )[: len(t)] * (0.8 + 0.2 * np.sin(2 * np.pi * 1.25 * t))
    sheet.bed("lantern-flame", loop(faint, 2.4, 0.6))
    # A paper bat leaves the lantern: a clink, a small "oo", and three beats
    # of its wings.
    paper = lowpass(cut.load(SFX + "paper_03.ogg", 0.09, 0.2), 5500)
    beat = fade(paper / np.abs(paper).max(), 0.008, 0.06)
    for i, rate in enumerate((1.0, 1.12, 0.89)):
        sheet.once(f"lantern-wisp-{i + 1}", mix(
            (fade(cut.load(SFX + "glass_02.ogg"), 0, 0.2), 0, 0.35),
            (oo(LOW * rate, 0.2), 0, 0.8),
            *((speed(beat, rate * (1.1 - 0.08 * k)), 0.1 + 0.1 * k, 1.1 - 0.2 * k) for k in range(3)),
        ))
    # Blown out.
    sheet.once("lantern-out", mix(
        (cut.load(CREATURES + "breath.ogg", 0.03), 0, 0.6),
        (tone(LOW, 440, 0.3, 0.02, 0.26, "soft", (6, 0.03)), 0.03, 0.4),
    ))

    # The cold comes first.
    sheet.once("wraith-cold", mix(
        (fade(breath[int(0.1 * SR): int(0.39 * SR)], 0.2, 0.02), 0, 0.7),
        (tone(330, 660, 0.29, 0.2, 1e6, "soft", (8, 0.03)), 0, 0.4),
    ))
    # "oo-OO!"
    sheet.once("wraith-wail", mix(
        (oo(LOW, 0.24, 0.03), 0, 0.9),
        (oo(HIGH, 0.75, 0.04), 0.17, 1),
        (oo(LOW / 2, 0.24), 0, 0.5),
        (oo(HIGH / 2, 0.7), 0.17, 0.5),
        (fade(speed(breath, 1.1)[: int(1.0 * SR)], 0.01, 0.5), 0, 0.4),
        (tone(360, 150, 0.18, 0.003, 0.15, "reed"), 0, 0.5),
    ))
    # An airy moan, wandering, for as long as it hunts.
    n = 3.4
    t = np.arange(int(n * SR)) / SR
    wander = 1 + 0.06 * np.sin(2 * np.pi * t / 1.3)
    voice = np.sin(2 * np.pi * np.cumsum(523.3 * wander) / SR) + 0.3 * np.sin(2 * np.pi * np.cumsum(1046.6 * wander) / SR)
    moan = mix(
        (voice * (0.65 + 0.35 * np.sin(2 * np.pi * t / 1.3 + 1)), 0, 0.4),
        (even(highpass(np.tile(breath, 2)[: len(t)], 300), 0.15, 0.85), 0, 0.5),
    )[: len(t)]
    sheet.bed("wraith-moan", loop(moan, 2.6, 0.7))
    # A swipe through somebody.
    for i, (take, rate) in enumerate((("11", 1.0), ("12", 1.1), ("4", 0.95))):
        sheet.once(f"wraith-swipe-{i + 1}", mix(
            (speed(cut.load(SWISHES + f"swish-{take}.wav"), 0.95 * rate), 0, 0.5),
            (tone(1100 * rate, 620 * rate, 0.13, 0.004, 0.11, "soft", (15, 0.05)), 0, 0.7),
        ))
    # Taken: all the way down, and one small bell.
    sheet.once("wraith-reap", mix(
        (oo(HIGH, 0.2), 0, 0.6),
        (tone(HIGH, 262, 0.55, 0.01, 0.5, "reed", (6, 0.03)), 0.12, 0.7),
        (lowpass(cut.load(SFX + "gong_02.ogg"), 3500), 0.1, 0.5),
        (bell(HIGH, 0.5), 0.3, 0.3),
    ))
    # It fades with a sigh.
    sheet.once("wraith-sigh", mix(
        (fade(speed(breath[int(1.6 * SR):], 1.6), 0.02, 0.35), 0, 0.5),
        (oo(LOW, 0.2), 0, 0.4),
        (tone(LOW, 587, 0.32, 0.03, 0.27, "soft", (6, 0.02)), 0.12, 0.4),
    ))
    # The shadow's mitten pops up out of its pool and hugs their feet.
    for i, (pop, rate) in enumerate((("pop5", 0.8), ("pop7", 0.74))):
        sheet.once(f"crawl-grab-{i + 1}", mix(
            (fade(lowpass(speed(cut.load(WATER + "slime_16.ogg"), 0.8 * rate), 2200)[: int(0.22 * SR)], 0.004, 0.12), 0, 0.5),
            (lowpass(speed(cut.load(POPS + f"{pop}.ogg"), rate), 2600), 0.06, 0.8),
            (tone(300 * rate, 620 * rate, 0.09, 0.004, 0.07, "soft"), 0.06, 0.5),
        ))
    return sheet
