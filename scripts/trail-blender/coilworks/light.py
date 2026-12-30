"""The storm's light on Coilworks: cold and blue from the upper left, a deep
blue sky. The town's own lamps do the rest."""
import model


def stormlight():
    model.sun(way=(0.66, 0.46, -0.60), energy=2.3, colour="#d6e2ff", angle=0.12)
    model.sky("#8f97cc", 0.56)
