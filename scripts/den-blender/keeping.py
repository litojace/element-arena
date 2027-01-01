"""Which of a scene's things belong to which picture."""
import comickit  # noqa: F401
import bpy


def kept(*builds):
    """What these build, in one list."""
    before = set(bpy.data.objects)
    for build in builds:
        build()
    return [o for o in set(bpy.data.objects) - before if o.type == "MESH"]
