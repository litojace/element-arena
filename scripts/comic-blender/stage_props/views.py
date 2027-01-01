"""The things that stand in chapter 1's scenes by themselves. Each fills its
own window of the comic's frame, at a champion's scale (WINDOWS)."""
from panel_camera import PanelCamera

PANEL = PanelCamera()
VIEWS = {"panel": PANEL}
# x0, x1, row0, row1: the picture's part of the frame, in units.
WINDOWS = {
    "pillar": (1665, 1965, 64, 824),
    "boulder": (1450, 2150, 386, 746),
    "dummy": (1632, 1968, 262, 758),
    "column_top": (1040, 2560, 320, 832),
    # So that the stone starts where the horns press (the game's arena-pillar.ts).
    "arena_pillar": (752, 2192, 157, 747),
    "door": (0, 520, 0, 900),
}
