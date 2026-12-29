"""What each part is made of, for light and for the texture."""

# How a part answers light: (gloss 0..1, outline width 0..1).
FINISH = {
    "head": (0.0, 1), "body": (0.0, 1), "strap": (0.12, 0.8), "collar": (0.08, 0.9), "kerchief": (0.08, 0.8), "kerchiefBack": (0.08, 0.8),
    "bolt": (0.85, 0.55), "buckle": (0.8, 0.6), "buckleGem": (0.9, 0), "wingR": (0.25, 0.75), "wingL": (0.25, 0.75), "cap": (0.85, 0.7),
    "orb": (1.0, 0.55), "nose": (0.9, 0), "bridge": (0.8, 0.5), "rimR": (0.85, 0.8), "rimL": (0.85, 0.8), "glassR": (1.0, 0), "glassL": (1.0, 0),
}
CLOSE = {"rimR": 1.3, "rimL": 1.3, "glassR": 1.5, "glassL": 1.5, "bolt": 1.7, "buckle": 1.3, "buckleGem": 1.4, "head": 1.15}


def of(name):
    return FINISH[name]
