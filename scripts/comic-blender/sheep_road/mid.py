"""The gate open, the road running through it and away."""
from sheep_gate import mid as gate


def build(camera, look_only=False):
    return gate.build(camera, look_only, ajar=1.35)
