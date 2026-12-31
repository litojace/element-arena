"""The Heights' light, for both layers: a low evening sun from the upper left,
peach on what it meets and violet where it doesn't."""
import model

SUN = dict(way=(0.70, 0.44, -0.56), energy=3.1, colour="#ffd0a0", angle=0.09)
SKYLIGHT = ("#a294f0", 0.50)


def evening():
    model.sun(**SUN)
    model.sky(*SKYLIGHT)
