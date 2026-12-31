"""The Gardens' light, for both layers: a high moon from the upper left and a
violet night sky. The lamps are lit once Inkpurr gives the light back."""
import model

MOON = dict(way=(0.66, 0.42, -0.62), energy=2.5, colour="#c3ccff", angle=0.05)
SKYLIGHT = ("#6c66d6", 0.62)


def moonlight():
    model.sun(**MOON)
    model.sky(*SKYLIGHT)
