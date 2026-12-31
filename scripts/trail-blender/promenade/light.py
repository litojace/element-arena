"""The Promenade's two hours. Until its Keeper is beaten the Glare holds it at
noon; then its first evening comes, and the lamps are lit for it."""
import model

NOON = dict(sun=dict(way=(0.66, 0.40, -0.64), energy=2.9, colour="#fff0d6", angle=0.05), sky=("#b4c8f0", 0.56))
DUSK = dict(sun=dict(way=(0.82, 0.36, -0.42), energy=1.75, colour="#ffcf9e", angle=0.12), sky=("#8f9ee8", 0.80))


def shine(noon):
    hour = NOON if noon else DUSK
    model.sun(**hour["sun"])
    model.sky(*hour["sky"])
