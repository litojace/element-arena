"""The Peaks at the end of the day: a low gold sun from the west, violet
shade."""
import model


def sundown():
    model.sun(way=(0.80, 0.42, -0.50), energy=3.4, colour="#ffc48a", angle=0.05)
    model.sky("#a294e4", 0.62)
