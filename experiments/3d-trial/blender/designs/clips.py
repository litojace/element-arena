"""A chosen design's movements: version A's, on a body whose arms hang close under a big round head."""
import numpy as np
from scipy.spatial.transform import Rotation as R

from voltkit import clips as first, shape as first_shape
from voltkit.clips import FPS, Clip, Skeleton

from . import rig, stance

# (version A's value, his) by channel, straight lines between: arms hang nearer his sides, never up into
# his cheeks, his short forearms fold less but never lock straight, his short legs swing less far under a low
# belly, and he never bends so deep that his chin meets the ground.
GAZE = 13
FITTED = {
    ("arm", "down"): ((-92, -10, 31, 48), (-52, -14, 22, 30)),
    ("fore", "bend"): ((0, 52, 116), (15, 32, 84)),
    ("leg", "rx"): ((-60, 60), (-38, 38)),
    ("hips", "z"): ((-0.07, 0, 0.1), (-0.04, 0, 0.1)),
    ("chest", "rx"): ((-20, 0, 12, 26), (-12, 0, 11, 13)),
    ("hips", "rx"): ((-13, 0, 10, 18), (-10, 0, 9, 11)),
}


def skeleton(sh):
    """His bones, with each arm turned from where he was sculpted to where version A's rests."""
    rests = first_shape.WRIST - first_shape.SHOULDER

    def aim(m):
        a, b = sh.arm_way * m, rests / np.linalg.norm(rests) * m
        turn = np.cross(a, b)
        return R.from_rotvec(turn / np.linalg.norm(turn) * np.arccos(np.clip(a @ b, -1, 1)))

    return Skeleton(rig.bones(sh), {"R": aim(np.array([1, 1, 1])), "L": aim(rig.MIRROR)}, GAZE, on_ground=True)


def _own(c):
    keys = {}
    for channel, ks in c.keys.items():
        bone, what = channel.split(".")
        fit = FITTED.get((bone.rstrip("RL"), what))
        keys[channel] = [(f, float(np.interp(v, *fit))) for f, v in ks] if fit else ks
    return Clip(c.name, c.frames, c.loop, keys)


def clips():
    return [_own(c) for c in first.clips()]


def sampler(body, sh):
    """A clip's frames on his bones; one with toes also stands and pushes off on them."""
    if "toesR" not in body.bones:
        return lambda clip: first.sample(clip, body)
    return lambda clip: stance.plant(first.sample(clip, body), sh, body.bones)
