"""The last of the sun, from the road's west end."""
import trailkit  # noqa: F401
import model


def dusk():
    model.sun(way=(0.84, 0.16, -0.40), energy=3.5, colour="#ffab6b", angle=0.05)
    model.sky("#9d8cdc", 0.58)
