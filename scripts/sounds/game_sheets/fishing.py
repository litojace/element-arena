"""Fishing at the Plaza's pond: the rod, the line, the water where the fish is,
and four little fanfares for what comes out of it. Only what the angler does
makes a sound: no pond in the background (docs/audio/game-sounds.md)."""
import numpy as np

from skill_sheet import Sheet, bell, clean, even, loop, noise, tone
from skill_sheets.recordings import SFX, SWISHES, WATER
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .match import Drum
from .recordings import DINGS, KENNEY, REEL


def bubble(hz, n=0.09):
    """A round bubble: it slides up as it closes."""
    return tone(hz * 0.62, hz * 1.35, n, 0.006, n)


def sinking(hz, n=0.14):
    """The other way: something goes under."""
    return tone(hz * 1.3, hz * 0.5, n, 0.008, n, "soft")


def winding(cut, start, n):
    """A real reel turning, without its hiss or its rattle below the clicks."""
    return lowpass(highpass(clean(cut.load(REEL, start, start + n), 1.6), 700), 9000)


def line_out(sheet, cut):
    """The cast: the rod whips over, and the line runs off the reel after the
    bobber; the bobber lands 0.42 s later (plaza-fishing.ts, FLY_SECONDS)."""
    for i, (rate, start) in enumerate(((1.0, 1.0), (0.92, 4.2))):
        whip = mix(
            (speed(cut.load(SWISHES + "swish-7.wav", 0.01), 1.1 * rate), 0, 0.5),
            (noise(1300 * rate, 3200 * rate, 0.17, 0.05, 0.1, to=0.6), 0, 0.5),
        )
        runs = speed(winding(cut, start, 0.75), 1.75 * rate)
        runs = runs / np.max(np.abs(runs)) * np.exp(-np.arange(len(runs)) / SR * 5)
        sheet.once(f"cast-{i + 1}", mix((whip, 0, 0.8), (fade(runs, 0.03, 0.12), 0.07, 0.5)))
    # A light thing drops onto water: "plip-op".
    for i, rate in enumerate((1.0, 1.12)):
        sheet.once(f"plop-{i + 1}", mix(
            (speed(cut.load(WATER + "splash_10.ogg", 0.015), 1.1 * rate), 0, 0.5),
            (bubble(620 * rate, 0.11), 0.012, 0.7),
            (fade(lowpass(cut.load(WATER + "splash_12.ogg", 0.04, 0.3), 5000), 0, 0.2), 0.01, 0.25),
        ))


def at_the_hook(sheet, cut):
    # It only tastes the bait: a blip, hardly there.
    drip = lowpass(cut.load(WATER + "splash_09.ogg", 0.005, 0.07), 5000)
    for i, hz in enumerate((980, 1130, 860)):
        sheet.once(f"nibble-{i + 1}", mix((bubble(hz, 0.055), 0, 0.7), (fade(drip, 0, 0.04), 0.005, 0.2)))
    # NOW: the bobber is pulled under with a gulp, and two bright notes call.
    drum = Drum(cut)
    pulled = fade(lowpass(cut.load(WATER + "splash_12.ogg", 0.045, 0.4), 7000), 0, 0.2)
    sheet.once("bite", mix(
        (sinking(640), 0, 0.6), (pulled, 0, 0.5),
        (drum.run((1319, 0), (1760, 0.085), n=0.3), 0.045, 1.0),
        (bell(1760, 0.3, 0.3), 0.13, 0.2),
    ))


TURN = 0.1855  # one turn of the recorded reel's handle (s)
CLICKS = 4  # the ratchet's teeth a turn, lighter as the hand comes up
STROKE = (1.0, 0.72, 0.5, 0.66)


def ratchet(cut, turns):
    """The reel's pawl over its teeth for that many turns, end to start: a
    click that rings past the end goes on at the beginning."""
    pawl = [
        fade(highpass(cut.load(SFX + "switch_01.ogg", 0.024, 0.055), 900), 0, 0.018),
        fade(highpass(cut.load(KENNEY + "metalClick.ogg", 0.268, 0.3), 900), 0, 0.018),
    ]
    pawl = [y / np.max(np.abs(y)) for y in pawl]
    out = np.zeros(int(turns * TURN * SR))
    for i in range(turns * CLICKS):
        tooth = speed(pawl[i % 2], (1.0, 1.06, 0.95, 1.03, 0.98)[i % 5])
        at = int(i * TURN / CLICKS * SR)
        out[(at + np.arange(len(tooth))) % len(out)] += tooth * STROKE[i % CLICKS]
    return out


