"""A chosen design's movements: version A's, on a body whose arms hang close under a big round head."""
import numpy as np
from scipy.spatial.transform import Rotation as R

from voltkit import clips as first, shape as first_shape
from voltkit.clips import FPS, Clip, Skeleton

from . import rig

# (version A's value, his) by channel, straight lines between: arms hang nearer his sides, never up into
# his cheeks, his short forearms fold less, and his short legs swing less far under a low belly.
FITTED = {
    ("arm", "down"): ((-92, -10, 31, 48), (-52, -14, 22, 30)),
    ("fore", "bend"): ((0, 52, 116), (0, 26, 84)),
    ("leg", "rx"): ((-60, 60), (-38, 38)),
}


def skeleton(sh):
    """His bones, with each arm turned from where he was sculpted to where version A's rests."""
    rests = first_shape.WRIST - first_shape.SHOULDER

    def aim(m):
        a, b = sh.arm_way * m, rests / np.linalg.norm(rests) * m
        turn = np.cross(a, b)
        return R.from_rotvec(turn / np.linalg.norm(turn) * np.arccos(np.clip(a @ b, -1, 1)))

    return Skeleton(rig.bones(sh), {"R": aim(np.array([1, 1, 1])), "L": aim(rig.MIRROR)})


def _own(c):
    keys = {}
    for channel, ks in c.keys.items():
        bone, what = channel.split(".")
        fit = FITTED.get((bone.rstrip("RL"), what))
        keys[channel] = [(f, float(np.interp(v, *fit))) for f, v in ks] if fit else ks
    return Clip(c.name, c.frames, c.loop, keys)


def clips():
    return [_own(c) for c in first.clips()]


def sampler(body):
    return lambda clip: first.sample(clip, body)
