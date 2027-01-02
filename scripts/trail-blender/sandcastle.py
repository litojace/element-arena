"""Opens the kit Crabalot's sandcastle kingdom is built with (scripts/
court-blender/raid_lagoon) to the trail maps and the comic, so that his court
is the one players fight in wherever it shows, and puts a place of ours in its
numbers: its walls and towers take px."""
import os
import sys

sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "court-blender"))
import courtkit  # noqa: E402,F401
from game_view import DOWN, UNIT, UP  # noqa: E402


def px(x, y):
    """A spot on our ground, as its plans write it."""
    return x * UNIT, -y * DOWN


def high(z):
    return z * UP
