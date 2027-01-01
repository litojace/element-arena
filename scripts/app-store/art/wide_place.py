"""A comic's place seen past its own frame: more sky than a panel shows, for
a headline. The comic's render.py with the camera the welcome ship already
has for that (welcome-blender/measure.py); its own files stay as they are.

  python wide_place.py <render.py's arguments>
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
KITS = [os.path.normpath(os.path.join(HERE, "..", "..", kit)) for kit in ("comic-blender", "welcome-blender")]
sys.path[:0] = KITS
os.chdir(KITS[0])

import measure  # noqa: E402
import panel_camera  # noqa: E402
import render  # noqa: E402

panel_camera.PanelCamera.set_up = measure.DeckCamera.set_up

if __name__ == "__main__":
    render.main()
