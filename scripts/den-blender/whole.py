"""Is a cut-out piece whole? Paint that reaches a side of its picture is cut
off there in a straight line, which shows as soon as the Lobby moves it (a neon
cat without its chin, half a torch's flame, a lifebuoy's rope)."""
import numpy as np

SEEN = 24  # of 255: fainter than this at the edge, nobody sees the cut


def cut_sides(image):
    """The sides of an RGBA picture that its paint reaches."""
    cover = np.asarray(image)[..., 3]
    sides = {"top": cover[0], "bottom": cover[-1], "left": cover[:, 0], "right": cover[:, -1]}
    return [name for name, line in sides.items() if (line > SEEN).sum() > 1]
