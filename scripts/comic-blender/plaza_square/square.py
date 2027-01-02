"""The square, all that stands on it and round it, at either hour."""
from . import borrowed, fountain, ground, lights, town, water


def stand(evening, look_only=False, but=(), hollow=None):
    """`evening`: the windows and the strings of bulbs are lit; by night only
    the lamps are. `but`: materials that keep a shine of their own.
    `hollow`: where a pond is dug (ground.py)."""
    ground.lay(look_only, hollow)
    town.houses(evening)
    town.green()
    town.wood()
    lights.strings(evening)
    fountain.basin(evening)
    fountain.shade_of_the_tiers(evening)
    lights.lamps(**(dict(power=16.0) if evening else dict(power=22.0)))
    if not evening:
        lights.pools()
    borrowed.calm(0.7 if evening else 0.3, but=(*lights.burning(evening), water.blue(evening), *but))
