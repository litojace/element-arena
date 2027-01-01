"""The comic's pictures the beach makes (trails_end/pictures.py says how to
read this). One small wave at three moments: the game stands it where it
comes, as large as its note is high."""
from .wave import BOX

_SIZE = (720, 720 * BOX[3] // BOX[2])
PICTURES = {"song-beach-far": ("far", (2880, 720), 68), "song-beach": ("mid", (2880, 720), 68),
            "song-wave-swell": ("swell", _SIZE, 80), "song-wave-curl": ("curl", _SIZE, 82), "song-wave-spent": ("spent", _SIZE, 78)}
CUT = {f"song-wave-{moment}": BOX for moment in ("swell", "curl", "spent")}
SOFT = {}
OPAQUE = ("song-beach-far",)
