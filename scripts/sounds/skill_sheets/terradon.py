"""Terradon, a sleepy tortoise with a mountain for a shell: rock, shell knocks,
a snore. Its motif is a low drum, "bom-bom"."""
import numpy as np

from skill_sheet import Sheet, even, loop, noise, tone
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .recordings import BREAKING, CREATURES, EARTH, SFX_2, SPELLS, SWISHES, WOOD_METAL


def bom(rate=1.0, n=0.26):
    """A drum as big as a hill; its top is what a phone plays."""
    return mix(
        (tone(300 * rate, 120 * rate, n, 0.003, n * 0.85, "reed"), 0, 1),
        (tone(150 * rate, 60 * rate, n, 0.003, n * 0.9), 0, 0.5),
        (noise(300, 900, 0.05, 0.002, 0.04), 0, 0.3),
    )


def tok(rate=1.0):
    """A knuckle on the shell."""
    return mix(
        (tone(820 * rate, 610 * rate, 0.08, 0.002, 0.07, "soft"), 0, 0.9),
        (tone(1540 * rate, 1300 * rate, 0.04, 0.001, 0.03, "soft"), 0, 0.3),
    )


def make(cut):
    sheet = Sheet("terradon")
    pebbles = [cut.load(BREAKING + f"bfh1_rock_falling_0{n}.ogg") for n in (1, 3, 5, 6, 9)]
    thud = lowpass(cut.load(BREAKING + "bfh1_hit_08.ogg"), 3000)

    # A dull thud and a pinch of gravel; where the swing ends, 0.12 s on, the
    # boulder breaks and its pieces drop.
    broken = [
        lowpass(cut.load(BREAKING + f"bfh1_{name}.ogg", 0, 0.24), 5500) * level
        for name, level in (("rock_falling_05", 1.3), ("rock_falling_08", 1), ("rock_falling_04", 0.93))
    ]
    for i, rate in enumerate((1.0, 1.1, 0.92)):
        sheet.once(f"swipe-{i + 1}", mix(
            (speed(thud, rate), 0, 0.6),
            (tone(340 * rate, 170 * rate, 0.12, 0.003, 0.1, "reed"), 0, 0.6),
            (fade(pebbles[i][: int(0.2 * SR)], 0, 0.1), 0.01, 0.35),
            (fade(broken[i], 0, 0.14), 0.12, 1),
        ))

    # "Tok": into the shell, and off.
    sheet.once("shell-shoot", mix(
        (tok(), 0, 0.9),
        (lowpass(cut.load(WOOD_METAL + "wood_hit_01.ogg"), 4000), 0, 0.4),
        (speed(cut.load(SWISHES + "swish-9.wav", 0.02), 0.7), 0.01, 0.6),
        (bom(1.2, 0.18), 0, 0.4),
    ))
    # The shell spins over stone: a rim knocking round and round.
    n = 1.6
    t = np.arange(int(n * SR)) / SR
    spin = (0.5 + 0.5 * np.sin(2 * np.pi * 15 * t)) ** 1.5
    earth = cut.load(EARTH, 0.05, 1.8)
    slide = mix(
        (even(highpass(earth[: len(t)], 200), 0.1, 0.9) * (0.35 + 0.65 * spin), 0, 0.7),
        (tone(410, 410, n, 0, 1e6, "reed", (15, 0.06)) * spin, 0, 0.45),
    )[: len(t)]
    sheet.bed("shell-spin", loop(slide, 1.2, 0.3))
    # Off a wall.
    for i, rate in enumerate((1.0, 1.15)):
        sheet.once(f"shell-bounce-{i + 1}", mix(
            (tok(1.1 * rate), 0, 1),
            (lowpass(cut.load(BREAKING + "bfh1_rock_hit_01.ogg"), 5000), 0, 0.5),
        ))
    # Into somebody.
    sheet.once("shell-knock", mix(
        (tok(0.85), 0, 0.7),
        (cut.load(BREAKING + "bfh1_hit_02.ogg"), 0, 0.5),
        (bom(1.3, 0.2), 0, 0.7),
    ))

    # A snug "clunk".
    sheet.once("tuck-clunk", mix(
        (cut.load(WOOD_METAL + "wood_close_01.ogg"), 0, 0.5),
        (tok(0.8), 0, 0.7),
        (tok(0.62), 0.09, 0.8),
        (bom(1.1, 0.2), 0.09, 0.5),
    ))
    # Fast asleep: one snore in, one breath out.
    snore = speed(cut.load(CREATURES + "snore.ogg", 0.04), 0.62)
    n = 1.75
    asleep = np.zeros(int(n * SR))
    out = noise(380, 1100, 0.5, 0.18, 0.3, to=0.7)
    for at in (0.12, 1.42):
        end = min(len(asleep), int(at * SR) + len(snore))
        asleep[int(at * SR): end] += snore[: end - int(at * SR)] * 0.9
    asleep = mix((asleep, 0, 1), (out, 0.8, 0.28), (tone(262, 262, n, 0, 1e6, "soft"), 0, 0.05))[: int(n * SR)]
    sheet.bed("tuck-snore", loop(asleep, 1.3, 0.3))
    # "Tok!" and a puff of dust: out it bursts; 0.19 s on, its plates come
    # down all round and slide.
    plates = [cut.load(BREAKING + f"bfh1_{name}.ogg") for name in ("rock_hit_01", "rock_falling_06", "rock_falling_07")]
    sheet.once("tuck-burst", mix(
        (tok(1.2), 0, 0.7),
        (bom(1.35, 0.24), 0, 0.8),
        (noise(500, 2400, 0.35, 0.01, 0.3, to=0.5), 0.01, 0.45),
        (fade(pebbles[3], 0, 0.2), 0.05, 0.35),
        (tok(1.05), 0.18, 0.25),
        (plates[0], 0.18, 0.5),
        (speed(plates[1], 1.15), 0.2, 0.45),
        (tok(0.9), 0.225, 0.2),
        (plates[2], 0.21, 0.4),
        (fade(highpass(cut.load(EARTH, 0.3, 0.55), 500), 0.02, 0.18), 0.2, 0.3),
    ))

    # The ground cracks.
    sheet.once("quake-crack", mix(
        (cut.load(BREAKING + "bfh1_rock_breaking_02.ogg"), 0, 0.6),
        (bom(1.0), 0, 0.7),
        (tone(700, 260, 0.09, 0.002, 0.08, "reed"), 0, 0.4),
    ))
    # It grumbles, never still.
    n = 3.1
    t = np.arange(int(n * SR)) / SR
    shake = 0.6 + 0.4 * np.sin(2 * np.pi * 7 * t) * np.sin(2 * np.pi * 0.8 * t + 1)
    low = mix(
        (even(highpass(np.tile(earth, 2)[: len(t)], 320), 0.15, 0.85), 0, 0.6),
        (tone(196, 196, n, 0, 1e6, "reed", (7, 0.05)), 0, 0.3),
        (noise(260, 620, n, 0, 1e6), 0, 0.3),
    )[: len(t)] * shake
    sheet.bed("quake-grumble", loop(low, 2.4, 0.6))
    # Each shock: a thud, and stones hopping.
    for i, (rate, stone) in enumerate(((1.0, 1), (1.12, 3), (0.92, 4))):
        sheet.once(f"quake-shock-{i + 1}", mix(
            (bom(1.15 * rate, 0.2), 0, 0.9),
            (fade(cut.load(SPELLS + f"stones_0{stone}.ogg", 0, 0.3), 0, 0.15), 0.05, 0.4),
        ))
    # Pebbles settle.
    sheet.once("quake-settle", mix(
        (lowpass(cut.load(SFX_2 + "sfx100v2_stones_03.ogg"), 5000), 0, 0.5),
        (pebbles[4], 0.04, 0.4),
    ))

    # "BOM-BOM": a mountain gets up, with a yawn.
    sheet.once("wake-rise", mix(
        (bom(1.0, 0.4), 0, 1),
        (bom(0.84, 0.55), 0.17, 1),
        (cut.load(BREAKING + "bfh1_rock_breaking_01.ogg"), 0, 0.5),
        (lowpass(cut.load(BREAKING + "bfh1_falling_04.ogg"), 3800), 0.15, 0.5),
        (speed(cut.load(CREATURES + "troll_02.ogg", 0.14), 0.75), 0.24, 0.45),
    ))
    # A slow breath of stone: in, and out.
    n = 3.4
    t = np.arange(int(n * SR)) / SR
    slow = 0.35 + 0.65 * (0.5 - 0.5 * np.cos(2 * np.pi * t / 1.3)) ** 1.2
    grind = mix(
        (even(highpass(speed(np.tile(earth, 2), 0.8)[: len(t)], 200), 0.2, 0.9), 0, 0.6),
        (tone(196, 196, n, 0, 1e6, "reed", (0.77, 0.03)), 0, 0.4),
        (noise(320, 1000, n, 0, 1e6), 0, 0.3),
    )[: len(t)] * slow
    sheet.bed("wake-breath", loop(grind, 2.6, 0.7))
    # Whoever it walks into.
    for i, rate in enumerate((1.0, 1.1)):
        sheet.once(f"wake-trample-{i + 1}", mix(
            (bom(1.1 * rate, 0.3), 0, 1),
            (cut.load(BREAKING + "bfh1_hit_01.ogg"), 0, 0.5),
            (pebbles[i], 0.05, 0.3),
        ))
    # It sits down again, with a long sigh and gravel.
    sheet.once("wake-sit", mix(
        (speed(cut.load(CREATURES + "breath.ogg", 0.03), 0.75), 0, 0.5),
        (tone(330, 196, 0.5, 0.06, 0.42, "soft"), 0, 0.4),
        (bom(1.0, 0.22), 0.3, 0.6),
        (pebbles[2], 0.32, 0.35),
    ))
    return sheet
