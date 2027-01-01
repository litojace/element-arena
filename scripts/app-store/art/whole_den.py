"""A Lobby den's whole room rendered as den-blender/render.py does, without
what the Lobby shows only through its own small picture: drawn whole, it
lies over the wall round it.

  cd scripts/den-blender && python ../app-store/art/whole_den.py <work> <den> --look=... [...]
"""
import importlib
import os
import runpy
import sys

# A den, the module that makes it, and its function.
CUT_BY_ITS_PICTURE = {"space": [("space.outside", "clouds")]}


def main():
    sys.path.insert(0, os.getcwd())
    for module, makes in CUT_BY_ITS_PICTURE.get(sys.argv[2], []):
        setattr(importlib.import_module(module), makes, lambda: None)
    sys.argv[0] = "render.py"
    runpy.run_path("render.py", run_name="__main__")


if __name__ == "__main__":
    main()
