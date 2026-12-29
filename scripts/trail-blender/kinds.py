"""What model.py and paint.py both know: which package models which chapter,
and what a thing is to the pen."""

# The other lands follow once they are modeled.
LANDS = {"c1": "vale"}

# The pen draws round things and paving, lightly along the ground's crests,
# never on grass, on soft things (clouds) or on little ones (flowers, grit).
GROUND, GRASS, THING, SOFT, PAVING, LITTLE = 1, 2, 3, 4, 5, 6
