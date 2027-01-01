"""Where a tree's two pictures meet: px over its foot, and how the crown's
picture lets go of the trunk without a line across it."""
import numpy as np

HOLD = 10    # px the game sets a crown's anchor under its trunk's top (gfx.ts drawTree)
OVER = 7     # px the crown's wood runs on down over the trunk
FADE = 5     # px of those in which it gives way to the trunk
BACK = 3.6   # px the whole tree stands behind its foot line


def join(tall):
    """Where the trunk's own picture ends."""
    return tall - 14


def let_go(cover, foot, middle, per_px):
    """A crown picture's cover with the end of its wood faded out. `foot` and
    `middle` are its anchor's row and column."""
    end = (foot - (join(0) - OVER + HOLD) - BACK) * per_px
    rows = np.arange(cover.shape[0])[:, None]
    cols = np.abs(np.arange(cover.shape[1])[None] - middle * per_px)
    fade = np.clip((end - rows) / (FADE * per_px), 0, 1)
    wood = np.clip((15 * per_px - cols) / per_px, 0, 1)
    return cover * (1 - wood * (1 - fade))
