"""Paints over one rendered picture of the Plaza: the courts' own painter
(court-blender/paint_court.py), with the Plaza's air (plaza/air.py).

  python paint_plaza.py <work folder> <name>   ->  <work>/<name>.png
"""
import sys

import plazakit  # noqa: F401
import paint_court

if __name__ == "__main__":
    paint_court.main(*sys.argv[1:3])