def the_fight(sheet, cut):
    # The clicks you count, over the real reel's whirr. Whole turns, so the
    # hand never skips where the loop starts again.
    turns = 8
    clicks = ratchet(cut, turns)
    whirr = even(winding(cut, 3.0, turns * TURN + 0.4), 0.05, 0.6)
    whirr = loop(whirr / np.max(np.abs(whirr)), turns * TURN, 0.2)[: len(clicks)]
    sheet.bed("reel-turn", clicks + 0.22 * np.pad(whirr, (0, len(clicks) - len(whirr))))
    # It breaks the water, whole body: a slap, then what it threw comes down.
    for i, (name, start, rate) in enumerate((("02", 0.02, 0.9), ("13", 0.03, 0.82), ("08", 0.03, 0.8))):
        water = lowpass(speed(cut.load(WATER + f"splash_{name}.ogg", start), rate), 7500)
        sheet.once(f"thrash-{i + 1}", mix(
            (fade(water, 0, 0.2), 0, 0.8), (tone(240, 110, 0.12, 0.004, 0.1, "soft"), 0, 0.5),
            (bubble(420 + 60 * i, 0.09), 0.16, 0.2),
        ))


def out_of_the_water(sheet, cut):
    # The big one: it bursts out, and the water falls back behind it.
    crown = lowpass(speed(cut.load(WATER + "splash_04.ogg", 0.2), 0.95), 8000)
    rain = even(lowpass(cut.load(WATER + "splash_11.ogg", 0.25), 8000), 0.05, 0.6)
    rain = fade(rain / np.max(np.abs(rain)), 0.03, 0.4)
    for i, rate in enumerate((1.0, 0.92)):
        sheet.once(f"leap-{i + 1}", mix(
            (speed(crown, rate), 0, 0.9), (speed(cut.load(WATER + "splash_05.ogg", 0.015), 0.85 * rate), 0, 0.6),
            (tone(300 * rate, 720 * rate, 0.2, 0.02, 0.2, "soft"), 0, 0.3), (speed(rain, rate), 0.1, 0.5),
        ))
    # Into the paw, wet: a pat, and two flaps of the tail.
    pat = lowpass(cut.load(KENNEY + "dropLeather.ogg", 0.03, 0.2), 3000)
    wet = lowpass(cut.load(WATER + "slime_16.ogg", 0, 0.12), 5000)
    pat, wet = (y / np.max(np.abs(y)) for y in (pat, wet))
    for i, rate in enumerate((1.25, 1.12)):
        sheet.once(f"landed-{i + 1}", mix(
            (fade(speed(pat, rate), 0, 0.06), 0, 0.7), (fade(speed(wet, rate), 0, 0.05), 0.005, 0.5),
            (fade(speed(wet, 1.4 * rate), 0, 0.04), 0.1, 0.22), (fade(speed(wet, 1.6 * rate), 0, 0.04), 0.17, 0.14),
        ))


def the_catch(sheet, cut):
    """As the card opens: the same tune, one step longer for each rarity."""
    drum = Drum(cut)
    ring = highpass(cut.load(DINGS + "ding.2.ogg", 0.12, 0.9), 700)
    sheet.once("catch-common", drum.run((880, 0), (1109, 0.09), n=0.35))
    sheet.once("catch-uncommon", drum.run((880, 0), (1109, 0.09), (1319, 0.18), n=0.45))
    sheet.once("catch-rare", mix(
        (drum.run((880, 0), (1109, 0.085), (1319, 0.17), (1760, 0.28), n=0.6), 0, 1),
        (bell(2217, 0.5, 0.1), 0.3, 0.12), (fade(ring, 0, 0.5), 0.28, 0.1),
    ))
    # The whole tune, a breath, and it lands on the chord with a glitter.
    top = 0.5
    glitter = mix(*[(bell(hz, 0.3, 0.1), at, 0.12) for hz, at in ((2637, 0), (3520, 0.07), (2794, 0.15), (3520, 0.24), (4186, 0.34))])
    sheet.once("catch-legendary", mix(
        (drum.run((659, 0), (880, 0.085), (1109, 0.17), (1319, 0.255), n=0.4), 0, 0.85),
        (drum.run((880, 0), (1319, 0.012), (1760, 0.024), n=1.1), top, 0.95),
        (bell(440, 1.0, 0.3), top, 0.3), (fade(ring, 0, 0.6), top, 0.2), (glitter, top + 0.12, 0.8),
    ))
    # It got away: the slack line comes in, and one bubble goes under. "Aw".
    slack = winding(cut, 6.0, 0.42)
    slack = fade(slack / np.max(np.abs(slack)), 0.03, 0.2)
    drip = lowpass(cut.load(SFX + "plop_01.ogg", 0, 0.2), 3500)
    sheet.once("lost", mix(
        (drip, 0, 0.3), (sinking(520, 0.16), 0, 0.6), (sinking(390, 0.24), 0.17, 0.6),
        (drum.note(523, 0.3), 0.17, 0.16), (slack, 0.02, 0.14),
    ))


def make(cut):
    sheet = Sheet("fishing")
    for part in (line_out, at_the_hook, the_fight, out_of_the_water, the_catch):
        part(sheet, cut)
    return sheet
