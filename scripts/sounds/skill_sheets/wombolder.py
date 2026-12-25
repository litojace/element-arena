"""Wombolder, a wombat with a boulder of a rump: stubborn, always digging,
a bit grumpy. Its motif is two hollow knocks, "dun-dun"."""
import numpy as np

from skill_sheet import Sheet, clean, even, loop, noise, tone
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .recordings import BREAKING, CREATURES, EARTH, RUSTLES, SFX_2, SPELLS, SWISHES, WOOD_METAL


def knock(rate=1.0):
    """A hollow "dun"."""
    return mix(
        (tone(440 * rate, 320 * rate, 0.13, 0.002, 0.11, "reed"), 0, 0.8),
        (tone(200 * rate, 90 * rate, 0.13, 0.002, 0.12), 0, 0.6),
    )


def dun_dun(apart=0.15):
    return mix((knock(), 0, 1), (knock(0.94), apart, 1))


def tumbling(pieces, n, every, rng, rate=(0.7, 1.1)):
    """Stones over each other for `n` seconds, one about every `every`."""
    at, out = 0.0, []
    while at < n - 0.05:
        stone = speed(pieces[rng.integers(len(pieces))], rng.uniform(*rate))
        out.append((stone, at, rng.uniform(0.5, 1)))
        at += every * rng.uniform(0.6, 1.4)
    return mix(*out)[: int(n * SR)]


