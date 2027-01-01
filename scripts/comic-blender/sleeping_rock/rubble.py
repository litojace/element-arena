"""What is left of it round Terradon's feet once it has come off: broken
stones, the moss still on some, none before its feet."""
import trailkit  # noqa: F401
import kit
import model
from kinds import THING
from mathutils import Vector

from .stone import material
from .views import AWAY, MIDDLE

# Where each lies from the stone's middle (across, toward us) and its size.
STONES = [(-0.455, 0.06, 0.092), (-0.555, 0.17, 0.058), (-0.405, 0.27, 0.046), (-0.515, 0.38, 0.032),
          (0.440, 0.10, 0.084), (0.545, 0.03, 0.064), (0.395, 0.33, 0.042), (0.525, 0.27, 0.050), (0.585, 0.36, 0.026)]


def broken(s, size):
    """A lump with flat, broken sides, lying on its flattest."""
    r = s.rnd
    cuts = [(Vector((r.uniform(-1, 1), r.uniform(-1, 0.2), r.uniform(-0.2, 1))).normalized(), r.uniform(0.62, 0.82)) for _ in range(7)]
    mesh = s.mesh()
    for v in mesh.vertices:
        for to, off in cuts:
            over = v.co.dot(to) - off
            if over > 0:
                v.co -= to * over
        v.co = Vector((v.co.x * 1.15, v.co.y, max(v.co.z * 0.78, -0.42) + 0.42)) * size
    return mesh


def build(camera, look_only=False):
    x0, y0 = camera.spot(MIDDLE, AWAY)
    for i, (across, near, size) in enumerate(STONES):
        s = kit.Shape(f"broken-{i}", i)
        s.use(material())
        s.ball((0, 0, 0), 1, (1, 1, 1), 5, 0.06)
        kit.stand(broken(s, size), (x0 + across, y0 - near, 0), index=THING)
    model.sun()
    model.sky()
    return camera
