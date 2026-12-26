"""The New Year Reel: fireworks near and far, a sparkler, a fuse, a rocket,
a party horn, and water. Layered from the skill sounds' CC0 recordings."""
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

from skill_sheet import Sheet, clean, even, loop, noise, seconds, swell, tone
from skill_sheets.recordings import (
    BANGS, FIRE, FLARE, SFX, SFX_2, SPARKS, SWISHES, WATER,
)
from sound_cut import SR, fade, highpass, lowpass, mix, speed

RNG = np.random.default_rng(2027)


def level(y):
    return y / (np.max(np.abs(y)) + 1e-9)


def outdoors(y, n, dark, wet):
    """`y` in the open air at night: its echo rolls away over `n` seconds,
    darker than the sound itself (nothing above `dark` Hz comes back)."""
    t = seconds(n)
    # A few houses and hills send it back, over a soft wash.
    back = RNG.standard_normal(len(t)) * np.exp(-t * 5 / n) * np.clip(t / 0.04, 0, 1)
    for at in (0.11, 0.19, 0.31, 0.46):
        if at < n:
            i = int(at * SR)
            back[i: i + 400] += 9 * np.exp(-at * 4 / n) * np.hanning(400)[: len(back) - i]
    echo = level(fftconvolve(level(y), lowpass(back, dark)))
    return mix((level(y), 0, 1), (echo, 0, wet))


def grains(cut):
    """Single sparks, each cut from a recording: a firework's crackle, a
    spark's snap and a burning log's."""
    crackle = highpass(cut.load(BANGS + "fw_02.ogg"), 900)
    fire = highpass(cut.load(FIRE), 1500)
    snap = highpass(cut.load(SPARKS + "spark.wav", 0.135, 0.19), 1800)
    found = [snap]
    for y, most in ((crackle, 22), (fire, 10)):
        size, taken = np.abs(y).copy(), 0
        while taken < most:
            i = int(np.argmax(size))
            size[max(0, i - 700): i + 1300] = 0
            piece = y[max(0, i - 60): i + 1100]
            if len(piece) > 1000:
                found.append(piece)
            taken += 1
    # Each dies away by itself: no slice of the crackle round it.
    return [level(g) * np.exp(-np.arange(len(g)) / 260) for g in found]


def crackling(sparks, n, rate, pitch=(0.8, 1.7), around=False):
    """`n` seconds of sparks, `rate(t)` of them a second. With `around`, the
    ones at the end go on at the start, so it loops without a seam."""
    out, t = np.zeros(int((n + 0.2) * SR)), 0.0
    most = max(rate(k) for k in np.linspace(0, n, 200))
    while True:
        t += RNG.exponential(1 / most)
        if t >= n:
            break
        if RNG.random() > rate(t) / most:
            continue
        g = speed(sparks[RNG.integers(len(sparks))], RNG.uniform(*pitch))
        i = int(t * SR)
        # Many small ones, a few bright.
        out[i: i + len(g)] += g[: len(out) - i] * RNG.uniform(0.12, 1) ** 2
    if not around:
        return out
    m = int(n * SR)
    out[: len(out) - m] += out[m:]
    return out[:m]


def boom(cut, sparks, deep, body, gold):
    """A big shell overhead: a round thud in the chest, the sky's answer, then
    gold sparks that crackle and rain down for `gold` seconds."""
    low = mix(
        (speed(cut.load(BANGS + "bang_03.ogg", 0.06), deep), 0, 0.8),
        (tone(88, 38, 0.75, 0.004, 0.6), 0, 0.5),
        (lowpass(speed(cut.load(BANGS + body), 0.72), 4000), 0, 0.85),
        (lowpass(cut.load(BANGS + "cannon_02.ogg"), 8000), 0, 0.5),
    )
    # It opens a moment after the thud, thickest at a half second, and thins out.
    rate = lambda t: 95 * np.clip(t / 0.35, 0, 1) * np.exp(-np.clip(t - 0.5, 0, None) * 3.2 / gold)
    rain = crackling(sparks, gold, rate)
    rain *= np.interp(np.arange(len(rain)) / SR, [0, 0.3, gold * 0.6, gold + 0.2], [0.5, 1, 0.6, 0])
    sizzle = noise(3500, 9000, gold, 0.4, gold * 0.7, to=0.7)
    return mix(
        (outdoors(low, 2.4, 1400, 0.35), 0, 1),
        (outdoors(rain, 0.9, 5000, 0.25), 0.22, 0.42),
        (sizzle, 0.2, 0.035),
    )