def make(cut):
    sheet = Sheet("wombolder")
    rng = np.random.default_rng(3)
    thump = lowpass(cut.load(BREAKING + "bfh1_hit_06.ogg"), 2600)
    pebbles = [cut.load(BREAKING + f"bfh1_rock_{n}.ogg")
               for n in ("falling_02", "falling_04", "falling_07", "falling_08", "hit_01")]
    dirt = [fade(cut.load(SPELLS + f"stones_0{n}.ogg", 0, 0.25), 0.005, 0.12) for n in (1, 3, 4)]
    # The same, dull and evenly loud: loose earth, falling back.
    crumbs = [level * lowpass(y, 5000) for y, level in zip(dirt, (1.0, 1.0, 0.6))]
    leaves = clean(cut.load(RUSTLES + "rustle07.flac"))

    # A fluffy "bwump", and the earth it shoves out crumbles at 0.12 s (the
    # second recording opens on 0.07 s of near silence).
    for i, (rate, slumps) in enumerate(((1.0, 0.12), (1.12, 0.05), (0.9, 0.12))):
        sheet.once(f"rump-{i + 1}", mix(
            (speed(thump, rate), 0, 0.7),
            (tone(330 * rate, 150 * rate, 0.14, 0.004, 0.12, "reed"), 0, 0.6),
            (noise(500, 1500, 0.1, 0.005, 0.08), 0, 0.2),
            (crumbs[i], slumps, 0.9),
        ))

    # Claws in: off it goes.
    sheet.once("rush-start", mix(
        (cut.load(SPELLS + "stones_04.ogg"), 0, 0.7),
        (knock(1.1), 0, 0.45),
        (speed(cut.load(SWISHES + "swish-7.wav"), 0.8), 0.02, 0.4),
    ))
    # Digging, claw over claw, for as long as it charges.
    scoops = [
        layer
        for i in range(20)
        for layer in (
            (noise(700, 2100, 0.07, 0.012, 0.05, to=0.6), i * 0.08, 0.75 if i % 2 else 0.55),
            (tone(390, 230, 0.05, 0.003, 0.04, "reed"), i * 0.08 + 0.01, 0.4 if i % 2 else 0.28),
        )
    ]
    digging = mix(
        (even(tumbling(dirt, 1.6, 0.08, rng, (0.9, 1.3)), 0.06, 0.5), 0, 0.5), *scoops
    )[: int(1.6 * SR)]
    # Both ends of the crossfade on the same claw.
    sheet.bed("rush-dig", loop(highpass(digging, 250), 1.28, 0.3))
    # A solid bump on whoever it meets; the earth it pushed falls back in
    # clods.
    for i, rate in enumerate((1.0, 1.1)):
        sheet.once(f"rush-bump-{i + 1}", mix(
            (speed(lowpass(cut.load(BREAKING + "bfh1_hit_01.ogg"), 5000), 0.95 * rate), 0, 0.8),
            (knock(rate), 0, 0.7),
            (crumbs[i], 0.12, 1.0),
            (lowpass(pebbles[i], 5000), 0.26, 1.2),
        ))

    # The bush leaves its paw.
    sheet.once("bush-throw", mix(
        (cut.load(RUSTLES + "rustle10.flac"), 0, 0.6),
        (speed(cut.load(SWISHES + "swish-9.wav"), 0.8), 0, 0.5),
        (tone(420, 720, 0.16, 0.01, 0.14, "soft"), 0, 0.35),
    ))
    # Leaves whir round and round.
    n = int(2.2 * SR)
    turns = np.arange(n) / SR
    spin = 0.25 + 0.75 * (0.5 - 0.5 * np.cos(2 * np.pi * 12.5 * turns)) ** 1.5
    whir = mix(
        (even(leaves[:n], 0.1, 0.9)[:n] * spin[: len(leaves[:n])], 0, 0.8),
        (tone(560, 560, 2.2, 0, 1e6, "soft", (12.5, 0.05)) * spin, 0, 0.16),
        (noise(700, 1900, 2.2, 0, 1e6) * spin, 0, 0.3),
    )
    sheet.bed("bush-whir", loop(whir, 1.6, 0.4))
    # It turns round: mind your back.
    sheet.once("bush-turn", mix(
        (speed(cut.load(SWISHES + "swish-9.wav", 0.02), 0.75), 0, 0.6),
        (tone(720, 480, 0.18, 0.01, 0.15, "soft"), 0, 0.4),
        (fade(cut.load(RUSTLES + "rustle09.flac", 0.03, 0.3), 0, 0.15), 0, 0.4),
    ))
    # Caught.
    sheet.once("bush-catch", mix(
        (fade(cut.load(RUSTLES + "rustle17.flac", 0.09, 0.45), 0, 0.2), 0, 0.6),
        (knock(1.15), 0, 0.5),
    ))

    # "Dun-dun!" and a "hmph".
    sheet.once("grudge-stomp", mix(
        (dun_dun(), 0, 0.8),
        (thump, 0, 0.6),
        (speed(thump, 0.9), 0.15, 0.7),
        (cut.load(CREATURES + "troll_03.ogg", 0.03), 0.27, 0.4),
    ))
    # It stands there and grumbles.
    grumble = mix(
        (tone(155, 155, 2.6, 0, 1e6, "reed", (5.5, 0.07)), 0, 0.5),
        (tone(233, 233, 2.6, 0, 1e6, "reed", (4.2, 0.06)), 0, 0.3),
        (noise(300, 900, 2.6, 0, 1e6), 0, 0.12),
    )
    sway = 0.65 + 0.35 * np.sin(2 * np.pi * 2.5 * np.arange(len(grumble)) / SR)
    sheet.bed("grudge-grumble", loop(grumble * sway, 2.0, 0.5))
    # A snort: enough.
    sheet.once("grudge-snort", mix(
        (cut.load(CREATURES + "nose.ogg", 0.02), 0, 0.8),
        (knock(0.9), 0.02, 0.25),
    ))

    # The ground grumbles.
    earth = cut.load(EARTH, 0.05, 1.9)
    sheet.once("slide-rumble", mix(
        (fade(earth[: int(0.27 * SR)], 0.12, 0.03), 0, 0.8),
        (fade(tumbling(pebbles, 0.27, 0.05, rng), 0.1, 0.05), 0, 0.4),
    ))
    # "Dun-dun": the hillside lets go.
    sheet.once("slide-go", mix(
        (dun_dun(0.13), 0, 0.8),
        (cut.load(BREAKING + "bfh1_rock_breaking_01.ogg"), 0, 0.6),
        (lowpass(cut.load(BREAKING + "bfh1_hit_01.ogg"), 4000), 0, 0.6),
    ))
    # Boulders rolling for the whole rush: each one is heard to knock.
    boulders = tumbling([knock(k) for k in (0.8, 1.0, 1.3)], 2.6, 0.085, rng, (0.8, 1.25))
    rolling = mix(
        (even(tumbling(pebbles, 2.6, 0.09, rng, (0.55, 0.85)), 0.12, 0.5), 0, 0.7),
        (even(boulders, 0.12, 0.5), 0, 0.6),
        (even(np.tile(earth, 2)[: int(2.6 * SR)], 0.15, 0.8), 0, 0.25),
    )[: int(2.6 * SR)]
    sheet.bed("slide-roll", loop(rolling, 1.8, 0.6))
    # It erupts on whoever it hits.
    sheet.once("slide-crash", mix(
        (cut.load(BREAKING + "bfh1_rock_breaking_03.ogg"), 0, 0.6),
        (lowpass(cut.load(BREAKING + "bfh1_falling_04.ogg", 0.03), 4200), 0, 0.7),
        (tone(420, 90, 0.4, 0.003, 0.35, "reed"), 0, 0.7),
        (cut.load(WOOD_METAL + "wood_hit_07.ogg"), 0, 0.4),
    ))
    # The last stones settle.
    sheet.once("slide-settle", mix(
        (cut.load(SFX_2 + "sfx100v2_stones_03.ogg"), 0, 0.5),
        (speed(cut.load(SPELLS + "stones_03.ogg", 0.03), 0.95), 0.03, 0.5),
    ))
    return sheet
