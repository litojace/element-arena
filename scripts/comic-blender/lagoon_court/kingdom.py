"""Opens the kit Crabalot's sandcastle kingdom is built with (scripts/
court-blender/raid_lagoon), so that the story's court is the one players fight
in, and puts a place of ours in its numbers: its walls and towers take px."""
import os
import sys

import trailkit  # noqa: F401

sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "court-blender"))
import courtkit  # noqa: E402,F401
from game_view import DOWN, UNIT, UP  # noqa: E402


def px(x, y):
    """A spot on our ground, as its plans write it."""
    return x * UNIT, -y * DOWN


def high(z):
    return z * UP
