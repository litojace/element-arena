"""The comic's pictures Trail's End makes: the layer each is, its size in
points, and the WebP quality. A layer `far+mid`
is both in one picture (scenery/paint/vale.ts says what each is)."""

PICTURES = {"vale-far": ("far", (2880, 720), 68), "vale-clouds": ("cumulus", (2880, 360), 80), "vale-mid": ("mid", (2880, 720), 68),
            "vale-near": ("near", (640, 720), 82), "vale-hole": ("hole", (960, 304), 84)}
# A close panel's copies, out of focus: from which, and how far (in the frame's units).
SOFT = {"vale-far-soft": ("vale-far", 14), "vale-mid-soft": ("vale-mid", 9)}
OPAQUE = ("vale-far", "vale-far-soft")
