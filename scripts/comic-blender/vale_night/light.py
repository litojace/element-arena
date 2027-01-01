"""The moon, out of the picture to the west, where the day's sun stands: every
shade falls as it does by day."""
import trailkit  # noqa: F401
import bpy
import model


def moonrise():
    """Puts out the day's sun, if a place was built by day, and hangs the moon."""
    for o in [o for o in bpy.context.scene.objects if o.type == "LIGHT" and o.data.type == "SUN"]:
        bpy.data.objects.remove(o)
    model.sun(energy=1.35, colour="#b9c8ff", angle=0.06)
    model.sky("#7384d8", 0.36)
