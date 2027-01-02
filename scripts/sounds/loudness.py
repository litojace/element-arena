"""How loud a sound is as the story's levels count it: its loudest 50 ms in a
phone speaker's range (300 Hz to 9 kHz), weighted as an ear weighs it. For
fitting a new recording to the one it takes the place of."""
import numpy as np
from sound_cut import SR


def heard(y):
    n = len(y)
    f = np.fft.rfftfreq(n, 1 / SR)
    a = 1.259 * 12194**2 * f**4 / ((f**2 + 20.6**2) * np.sqrt((f**2 + 107.7**2) * (f**2 + 737.9**2)) * (f**2 + 12194**2))
    y = np.fft.irfft(np.fft.rfft(y) * a * ((f > 300) & (f < 9000)), n)
    k = int(.05 * SR)
    return np.sqrt(np.max(np.convolve(y**2, np.ones(k) / k, "valid")))
