"""The balloon's belly over the deck: chapter 4's own envelope, where the
painter had it (heights_airship/deck.py)."""
import comickit  # noqa: F401
from measure import CAMERA, FOCAL
from skyship import Envelope

ACROSS, ROW, HALF, TALL, AWAY = 1800, -330, 1320, 462, 14.0


def build():
    k = AWAY / FOCAL
    Envelope((*CAMERA.spot(ACROSS, AWAY), CAMERA.eye + (CAMERA.horizon - ROW) * k), HALF * k, TALL * k).stand()


PARTS = {"balloon": build}
