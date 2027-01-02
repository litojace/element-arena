"""The painter's own eye (scenery/paint/rail-close.ts): 0.44 m over the
stones, right by the left rail, through a wide lens. A meter is METER units,
so the kit's steel and timber keep their grain; the rails run off to VANISH."""
from panel_camera import PanelCamera

METER = 2.4
PANEL = PanelCamera(eye=0.44 * METER, focal=1000.0, horizon=530.0)
VIEWS = {"panel": PANEL}
VANISH = 1944
LEAN = (VANISH - 1800) / PANEL.focal                        # how far the line runs to the right as it goes away


def leaning(mesh):
    """A thing built straight ahead, laid along the line."""
    for v in mesh.vertices:
        v.co.x += LEAN * v.co.y
    return mesh
