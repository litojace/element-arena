"""What the scripts that cut a song into a loop share."""

import numpy as np

RATE = 44100


def room_tail(send, seconds, decay, db):
    """`send` (frames × 2) heard in a soft room: it rings on for `seconds`
    after its end, 60 dB down in `decay` seconds, `db` against the dry song."""
    n = int(seconds * RATE)
    t = np.arange(n) / RATE
    rng = np.random.default_rng(7)
    ir = (
        rng.standard_normal((n, 2))
        * (10 ** (-3 * t / decay))[:, None]
        * np.clip(t / 0.03, 0, 1)[:, None]
    )
    # Warm: nothing under 180 Hz to muddy the bass, soft over 2.2 kHz.
    spectrum = np.fft.rfft(ir, axis=0)
    q = np.fft.rfftfreq(n, 1 / RATE)
    spectrum *= ((q > 180) / (1 + (q / 2200) ** 4))[:, None]
    ir = np.fft.irfft(spectrum, n, axis=0)
    ir /= np.sqrt((ir**2).sum(0))
    size = len(send) + n
    wet = np.fft.irfft(
        np.fft.rfft(send, size, axis=0) * np.fft.rfft(ir, size, axis=0), size, axis=0
    ) * 10 ** (db / 20)
    wet[-int(0.4 * RATE) :] *= np.linspace(1, 0, int(0.4 * RATE))[:, None]
    return wet


def ring_over_joint(loop, send, wet):
    """Add `wet` to `loop` where `send`, the loop's last frames, sits; what
    rings past the end goes on into the start."""
    at = (np.arange(len(wet)) + len(loop) - len(send)) % len(loop)
    np.add.at(loop, at, wet)
