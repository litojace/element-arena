#!/usr/bin/env python3
"""Make the 4x masters of the hero's paintings (docs/website.md, "Images").

    python3 -m venv /tmp/up && /tmp/up/bin/pip install torch spandrel pillow numpy
    curl -LO https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesr-animevideov3.pth
    /tmp/up/bin/python apps/site/tools/upscale-paintings.py realesr-animevideov3.pth /tmp/masters
    PAINTING_MASTERS=/tmp/masters python3 apps/site/tools/make-images.py gallery

Upscales each of the game's loading paintings (1536 x 1024) 4x on the CPU,
in tiles, with Real-ESRGAN's animevideo-v3 model, an open model run here,
no outside service. Of the models tried (18 Dec: anime-6B, x4plus, x2plus,
animevideo-v3, against the site's EDSR copy) it is the one that sharpens
the outlines and eyes without redrawing the painting: anime-6B flattened the
grass and stone into plastic fills and drew new outlines on the windmill's
sails, x4plus added a grain and doubled thin lines. The masters (about 20 MB
each) stay out of the repo; the site's copies come from them.
"""
import sys
import time
from pathlib import Path

import numpy as np
import torch
from PIL import Image
from spandrel import ModelLoader

ART = Path(__file__).resolve().parents[2] / "client/src/art/loading-art"
TILE = 256  # pixels of the painting per pass, so memory stays small
PAD = 16  # overlap round each tile, so its seams match


def upscale(model: torch.nn.Module, img: np.ndarray, scale: int) -> np.ndarray:
    """One painting (h x w x 3, 0..1) upscaled, tile by tile."""
    h, w, _ = img.shape
    out = np.zeros((h * scale, w * scale, 3), dtype=np.float32)
    t = torch.from_numpy(img).permute(2, 0, 1).unsqueeze(0)
    for y in range(0, h, TILE):
        for x in range(0, w, TILE):
            y0, y1 = max(0, y - PAD), min(h, y + TILE + PAD)
            x0, x1 = max(0, x - PAD), min(w, x + TILE + PAD)
            with torch.inference_mode():
                res = model(t[:, :, y0:y1, x0:x1]).clamp(0, 1)[0].permute(1, 2, 0).numpy()
            cy, cx = (y - y0) * scale, (x - x0) * scale
            th, tw = min(TILE, h - y) * scale, min(TILE, w - x) * scale
            out[y * scale : y * scale + th, x * scale : x * scale + tw] = res[cy : cy + th, cx : cx + tw]
    return out


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    model_path, out_dir = sys.argv[1:]
    desc = ModelLoader().load_from_file(model_path).eval()
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    for src in sorted(ART.glob("startup-art-*.webp")):
        dest = out / f"{src.stem}.png"
        if dest.exists():
            continue
        start = time.time()
        img = np.asarray(Image.open(src).convert("RGB"), dtype=np.float32) / 255
        res = upscale(desc.model, img, desc.scale)
        Image.fromarray((res * 255 + 0.5).clip(0, 255).astype(np.uint8)).save(dest)
        print(f"{dest.name}: {desc.scale}x in {time.time() - start:.0f} s", flush=True)


if __name__ == "__main__":
    main()
