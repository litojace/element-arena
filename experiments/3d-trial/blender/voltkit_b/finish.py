"""What each part is made of, for light and for the texture."""

# By the first letters of a part's name: (gloss 0..1, outline width 0..1). A gloss
# below nothing is a thin skin, and says how much light comes through it.
FINISH = {
    "head": (0.0, 1), "ear": (0.0, 1), "body": (0.0, 1), "locks": (0.0, 0.8), "brows": (0.0, 0.3), "nose": (0.85, 0),
    "pad": (0.3, 0.7), "rim": (0.9, 0.5), "glass": (1.0, 0), "screw": (0.8, 0), "bridge": (0.85, 0.4), "strap": (0.12, 0.7),
    "buckleGem": (0.9, 0), "buckle": (0.85, 0.5), "collar": (0.0, 0.8), "kerchief": (0.0, 0.7), "streamer": (-0.35, 0.7),
    "bolt": (0.9, 0.5), "membrane": (-1.0, 0.6), "rib": (0.15, 0.6), "cap": (0.9, 0.6), "orb": (1.0, 0.3),
}
CLOSE = {"head": 1.35, "earR": 1.1, "earL": 1.1, "locksHead": 0.8, "locksBody": 0.7, "bolt": 1.5, "buckleGem": 1.4, "nose": 1.6, "brows": 0.8,
         **{f"{n}{s}": k for n, k in (("rim", 1.2), ("glass", 1.5), ("pad", 1.0), ("membrane", 0.85)) for s in "RL"}}


def of(name):
    for start, feel in FINISH.items():
        if name.startswith(start):
            return feel
    raise KeyError(f"voltkit_b finish: nothing says what {name} is made of")
