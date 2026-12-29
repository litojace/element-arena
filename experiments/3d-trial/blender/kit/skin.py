"""Which bones a skin follows, for any body made of limbs."""
import numpy as np

from .paint import step


def limb(tags, *points, radii):
    """Segments along a limb: (bone, from, to, how thick) between each two points."""
    return [(b, np.array(points[i]), np.array(points[i + 1]), r) for i, (b, r) in enumerate(zip(tags, radii))]


def by_distance(V, segments, put):
    """Each vertex to the bones it is nearest to, for how thick each of them is. A bone whose name ends in R or L
    leaves the other side alone."""
    for b, p, q, r in segments:
        ab = q - p
        t = np.clip((V - p) @ ab / (ab @ ab), 0, 1)
        d = np.linalg.norm(V - p - t[:, None] * ab, axis=1) / r
        away = 1.0 if b[-1] not in "RL" or b[:4] == "tail" else step(-0.02, 0.03, V[:, 0] * (1 if b[-1] == "R" else -1))
        put(b, np.maximum(d, 0.25) ** -9 * away + 1e-12)


def soften(part, W, rounds):
    """Each vertex leaning towards its neighbours, so shoulders and hips fold without a pinch."""
    from scipy.sparse import coo_matrix, diags

    edges = np.array([(q[i], q[(i + 1) % len(q)]) for q in part.F for i in range(len(q))])
    i, j = np.concatenate([edges, edges[:, ::-1]]).T
    A = coo_matrix((np.ones(len(i)), (i, j)), shape=(len(part.V),) * 2).tocsr()
    A = diags(1 / np.maximum(np.asarray(A.sum(axis=1)).ravel(), 1)) @ A
    for _ in range(rounds):
        W = 0.4 * W + 0.6 * (A @ W)
    return W
