"""A low bank of cloud facing us, highest in the middle and sinking to nothing
at both ends. The street's roofs hide its level foot."""
import fog_bank
import model
import numpy as np
from fog_bank import Head

AWAY = 60.0
FOOT = 432               # the row its foot lies on
ROWS = ((12.0, 1.00, 430, 0.40), (6.0, 0.66, 360, 0.46), (0.0, 0.34, 300, 0.52))   # how much further, how tall, a cloud's width, how close they stand
ENDS = (640, 2960)


def tall_at(unit):
    """How high the bank stands there, in the picture's units."""
    rise = np.interp(unit, (ENDS[0], 1100, 1560, 1920, 2240, 2560, ENDS[1]), (24, 130, 200, 295, 278, 195, 24))
    return float(rise * (1 + 0.14 * np.sin(unit / 149.0 + 0.4)))


def build(camera, look_only=False):
    r = np.random.default_rng(31)
    for i, (back, share, wide, close) in enumerate(ROWS):
        heads, unit = [], ENDS[0] + 70.0 * i
        while unit < ENDS[1]:
            top = tall_at(unit) * share
            size = wide * float(r.uniform(0.85, 1.15)) * min(1.0, 0.42 + top / 260)
            heads.append(Head(unit, size, max(18.0, top - 0.19 * size), 16 + round(top / 12), 700 + len(heads) + 40 * i))
            unit += size * close * float(r.uniform(0.85, 1.15))
        fog_bank.stand(f"north{i}", camera, AWAY + back, FOOT, heads, billow=0.34)
    model.sun(way=(0.62, 0.26, -0.74), energy=1.55, colour="#ffffff", angle=0.06)   # the moon, up to the left (its colors are the air's own)
    model.sky("#ffffff", 0.20)
    return camera
