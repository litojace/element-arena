"""Pangrove, a pangolin in leafy armour: rustles, wooden scales, digging. Its
motif is two knocks on a wood block, G5 and C6."""
import numpy as np

from skill_sheet import Sheet, clean, even, loop, noise, tone
from sound_cut import SR, fade, lowpass, mix, speed

from .recordings import BREAKING, RUSTLES, SPELLS, SWISHES, WATER, WIND, WOOD_METAL

LOW, HIGH = 784.0, 1046.5
# Leaf Storm's three blades pass a point this often (5.2 rad/s each).
PASSES = 3 * 5.2 / (2 * np.pi)


def block(hz, n=0.09):
    """A wood block."""
    return mix(
        (tone(hz * 1.04, hz, n, 0.0015, n * 0.75, "soft"), 0, 1),
        (tone(hz * 2.7, hz * 2.6, n * 0.35, 0.001, n * 0.25), 0, 0.3),
    )


def make(cut):
    sheet = Sheet("pangrove")
    rng = np.random.default_rng(5)

    def leaves(take, start=0.0, end=None):
        return clean(cut.load(RUSTLES + f"rustle{take}.flac", start, end))

    # A leafy swipe, a knock of scales.
    for i, (take, hz) in enumerate((("09", LOW * 0.75), ("10", LOW * 0.84), ("17", LOW * 0.67))):
        sheet.once(f"scale-{i + 1}", mix(
            (fade(leaves(take, 0.04, 0.26), 0.01, 0.12), 0, 0.6),
            (block(hz), 0.015, 0.7),
            (speed(cut.load(SWISHES + "swish-11.wav"), 1.1), 0, 0.25),
        ))

    # "Thwip!", and a zip as long as the pull.
    sheet.once("tongue-thwip", mix(
        (fade(cut.load(WATER + "slime_07.ogg", 0.03, 0.2), 0, 0.1), 0, 0.5),
        (tone(480, 1500, 0.07, 0.003, 1e6, "soft"), 0, 0.7),
        (tone(1500, 620, 0.2, 0.004, 0.17, "soft", (30, 0.04)), 0.07, 0.6),
        (noise(900, 3200, 0.2, 0.05, 0.14, to=0.6), 0.05, 0.25),
    ))

    # The motif, then every scale at once.
    chips = [cut.load(WOOD_METAL + f"wood_hit_0{n}.ogg") for n in (1, 3, 8)]
    sheet.once("shrapnel", mix(
        (block(LOW), 0, 0.8),
        (block(HIGH), 0.06, 0.9),
        (speed(cut.load(SWISHES + "swish-9.wav", 0.02), 1.1), 0.06, 0.5),
        *(
            (fade(speed(chips[i % 3], rng.uniform(1.1, 1.7))[: int(0.12 * SR)], 0, 0.08), 0.1 + 0.018 * i, rng.uniform(0.2, 0.35))
            for i in range(12)
        ),
    ))

    # A plate rustles down and sticks in the floor at 0.09 s: a dry knock.
    for i, (chip, take, start, rate) in enumerate(((0, "09", 0.05, 1.5), (1, "10", 0.09, 1.7), (2, "17", 0.1, 1.35))):
        sheet.once(f"plate-stick-{i + 1}", mix(
            (fade(speed(chips[chip], rate), 0, 0.12), 0.08, 0.6),
            (fade(speed(chips[(chip + 1) % 3], 1.15 * rate), 0, 0.1), 0.125, 0.35),
            (fade(leaves(take, start, start + 0.2), 0.005, 0.1), 0, 0.6),
        ))

    # Nose first into the dirt.
    sheet.once("tunnel-dive", mix(
        (cut.load(SPELLS + "stones_01.ogg"), 0, 0.5),
        (noise(500, 1900, 0.25, 0.01, 0.2, to=0.45), 0, 0.5),
        (tone(700, 230, 0.2, 0.004, 0.18, "soft"), 0, 0.55),
        (fade(leaves("07", 0, 0.3), 0, 0.15), 0, 0.3),
    ))
    # Under the floor: a muffled shuffle, left and right.
    n = 1.25
    t = np.arange(int(n * SR)) / SR
    shuffle = np.abs(np.sin(2 * np.pi * 3.5 * t + 0.9)) ** 1.5
    under = mix(
        (lowpass(noise(300, 900, n, 0, 1e6), 900) * shuffle, 0, 0.7),
        (tone(233, 233, n, 0, 1e6, "reed", (7, 0.12)) * shuffle, 0, 0.45),
        (tone(392, 392, n, 0, 1e6, "soft", (3.5, 0.08)) * (1 - 0.6 * shuffle), 0, 0.14),
    )
    sheet.bed("tunnel-shuffle", loop(under, 6 / 7, 0.3))
    # Up it comes, in soil and leaves.
    sheet.once("tunnel-burst", mix(
        (lowpass(cut.load(BREAKING + "bfh1_hit_06.ogg"), 4000), 0, 0.6),
        (tone(230, 620, 0.12, 0.003, 0.11, "reed"), 0, 0.6),
        (cut.load(SPELLS + "stones_04.ogg"), 0.02, 0.4),
        (fade(leaves("10"), 0, 0.2), 0.03, 0.4),
        (block(HIGH), 0.06, 0.4),
    ))

    # The motif, and every leaf takes off.
    sheet.once("storm-go", mix(
        (block(LOW, 0.12), 0, 0.9),
        (block(HIGH, 0.14), 0.1, 1),
        (speed(cut.load(SWISHES + "swish-9.wav", 0.02), 0.65), 0.02, 0.8),
        (fade(leaves("07", 0, 0.8), 0.02, 0.4), 0.02, 0.6),
        (tone(280, 700, 0.35, 0.05, 0.3, "reed"), 0.02, 0.45),
    ))
    # The whirl, turning with the blades.
    n = 8 / PASSES
    t = np.arange(int(n * SR)) / SR
    turn = 0.3 + 0.7 * (0.5 + 0.5 * np.sin(2 * np.pi * PASSES * t + 0.3)) ** 1.4
    rustling = np.concatenate([even(leaves(k), 0.08, 0.7) for k in ("07", "10", "09", "17", "07", "10", "09")])
    rustling = np.tile(rustling, 4)[: len(t)]
    gale = np.tile(even(cut.load(WIND), 0.3, 0.6), 4)[: len(t)]
    whirl = mix(
        (rustling / np.max(np.abs(rustling)), 0, 0.5),
        (gale / np.max(np.abs(gale)), 0, 0.5),
        (noise(500, 1700, n, 0, 1e6), 0, 0.35),
        (tone(392, 392, n, 0, 1e6, "soft", (PASSES, 0.06)), 0, 0.22),
    )[: len(t)] * turn
    sheet.bed("storm-whirl", loop(whirl, 5 / PASSES, 1 / PASSES))
    # A blade of leaves through somebody.
    for i, (take, rate) in enumerate((("4", 1.0), ("11", 1.1), ("12", 0.92))):
        sheet.once(f"storm-slice-{i + 1}", mix(
            (speed(cut.load(SWISHES + f"swish-{take}.wav"), 1.05 * rate), 0, 0.6),
            (fade(leaves("09", 0.04, 0.2), 0, 0.1), 0, 0.4),
            (block(LOW * rate, 0.06), 0.01, 0.35),
        ))
    # One last gust throws them all out.
    sheet.once("storm-gust", mix(
        (speed(cut.load(SWISHES + "swish-7.wav", 0.02), 0.6), 0, 0.7),
        (noise(500, 2600, 0.6, 0.02, 0.5, to=0.6), 0, 0.5),
        (fade(leaves("10"), 0, 0.3), 0, 0.5),
        (fade(leaves("17"), 0, 0.3), 0.12, 0.4),
        (block(HIGH, 0.12), 0, 0.6),
        (block(LOW, 0.14), 0.09, 0.5),
        (tone(500, 180, 0.2, 0.003, 0.18, "reed"), 0, 0.5),
    ))
    return sheet
