"""The Photo Spot's camera, seen from behind, on its own three feet: its lens
looks up and to the right, at the spot (plaza-photo-camera.ts has its design)."""
import plazakit  # noqa: F401
import kit
from kinds import THING

from .boxes import drawn, panel, spot
from .screens import enamel


def photo_camera(_key):
    s = kit.Shape("camera", 2)
    leg = enamel("#454c68", second="#6b7498", rough=0.35)
    for x, y in ((-14, 0), (14, 0), (3, -6)):
        s.use(leg).tube([spot(x * 0.12, -3, 46), spot(x * 0.55, -3 + (y + 3) * 0.55, 21)], 0.019, 8)
        s.tube([spot(x * 0.55, -3 + (y + 3) * 0.55, 22), spot(x, y, 1)], 0.0135, 8)
        s.use(enamel("#23273a")).ball(spot(x, y, 1), 0.022, (1, 1, 0.7), 2)
    s.use(enamel("#23273a")).tube([spot(0, -3, 42), spot(0, -3, 47)], 0.040, 14)
    s.use(enamel("#2b3046", second="#4a5170")).tube([drawn(9, -66, 0, 8), drawn(11, -71, 0, 12), drawn(12.4, -75.5, 0, 15)], [0.060, 0.064, 0.070], 20)
    panel(s.use(enamel("#3c435f", second="#565f82", glow=0.10)), (-17, 17), (-67, -44), 5, 0, 2, 9, 1.6)
    panel(s.use(enamel("#23273a")), (-13, 8), (-64, -47), 2.6, 0, 1.4, 2, 0.5)
    panel(s.use(enamel("#8fd0ff", second="#c9ebff", glow=0.45)), (-11, 6), (-62, -49), 1.8, 0, 1.0, 1, 0.3)
    panel(s.use(enamel("#eaf7ff", glow=0.5)), (-9, -3), (-60, -57), 1.0, 0, 0.7, 0.5, 0.2)
    panel(s.use(enamel("#ef4f61", glow=0.45)), (8.8, 13.6), (-62.4, -57.6), 2.4, 0, 1.2, 1.2, 0.5)
    s.use(enamel("#8a92b0")).ball(drawn(11.2, -51, 0, 1.4), 0.018, (1, 0.5, 1.3), 2)
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)
