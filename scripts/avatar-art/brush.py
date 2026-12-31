"""What the avatar painters draw with (paint.py, scenes.py): colors are 0 to 1."""
import cv2
import numpy as np

SIZE = 768  # a picture's side, in pixels
Color = tuple[float, float, float]
Spot = tuple[float, float, float]  # x, y, radius


def blur(a: np.ndarray, sigma: float) -> np.ndarray:
    return cv2.GaussianBlur(a.astype(np.float32), (0, 0), sigma)


def lay(picture: np.ndarray, color, mask: np.ndarray) -> np.ndarray:
    return picture * (1 - mask[..., None]) + np.asarray(color) * mask[..., None]


def lighten(picture: np.ndarray, color: Color, mask: np.ndarray) -> np.ndarray:
    """Light added, never past white."""
    return 1 - (1 - picture) * (1 - np.asarray(color) * mask[..., None])


def grid(shape: tuple[int, int]) -> tuple[np.ndarray, np.ndarray]:
    y, x = np.mgrid[: shape[0], : shape[1]]
    return x.astype(np.float32), y.astype(np.float32)


def disc(shape: tuple[int, int], spot: Spot, soft: float = 1.0) -> np.ndarray:
    x, y = grid(shape)
    return np.clip((spot[2] - np.hypot(x - spot[0], y - spot[1])) / soft + 0.5, 0, 1)


def filled(shape: tuple[int, int], points: np.ndarray) -> np.ndarray:
    """A smooth-edged shape, drawn at four times its size."""
    big = np.zeros((shape[0] * 4, shape[1] * 4), np.uint8)
    cv2.fillPoly(big, [np.round(points * 4).astype(np.int32)], 255)
    return cv2.resize(big, shape[::-1], interpolation=cv2.INTER_AREA) / 255


def clouds(seed: int, cells: int, soft: float) -> np.ndarray:
    """Smooth, uneven patches, about -1 to 1."""
    noise = np.random.default_rng(seed).normal(size=(cells, cells)).astype(np.float32)
    return blur(cv2.resize(noise, (SIZE, SIZE), interpolation=cv2.INTER_CUBIC), soft)
