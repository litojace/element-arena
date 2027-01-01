"""Who is still up at night: the farms' windows and the mill's, lit. Each pane
lies on its house's dark one (trails_end/things.py)."""
import trailkit  # noqa: F401
import kit
import things

GLOW = ("#ffc566", 1.2)


def farm_window(seed=1):
    s = kit.Shape("farm-window", seed)
    s.use(things.lantern_glass(*GLOW)).box((0.19, -0.294, 0.24), (0.15, 0.010, 0.17), 0.001)
    return s.mesh()


def mill_window(seed=1):
    s = kit.Shape("mill-window", seed)
    s.use(things.lantern_glass(*GLOW)).box((0, -0.349, 0.60), (0.075, 0.010, 0.10), 0.001)
    return s.mesh()
