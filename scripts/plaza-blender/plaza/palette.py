"""The Plaza's colors: one place, so the grass by the pond is the grass by the square."""
import plazakit  # noqa: F401
import numpy as np
from noise import mix, rgb


def to_hex(c):
    return "#" + "".join(f"{round(float(v) * 255):02x}" for v in np.clip(c, 0, 1))


def between(a, b, t):
    """The color `t` of the way from one to another."""
    return to_hex(mix(rgb(a), rgb(b), t))


# Paler than the lawn looks: blades shade one another, and the picture comes
# out as bright as the lawn painted before it.
# Grass from its shade to its light, and where it dries a little.
GRASS_DEEP, GRASS, GRASS_LIT, GRASS_DRY = "#72b55b", "#90cd69", "#bbe67c", "#c9de7e"
SOIL = "#7d6a44"
MOWN_DARK, MOWN_LIT = "#72ad4c", "#92c65c"
# The ball pitch: its stripes, the turf round its lines, the grass the goals'
# feet have worn, and what its halves lean to.
PITCH_DARK, PITCH_LIT, PITCH_ROUND, WORN = "#74b254", "#9ad170", "#5d9c48", "#c3ae70"
TEAM_LEFT, TEAM_RIGHT = "#5ab0ff", "#ff5d6c"
CHALK = "#f8fff4"

# Sand between the stones, and the paths' own stones.
SAND, SAND_DEEP = "#c9b996", "#b5a37c"
COBBLES = ("#d6ccb8", "#cfc6b3", "#dcd2bf", "#c9c2b4", "#d4c9b2", "#cec2ac")

# Paler and grayer than Voltkit and Mossloth, the two champions closest to it
# (plaza-look/stand_out.py).
# The square: limestone, a darker border and kerb, the grout.
PAVERS = ("#ded5c2", "#d3c9b4", "#e3dac8", "#ccc1aa", "#d9cfb9", "#d2c9b8")
BORDER = ("#cabea5", "#c0b49a", "#d1c6ae")
KERB = ("#d8cbb0", "#cfc1a4")
GROUT = "#94825f"
BRASS = "#c79a4a"

# The elements, clockwise from the north, as the game has them.
ELEMENTS = ("#ffd84a", "#ff7a45", "#4fb3ff", "#7fe7ff", "#fff1a8", "#c47dff", "#c8955a", "#8a6bff")

RUBBER, RUBBER_DEEP = "#cc654d", "#b85741"
RUBBER_RUN = "#d67760"   # where feet run
START_DARK = "#33303a"
# The track's edge, the quieter lines between its lanes, its numbers and arrows.
LINE, LANE, MARK = "#f6ebe0", "#e0a28c", "#f9e4d4"
CONCRETE = "#cfcabc"
# The runway: its boards, gilt and carpet, the steel over it.
STAGE_BOARDS, STAGE_GRAIN, STAGE_FRONT = ("#453680", "#473883", "#43347d", "#493a85"), "#3f3077", "#3d3072"
GILT, GILT_LIT, GILT_DEEP = "#f2bc48", "#ffe08c", "#a86f22"
# The star's and its rings' inlay, duller than the edges: champions stand on it.
INLAY_RING, INLAY, INLAY_LIT = "#b08a4c", "#cf9c42", "#e2b964"
CARPET, CARPET_DEEP, CARPET_LIT = "#f26fa9", "#dd5592", "#ff9ec8"
VELVET, VELVET_DEEP = "#6a3f9e", "#4d2c7c"
TRUSS, TRUSS_LIT, SCREEN_RIM = "#737a9c", "#949bbb", "#33344e"
CABINET, CABINET_LIT, GLASS = "#4c5478", "#6b749c", "#080b1c"
BANK = ("#cdc8ba", "#bcb7a8", "#d8d2c3", "#c4bfac")
# The far bank's wall, dry and where the water wets it; the footbridges; the picket fence.
WALL, WET = ("#a9a293", "#9e9788", "#b3ac9d"), ("#7f8272", "#777a6b", "#888a78")
PLANKS = ("#c08a55", "#b98350", "#c99562", "#b47c4b")
FENCE, FENCE_DARK = ("#d9a468", "#c08748"), "#94612f"
ARCH_FLOWERS = ("#ff8fb8", "#ffd65b", "#ffffff", "#c9a3ff")
# Tulips in drifts, each its own color and where the light falls on it.
TULIPS = (("#ff6f9a", "#ffd0de"), ("#ffd65b", "#fff4b8"), ("#ffffff", "#ffe9f2"), ("#c47dff", "#ecd6ff"), ("#ff8a3d", "#ffd2a8"), ("#4fb3ff", "#d3ecff"))
WILD = (("#ffffff", "#fdf6ee"), ("#fff3a6", "#ffe88f"), ("#ffc4dc", "#ffd9e8"), ("#cfe2ff", "#e2edff"), ("#ffb04a", "#ffcf8a"), ("#e0b8ff", "#eed6ff"))
BED_SOIL = "#7a5636"
MOSS = "#7f9a4c"

# What grows, leaf by leaf (plants/): paler than it looks, for leaves shade
# one another. Shade, body, light.
GREENS = {
    "green": ("#4f9d57", "#8fcb5c", "#e2f58c"),
    "deep": ("#3f8f55", "#7fbf58", "#d3ee7e"),
    "fir": ("#4f9468", "#72b178", "#a5d28b"),
    "pine": ("#2f7f58", "#4f9f68", "#8cc47e"),
    "lime": ("#7fb84c", "#bfe063", "#f4f9a4"),
    "willow": ("#a3cf78", "#c1e088", "#e4f3aa"),
    "mint": ("#3f9f86", "#86d6b0", "#dcfbdc"),
    "autumn": ("#f08a3c", "#ffc05c", "#ffeca4"),
    "blossom": ("#ffabb9", "#ffced3", "#fff4ef"),   # a cherry by the pond, where the sky's blue is on it
    "cherry": ("#ffa3c2", "#ffc8da", "#fff3f6"),
}
BARK, BARK_DARK, BIRCH = "#a5744c", "#573722", "#e3dccd"
IRON, IRON_LIT = "#4a4e6e", "#6d7399"
WOOD, WOOD_DARK = "#b98350", "#7c5130"
MARBLE = ("#e9dfcb", "#e2d6bf", "#efe6d5")
FLOWER_MIX, ROSES = ("#ffffff", "#ffd95e", "#ff9cc4", "#c9a3ff"), ("#f2536b", "#ff8fa6", "#e63f5c")
# The pond: sand seen through more and more water, weed on the slope.
POND_SHALLOW, POND_MID, POND_DEEP = "#7fd0cf", "#2f9dbd", "#15688f"
WEED, WEED_LIT = "#3f9a5a", "#8fc76a"
