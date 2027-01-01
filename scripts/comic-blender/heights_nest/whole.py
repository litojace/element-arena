"""The Nest put together, for any hour."""
from floating_stones import stone, things
from teahouse_row.lamps import amber

from . import bed, deck, rail

CLOUDS = ((800, 912, 92, 830), (985, 940, 78, 831), (2650, 930, 88, 832), (2840, 898, 100, 833), (3090, 936, 86, 834))


def build(camera, hour, lit, cloud_light="#f2c4c8", strong=0.5):
    deck.stand()
    rail.stand(lit)
    bed.make(lit)
    for x, row, size, seed in CLOUDS:
        things.cotton(camera, x, row, size, 19.0, seed)
    stone.cloud_light(strong, cloud_light)
    if lit:
        amber(0.45)
    hour.light()
    return camera