def far(cut, name, start, pitch, dark, sparks=None):
    """A shell over the next town: the air has taken its edge."""
    y = lowpass(speed(cut.load(BANGS + name, start), pitch), dark)
    parts = [(outdoors(fade(y, 0.002, 0.05), 1.3, dark * 0.6, 0.45), 0, 1)]
    if sparks:
        rain = crackling(sparks, 0.9, lambda t: 60 * np.exp(-t * 2.5), (0.7, 1.2))
        parts.append((lowpass(rain, 4500), 0.24, 0.16))
    return mix(*parts)


def gliding(hz, width):
    """Air through a tube: noise in a narrow band that follows `hz` (one value
    a sample), `width` of it wide. A whistle that breathes, not a beep."""
    slow = np.cumsum(RNG.standard_normal(len(hz)))
    slow = sosfilt(butter(2, 25, "high", fs=SR, output="sos"), slow)
    drift = 1 + width * slow / np.std(slow)
    phase = 2 * np.pi * np.cumsum(hz * drift) / SR
    grit = 0.75 + 0.25 * lowpass(RNG.standard_normal(len(hz)), 400) * 6
    return (np.sin(phase) + 0.22 * np.sin(2 * phase) + 0.07 * np.sin(3 * phase)) * grit


def rocket(cut):
    """Whoomp out of the tube, then up: a whistle and a tearing whoosh, both
    climbing and going away, silent at 2.5 s, when the shell bursts."""
    n = 2.5
    t = seconds(n)
    k = t / n
    hz = 1150 * (2.5 ** (k ** 0.8)) * (1 + 0.012 * np.sin(2 * np.pi * (9 + 5 * k) * t))
    whistle = gliding(hz, 0.012) * np.interp(t, [0, 0.12, 0.5, 1.7, 2.35, n], [0, 0.35, 0.9, 1, 0.3, 0])
    whoosh = level(noise(500, 2200, n, 0.02, 1e6, to=2.6)) * np.interp(t, [0, 0.05, 0.4, 1.5, n], [0, 1, 0.7, 0.45, 0])
    # The motor flutters.
    whoosh *= 0.75 + 0.25 * np.sin(2 * np.pi * 27 * t + 2 * np.sin(2 * np.pi * 3 * t))
    return mix(
        (lowpass(speed(cut.load(BANGS + "bang_08.ogg", 0.06), 0.75), 1500), 0, 0.75),
        (cut.load(SWISHES + "swish-7.wav", 0.02), 0, 0.35),
        (outdoors(whistle, 0.8, 4000, 0.2), 0.03, 0.34),
        (whoosh, 0.02, 0.42),
        (fade(level(highpass(cut.load(FLARE), 1500)), 0.05, 0.5), 0.0, 0.3),
    )[: int(2.55 * SR)]


def horn(cut, notes, n):
    """A paper party horn: it unrolls, the reed buzzes up to its note with a
    cheeky wobble, and it rolls back. `notes`: (at 0..1 of `n`, Hz)."""
    t = seconds(n)
    at, hz = zip(*notes)
    pitch = np.exp(np.interp(t / n, at, np.log(hz))) * (1 + 0.012 * np.sin(2 * np.pi * 7 * t))
    phase = np.cumsum(pitch * (1 + 0.004 * lowpass(RNG.standard_normal(len(t)), 60) * 12)) / SR
    # A reed that slaps shut each time round: buzzy, then the paper tube's own
    # two resonances make it honk.
    reed = np.exp(-((phase % 1) * 5.5)) - 0.18
    tube = sum(
        a * sosfilt(butter(1, [f * 0.8, f * 1.25], "band", fs=SR, output="sos"), reed)
        for f, a in ((750, 1.0), (1650, 0.8), (3100, 0.35))
    )
    flutter = 1 - 0.22 * (np.sin(2 * np.pi * 31 * t) > 0.2)
    toot = level(tube * lowpass(flutter, 900)) * swell(n, 0.02, 1e6) * np.interp(t / n, [0, 0.08, 0.85, 1], [0.5, 1, 0.9, 0])
    breath = noise(900, 5000, n, 0.02, n)
    paper = highpass(cut.load(SFX + "paper_02.ogg"), 1200)[: int(0.22 * SR)]
    return mix((toot, 0.03, 1), (breath, 0, 0.09), (fade(level(paper), 0.01, 0.08), 0, 0.22), (fade(level(paper), 0.01, 0.1), n - 0.06, 0.12))


