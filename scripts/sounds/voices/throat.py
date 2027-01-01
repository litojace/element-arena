"""How the story's small voices are made: a performance, and a throat to sing it.

A performance says what the animal does: the pitch it glides through
(semitones from a note), how hard it blows, how open its mouth is, how much
air leaks, how much its voice quivers. A throat turns that into sound. The
throat's resonances stay put whatever it sings: a higher note is the same
small animal reaching, never a faster tape."""
import librosa
import numpy as np
import pyworld as pw
from scipy.ndimage import gaussian_filter1d
from scipy.signal import butter, sosfiltfilt

from sound_cut import SR, mix as laid

FRAME = 5.0  # ms
HOP = SR * FRAME / 1000


def curve(points, n, smooth=0.0):
    """Points (share of the take, value), joined; `smooth` in s."""
    x, y = zip(*points)
    c = np.interp(np.linspace(0, 1, n), x, y)
    return gaussian_filter1d(c, smooth * 1000 / FRAME, mode="nearest") if smooth else c


def wander(n, rate, rng):
    """A slow random walk about 0, about 1 at most: nobody alive is steady."""
    k = max(4, int(n * FRAME / 1000 * rate) + 3)
    c = np.interp(np.linspace(0, k - 1, n), np.arange(k), rng.normal(0, 0.6, k))
    return gaussian_filter1d(c, 1000 / FRAME / rate / 4, mode="nearest")


class Take:
    """One performance, by the 5 ms frame."""

    def __init__(self, hz, seconds, pitch, level, mouth, air=((0, .12), (1, .12)),
                 quiver=((0, .3), (1, .3)), rate=8.5, seed=0, temper=None):
        # Whose temper: how much it shakes, leaks air and opens its mouth.
        w = dict(shakes=1, trill=None, throb=3.2, airy=1, opens=1, ajar=0) | (temper or {})
        rate = w["trill"] or rate
        rng = np.random.default_rng(seed)
        n = self.n = int(seconds * 1000 / FRAME) + 1
        t = np.arange(n) * FRAME / 1000
        q = curve(quiver, n, .03) * w["shakes"]
        # The quiver speeds up and slows down; its voice and its breath shake together.
        phase = 2 * np.pi * np.cumsum(rate * (1 + .18 * wander(n, 3, rng))) * FRAME / 1000
        self.shake = q * np.sin(phase)
        self.hz = hz * 2 ** ((curve(pitch, n, .018) + .32 * self.shake + .10 * wander(n, 5, rng)
                              + .035 * rng.normal(0, 1, n)) / 12)
        self.level = curve(level, n, .010) * 10 ** ((w["throb"] * self.shake + 1.0 * wander(n, 6, rng)) / 20)
        self.mouth = np.clip(curve(mouth, n, .025) * w["opens"] + w["ajar"] * np.sin(np.linspace(0, np.pi, n)) + .07 * wander(n, 4, rng), 0, 1)
        self.air = np.clip(curve(air, n, .015) * w["airy"], 0, 1)
        self.t, self.seconds, self.rng = t, seconds, rng


