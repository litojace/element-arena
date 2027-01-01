"""The Wall's air, by night and at first light."""
from peaks_hours import DAWN, NIGHT

SKY = DAWN.sky
SKIES = {"night_far": NIGHT.sky, "night": NIGHT.sky}
SKIED = {"night_far": None, "dawn_far": None}
AIR = {"night_far": NIGHT.far, "dawn_far": DAWN.far, "night": NIGHT.near, "dawn": DAWN.near, "bare": DAWN.near, "kiosk": DAWN.near, "chair": DAWN.near, "chair_near": DAWN.near, "chair_right": DAWN.near, "chair_right_near": DAWN.near}
SETTLE = {}
