"""Where things stand on the roof: each is built in drawing units, as large as
it shows there, x to the right, y away from us, z up from the boards."""
import comickit  # noqa: F401
from room import floor

from .city import there


def on_deck(name, u, row, seed=1):
    """A thing under construction on the boards at (u, row)."""
    away = floor(u, row)[1]
    s = there(name, u, row, away, seed)
    s.away = away
    return s
