"""A raid boss's sheet: its warnings call first, then leave room.

A raid is full of sound. A warning that starts softly and is loudest at its
end is not noticed when it matters, and covers the blow it warns of: then you
don't hear that you were hit (docs/audio/game-sounds.md, "A warning calls
first"). So each one is as loud in its first moment as it ever is, and lies
lower after it; its beats and its pitch still say how near the blow is."""
import numpy as np

from skill_sheet import Sheet, phone_db
from sound_cut import SR

# The call: this long (s), or this share of a short warning.
CALL, CALL_SHARE = 0.4, 0.4
# From the call down to the rest, this long (s).
EASE = 0.12
# The rest is this far under the call (dB); a call is lifted by this at most.
UNDER, LIFT = 5, 10


def call_first(y):
    call = int(min(CALL * SR, CALL_SHARE * len(y)))
    ease = int(EASE * SR)
    loudest = phone_db(y)
    lift = min(LIFT, loudest - phone_db(y[:call]))
    rest = min(0, loudest - UNDER - phone_db(y[call + ease:]))
    # The two gains in dB, one easing into the other.
    k = np.clip((np.arange(len(y)) - call) / ease, 0, 1)
    k = (1 - np.cos(np.pi * k)) / 2
    return y * 10 ** ((lift * (1 - k) + rest * k) / 20)


class BossSheet(Sheet):
    def warning(self, name, y):
        """`name`-warn: as long as its wind-up, its end is the blow."""
        self.once(f"{name}-warn", call_first(y))
