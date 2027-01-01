"""The night over the north: two ranges of peaks, a river of stars
(promenade-night-far)."""
import snow_peaks

from promenade_hours import TERRACE

FAR_RANGE = ((90, 120, 330), (420, 170, 360), (820, 128, 340), (1180, 188, 380), (1520, 140, 330), (1900, 172, 360), (2280, 236, 420), (2640, 150, 340), (2990, 196, 380), (3400, 160, 380))
NEAR_RANGE = ((230, 128, 300), (640, 96, 280), (990, 142, 330), (1370, 100, 300), (1720, 116, 320), (2080, 150, 330), (2470, 104, 300), (2820, 136, 320), (3190, 98, 300), (3560, 148, 320))


def build(camera, look_only=False):
    snow_peaks.stand(camera, FAR_RANGE, 478, 220, 31, "#46508a", "#6a76ac")
    snow_peaks.stand(camera, NEAR_RANGE, 520, 150, 37, "#333c6c", "#4c588e", line=0.60)
    TERRACE.light(1.4)
    return camera
