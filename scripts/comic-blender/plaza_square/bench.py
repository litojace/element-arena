"""The Plaza's bench in the evening, close (fountain-bench)."""
from plaza_hours import EVENING

from . import borrowed
from .views import PANEL

from plaza import bench

FOOT = 790


def build(camera, look_only=False):
    borrowed.move(borrowed.made_by(lambda: bench.bench("bench")), (*PANEL.spot(1800, PANEL.away_at(FOOT)), 0))
    borrowed.calm(0.7)
    EVENING.light()
    return camera