FFT = pw.get_cheaptrick_fft_size(SR, 71.0)
HZ = np.arange(FFT // 2 + 1) * SR / FFT


def bump(f, at, width):
    """One resonance: 1 at the bottom, a peak at `at`."""
    return at**2 / np.sqrt((at**2 - f**2) ** 2 + (width * f) ** 2)


def muzzle(mouth, size=1.0):
    """What a small muzzle lets through, frame by frame: shut, the nose sings
    (a low hum, a dip, a little honk round 1.1 kHz); open, two vowels' peaks."""
    # A body twice as big has a throat twice as long: every peak an octave lower.
    m = mouth[:, None]
    f = HZ[None, :] * size
    first = bump(f, 430 + 330 * m, 150 + 60 * m)
    second = bump(f, 1120 + 520 * m, 260 + 40 * m)
    third = bump(f, 2500 + 250 * m, 480)
    dip = 1 - (.82 * (1 - .8 * m)) * np.exp(-(((f - (760 + 300 * m)) / 130) ** 2))
    shut = 1 / np.sqrt(1 + (f / (1900 + 2000 * m)) ** 4)
    return first**.35 * second**.75 * third**.45 * dip * shut


def quiet_top(y, floor=190):
    """Nothing shrill: what a phone would hiss goes down gently over 3 kHz."""
    low = sosfiltfilt(butter(2, 3200, fs=SR, output="sos"), y)
    return sosfiltfilt(butter(2, floor, "high", fs=SR, output="sos"), .82 * low + .18 * sosfiltfilt(butter(2, 6000, fs=SR, output="sos"), y))


def sound(take, envelope, rough, floor=190):
    """World sings it: `envelope` amplitude per bin, `rough` how much of each
    bin is breath."""
    power = np.maximum((envelope * take.level[:, None]) ** 2, 1e-14)
    y = pw.synthesize(take.hz.copy(), np.ascontiguousarray(power), np.ascontiguousarray(np.clip(rough, .001, .999)), SR, FRAME)
    return quiet_top(y, floor)


def breath(take):
    """Less at the bottom, where the cords close, more at the top."""
    return np.clip(take.air[:, None] * (.12 + (HZ[None, :] / 2600) ** 1.1), 0, .97)


def modeled(take, soft=0.0, size=1.0):
    """Nobody's recording: cords that open a little too wide, and a muzzle."""
    # A soft source: 9 dB less an octave, softer still when it barely blows.
    tilt = .95 + soft + .5 * (1 - np.clip(take.level, 0, 1))
    source = (np.maximum(HZ[None, :] * size, 200) / 400) ** -tilt[:, None]
    return sound(take, source * muzzle(take.mouth, size), breath(take), 190 / size)


class Animal:
    """A real one's small call, taken apart once."""

    def __init__(self, path, lowest=200):
        y, _ = librosa.load(path, sr=SR, mono=True)
        y = y.astype(float)
        y /= abs(y).max()
        f0, t = pw.harvest(y, SR, f0_floor=200, f0_ceil=900, frame_period=FRAME)
        f0 = pw.stonemask(y, f0, t, SR)
        sp = pw.cheaptrick(y, f0, t, SR, fft_size=FFT)
        ap = pw.d4c(y, f0, t, SR, fft_size=FFT)
        on = np.flatnonzero(f0 > lowest)
        runs = np.split(on, np.flatnonzero(np.diff(on) > 1) + 1)
        run = max(runs, key=len)
        run = run[2:-4]
        env = np.sqrt(sp[run])
        # Each frame as loud as the next: how hard it blows is the take's.
        env /= np.sqrt(np.sum(env**2, 1, keepdims=True))
        # Where its voice catches, World hears only breath: no rougher there than
        # it usually is, so nothing crackles in and then stops.
        usual = np.median(ap[run], 0)
        self.env, self.f0 = gaussian_filter1d(env, 3, axis=0), f0[run]
        self.ap = np.minimum(gaussian_filter1d(ap[run], 4, axis=0), 1.2 * usual)
        slow = gaussian_filter1d(self.f0, 14, mode="nearest")
        self.tremble = 12 * np.log2(self.f0 / slow)

    def at(self, take, what):
        """Its frames, walked through once over the take, never a loop."""
        k = np.linspace(.08, .92, take.n) * (len(what) - 1)
        i = np.minimum(k.astype(int), len(what) - 2)
        w = (k - i).reshape((-1,) + (1,) * (what.ndim - 1))
        return what[i] * (1 - w) + what[i + 1] * w


def resung(animal, take):
    """The animal's own throat and its own tremble, at the take's notes."""
    own = animal.at(take, animal.tremble)
    take.hz = take.hz * 2 ** (np.clip(own, -.6, .6) * .55 / 12)
    m = take.mouth[:, None]
    shut = 1 / np.sqrt(1 + (HZ[None, :] / (620 + 1500 * m)) ** 3.2)
    warm = 1 + 2.6 * (1 - .6 * m) * np.exp(-((HZ[None, :] - 470) / 190) ** 2)
    return sound(take, animal.at(take, animal.env) * shut * warm, np.maximum(animal.at(take, animal.ap) * .8, breath(take) * .7))


def air(seconds, level, color, size=1.0, seed=0, through=None):
    """Breath with no voice in it: in or out past a mouth. `color` is where the
    hiss sits (Hz), as it moves; `through` the mouth's width, for its vowel."""
    rng = np.random.default_rng(seed)
    n = int(seconds * SR)
    y = rng.normal(0, 1, n)
    hop, win = 256, 1024
    at = np.arange(0, max(1, n - win), hop)
    c = np.interp(np.linspace(0, 1, len(at)), *zip(*color))
    m = np.interp(np.linspace(0, 1, len(at)), *zip(*(through or [(0, .5), (1, .5)])))
    f = np.fft.rfftfreq(win, 1 / SR)
    out = np.zeros(n + win)
    w = np.hanning(win)
    for k, a in enumerate(at):
        vowel = bump(f * size, 430 + 330 * m[k], 300) * bump(f * size, 1120 + 520 * m[k], 420)
        band = np.exp(-(np.log2(np.maximum(f, 30) / c[k]) / .9) ** 2)
        out[a:a + win] += np.fft.irfft(np.fft.rfft(y[a:a + win] * w) * band * vowel**.4) * w
    out = out[:n] * np.interp(np.linspace(0, 1, n), *zip(*level))
    return out / (np.abs(out).max() + 1e-9)


def mix(*parts):
    """(sound, at s, how loud) laid together, each brought to full height first."""
    return laid(*[(y / (np.abs(y).max() + 1e-9), at, loud) for y, at, loud in parts])


def voice(size, soft=0.0, temper=None, **take):
    """A body of its own making: `size` of a newborn fawn's throat."""
    return modeled(Take(temper=temper, **take), soft, size)
