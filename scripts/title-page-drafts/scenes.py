"""The stage's two bare floors, cut from the real scenes (scenes.spec.ts).

python3 scripts/title-page-drafts/scenes.py <folder of shots>
"""
import sys
from pathlib import Path
from PIL import Image

SHOTS, HERE = Path(sys.argv[1]), Path(__file__).parent
# CSS px of an 852 by 393 phone; the shots are twice as dense.
CROPS = {
    "fight": ("scene-fight", (300, 234, 560, 392)),
    "lobby": ("scene-lobby", (316, 222, 536, 382)),
    "plaza": ("bare-plaza-0", (452, 85, 780, 220)),
}
for name, (shot, box) in CROPS.items():
    image = Image.open(SHOTS / f"{shot}.png").convert("RGB")
    image.crop(tuple(v * 2 for v in box)).save(HERE / f"floor-{name}.webp", quality=88)