def make(cut):
    sheet = Sheet("new-year")
    sparks = grains(cut)

    sheet.once("boom-gold-1", boom(cut, sparks, 0.72, "bang_09.ogg", 3.0))
    sheet.once("boom-gold-2", boom(cut, sparks, 0.62, "bang_07.ogg", 3.6))

    sheet.once("far-pop-1", far(cut, "fw_01.ogg", 0.085, 0.85, 2200))
    sheet.once("far-pop-2", far(cut, "bang_02.ogg", 0.025, 0.72, 1700))
    sheet.once("far-pop-3", far(cut, "bang_10.ogg", 0.0, 0.95, 2600, sparks))
    sheet.once("far-pop-4", far(cut, "cannon_05.ogg", 0.035, 0.66, 1400, sparks))

    # Hundreds of tiny snaps over the hiss of burning metal.
    flare = level(highpass(cut.load(FLARE, 0.2, 0.85), 2500))
    n = 4.0
    fizz = np.concatenate([flare, flare[::-1]] * 5)[: int((n + 0.3) * SR)]
    sheet.bed("sparkler-loop", mix(
        (crackling(sparks, n, lambda t: 85, (1.1, 2.4), around=True), 0, 1),
        (loop(even(fizz, 0.05, 0.9), n, 0.25), 0, 0.13),
        (loop(noise(5000, 11000, n + 0.3, 0.001, 1e6), n, 0.25), 0, 0.05),
    ))

    # A fuse: the hiss is the sound, a few sparks spit out of it.
    n = 3.0
    hiss = level(highpass(cut.load(SFX_2 + "sfx100v2_air_01.ogg", 0.1, 1.3), 2200))
    hiss = np.concatenate([hiss, hiss[::-1], hiss])[: int((n + 0.3) * SR)]
    t = seconds(n)
    # It burns in little rushes; whole turns, so the loop has no step.
    rush = 0.8 + 0.12 * np.sin(2 * np.pi * 7 / n * t) + 0.08 * np.sin(2 * np.pi * 19 / n * t + 1)
    sheet.bed("fuse-hiss-loop", mix(
        (loop(even(hiss, 0.05, 0.9), n, 0.25) * rush, 0, 0.5),
        (crackling(sparks, n, lambda t: 16, (1.2, 2.2), around=True), 0, 0.55),
    ))

    sheet.once("rocket-rise", rocket(cut))

    sheet.once("party-horn-1", horn(cut, [(0, 290), (0.16, 440), (0.8, 440), (1, 370)], 0.62))
    sheet.once("party-horn-2", horn(cut, [(0, 330), (0.1, 440), (0.38, 440), (0.46, 390), (0.56, 587), (0.85, 587), (1, 480)], 0.8))

    # Something small drops into the fountain: a plop, a crown of drops.
    sheet.once("splash-small", mix(
        (cut.load(WATER + "splash_10.ogg", 0.01), 0, 0.7),
        (speed(cut.load(WATER + "splash_05.ogg", 0.015), 1.08), 0.015, 0.7),
        (cut.load(SFX + "plop_01.ogg"), 0.01, 0.25),
    ))

    # The fountain across the square, its nearer drops on top.
    n = 6.0
    fall = lowpass(cut.load(SFX_2 + "sfx100v2_loop_water_01.ogg", 0, 6.35), 5000)
    drops = cut.load(WATER + "loop_water_01.ogg")
    drops = np.concatenate([loop(drops, 3.0, 0.3)] * 2)
    sheet.bed("fountain-loop", mix(
        (loop(level(fall), n, 0.33), 0, 0.5),
        (level(clean(drops))[: int(n * SR)], 0, 0.45),
    ))
    return sheet
