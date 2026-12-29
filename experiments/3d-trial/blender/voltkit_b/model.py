"""All of version B's parts, in the order they are painted."""
from kit import mesh
from kit.sdf import vec
from . import coat, gear, shape

face = gear.face


def parts():
    return [
        mesh.sculpt("head", shape.face_form, vec(-0.4, -0.42, 0.72), vec(0.4, 0.42, 1.36), 3600, 0.011),
        shape.ear(1),
        shape.ear(-1),
        mesh.sculpt("body", shape.body, vec(-0.46, -0.3, -0.02), vec(0.46, 0.75, 1.04), 6000, 0.011),
        coat.on_head(),
        coat.on_body(),
        coat.brows(),
        *gear.parts(),
    ]
