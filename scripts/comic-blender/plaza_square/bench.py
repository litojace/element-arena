"""The Plaza's bench in the evening, close (fountain-bench)."""
from plaza_hours import EVENING

from . import borrowed
from .borrowed import SIZE
from .views import PANEL

from plaza import bench

FOOT = 797
WIDE, LOW = 1.25, 0.83          # two sit on it: the seat under them, not behind


def build(camera, look_only=False):
    borrowed.move(borrowed.made_by(lambda: bench.bench("bench")), (*PANEL.spot(1800, PANEL.away_at(FOOT)), 0), (SIZE * WIDE, SIZE * WIDE, SIZE * LOW))
    borrowed.calm(0.7)
    EVENING.light()
    return camera
