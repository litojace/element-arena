"""Mossloth, the time gardener: sprouts, creaks and a clock that drags.
Its motif is a slow third down, G5 then E5."""
import numpy as np

from skill_sheet import Sheet, bell, clean, even, loop, noise, tone
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .recordings import (
    BREAKING, CLOCK, CREAK, CREATURES, POPS, RUSTLES, SFX, SWISHES, WATER,
    WOOD_METAL,
)

HIGH, LOW = 784.0, 659.3


def sprout(end, n=0.16):
    """A shoot popping up: a quick "bwip" that slides to its note."""
    return tone(end * 0.45, end, n, 0.02, n, "soft")


def rustle(cut, take):
    """Dry leaves: no rumble, no hiss, and nothing that rasps."""
    return lowpass(highpass(clean(cut.load(RUSTLES + f"rustle{take}.flac")), 500), 6500)


def make(cut):
    sheet = Sheet("mossloth")
    leaves = [rustle(cut, i) for i in ("02", "09", "10", "17")]
    pops = [cut.load(POPS + f"pop{i}.ogg") for i in (4, 7, 8, 2)]
    creak = clean(cut.load(CREAK, 0.42, 2.0))
    thud = cut.load(WOOD_METAL + "wood_hit_09.ogg")
    crack = cut.load(WOOD_METAL + "wood_cracking_02.ogg")
    bubble = cut.load(WATER + "bubble_02.ogg")

    # A lazy "ptoo".
    spit = cut.load(CREATURES + "spit_03.ogg")
    for i, rate in enumerate((1.0, 0.92, 1.1)):
        sheet.once(f"spit-{i + 1}", mix(
            (fade(speed(spit, 1.25 * rate), 0, 0.1)[: int(0.2 * SR)], 0, 0.55),
            (speed(pops[0], 0.8 * rate), 0.01, 0.8),
            (tone(560 * rate, 330 * rate, 0.09, 0.003, 0.08, "soft"), 0.01, 0.4),
        ))

    # Patted into the ground, and a first small shoot.
    sheet.once("seed-plant", mix(
        (thud, 0, 0.8),
        (leaves[2], 0.02, 0.45),
        (sprout(LOW), 0.14, 0.45),
        (pops[1], 0.2, 0.45),
    ))
    # It grows, twice: a creak, a leaf, a higher shoot.
    for i, note in enumerate((LOW, HIGH)):
        sheet.once(f"seed-grow-{i + 1}", mix(
            (fade(speed(creak, 1.9 - 0.3 * i), 0.03, 0.2)[: int(0.3 * SR)], 0, 0.45),
            (leaves[1], 0.05, 0.3),
            (sprout(note, 0.2), 0.08, 0.6),
            (bell(note, 0.3, 0.2), 0.2, 0.3),
        ))
    # Stepped on: roots snap up, more of them the more it has grown.
    whip = cut.load(SWISHES + "swish-7.wav")
    for i in range(3):
        sheet.once(f"seed-snap-{i + 1}", mix(
            (speed(whip, 1.2 - 0.12 * i), 0, 0.6),
            (speed(crack, 1.2 - 0.12 * i), 0.05, 0.8),
            (speed(thud, 1.1 - 0.15 * i), 0.05, 0.9),
            (leaves[i % 4], 0.06, 0.4 + 0.1 * i),
            *[(sprout(LOW * (1 + 0.26 * k), 0.12), 0.07 + 0.05 * k, 0.35) for k in range(i + 1)],
        ))

    # Time thickens: the motif sags as a tape does, a bubble closes over.
    sag = mix((bell(HIGH, 0.5), 0, 0.6), (tone(LOW, LOW * 0.5, 0.75, 0.01, 0.7, "soft"), 0.22, 0.6))
    sheet.once("time-slow", mix(
        (sag, 0, 0.8),
        (speed(bubble, 0.6), 0.03, 0.7),
        (noise(700, 2600, 0.7, 0.15, 0.55, to=0.35), 0, 0.3),
    ))
    # Inside: tick... tock..., and the air is syrup.
    tick = highpass(cut.load(CLOCK, 0.06), 300)
    tick = tick / np.max(np.abs(tick))
    syrup = sum(a * tone(hz, hz, 2.0, 0, 1e6, "sine", (0.5, 0.006))
                for hz, a in ((LOW / 2, 0.5), (LOW / 2 * 1.5, 0.3), (LOW, 0.18)))
    k = seconds_wave(2.0, 1.0)
    bed = mix(
        (syrup * (0.65 + 0.35 * k), 0, 0.35),
        (speed(tick, 0.75), 0.12, 0.75), (bell(LOW * 1.5, 0.12, 0.1), 0.12, 0.3),
        (speed(tick, 0.55), 1.12, 0.75), (bell(LOW, 0.14, 0.1), 1.12, 0.3),
    )
    sheet.bed("time-tick", bed[: int(2.0 * SR)])
    # The bubble pops and time runs again.
    sheet.once("time-pop", mix(
        (speed(cut.load(SFX + "plop_01.ogg"), 1.1), 0, 0.9),
        (tone(330, 990, 0.2, 0.02, 0.18, "soft"), 0.02, 0.35),
        (speed(tick, 1.2), 0.1, 0.35), (speed(tick, 1.35), 0.17, 0.35), (speed(tick, 1.5), 0.22, 0.35),
    ))

    # "Mmmwoop": a long lazy reach...
    sheet.once("swap-reach", mix(
        (tone(900, 420, 0.4, 0.1, 0.36, "soft", (4, 0.02)), 0, 0.5),
        (speed(cut.load(SWISHES + "swish-3.wav"), 0.45), 0, 0.5),
        (noise(500, 1700, 0.4, 0.16, 0.24), 0, 0.3),
    ))
    # ...and two bodies pass each other: one up, one down. The big leaves they
    # come out of fall open from 0.05 s and lie flat by 0.25 s.
    sheet.once("swap-bloop", mix(
        (tone(300, 1050, 0.2, 0.02, 0.18, "soft"), 0, 0.6),
        (tone(1050, 300, 0.2, 0.02, 0.18, "soft"), 0.08, 0.5),
        (bubble, 0, 0.6),
        (bell(HIGH, 0.25, 0.2), 0.16, 0.25), (bell(LOW, 0.4, 0.2), 0.3, 0.25),
        (leaves[0], 0.05, 0.7), (speed(leaves[2], 0.85), 0.2, 1.0),
    ))

    # The garden wakes: wood groans, the ground swells.
    sheet.once("garden-stir", mix(
        (fade(speed(creak, 1.4), 0.12, 0.08)[: int(0.36 * SR)], 0, 0.7),
        (tone(110, 330, 0.34, 0.26, 0.4, "reed"), 0, 0.28),
        (fade(leaves[3][: int(0.34 * SR)], 0.25, 0.04), 0, 0.5),
    ))
    # It bursts out of the ground, the motif slow over it.
    sheet.once("garden-burst", mix(
        (speed(thud, 0.75), 0, 0.9),
        (cut.load(BREAKING + "bfh1_rock_falling_01.ogg"), 0.02, 0.35),
        (leaves[0], 0, 0.6), (leaves[3], 0.1, 0.5),
        (speed(whip, 0.8), 0, 0.5),
        (bell(HIGH, 0.6), 0.06, 0.4), (bell(LOW, 0.9), 0.34, 0.42),
    ))
    # Growing all around you: leaves that never settle, a vine that creaks.
    # Several rustles laid over each other, so none of them stands out.
    long = [rustle(cut, i) for i in ("03", "07", "13", "14")]
    long = [y / (np.sqrt(np.mean(y**2)) + 1e-9) for y in long]
    hush = np.zeros(int(2.7 * SR))
    for i, y in enumerate(long):
        hush += np.roll(np.resize(y, len(hush)), int(i * 0.61 * SR))
    hush = lowpass(hush, 4000)
    hush = hush / np.max(np.abs(hush))
    vine = even(np.resize(lowpass(speed(clean(cut.load(CREAK, 0.4, 6.0)), 1.2), 2500), len(hush)), 0.4, 0.5)
    vine = vine / (np.max(np.abs(vine)) + 1e-9)
    sheet.bed("garden-grow", loop(mix((even(hush, 0.15, 0.35), 0, 0.8), (vine, 0, 0.35)), 2.1, 0.6))
    # Five shoots, one each half second, climbing.
    for i, note in enumerate((LOW * 0.75, LOW, HIGH, HIGH * 1.125, HIGH * 1.335)):
        sheet.once(f"garden-shoot-{i + 1}", mix(
            (sprout(note, 0.15), 0, 0.6),
            (speed(pops[i % 4], 0.8 + 0.08 * i), 0.09, 0.55),
            (leaves[(i + 1) % 4], 0.02, 0.35),
        ))
    # The roots close: a crack, a thump, and the motif lies down.
    sheet.once("garden-roots", mix(
        (speed(crack, 0.75), 0, 0.9), (speed(crack, 0.95), 0.07, 0.6),
        (speed(thud, 0.65), 0.02, 1.0),
        (leaves[0], 0.04, 0.5),
        (bell(HIGH, 0.4), 0.05, 0.3), (bell(LOW * 0.5, 0.9), 0.22, 0.45), (bell(LOW, 0.8), 0.22, 0.25),
    ))
    return sheet


def seconds_wave(n, cycles_per_second):
    """A slow swell that starts and ends where it began."""
    return np.sin(2 * np.pi * cycles_per_second * np.arange(int(n * SR)) / SR)
