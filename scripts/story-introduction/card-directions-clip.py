"""Lays the directions' frames side by side as one clip (labels in Vietnamese):
    python3 card-directions-clip.py <shots folder> <out.mp4>
"""
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw

from sheets import GAP, GREEN, INK, font

COLUMNS = [("now", "Bây giờ"), ("a", "A · Tranh cảnh"), ("b", "B · Cuốn truyện"),
           ("c", "C · Đêm 7 ngọn đèn"), ("d", "D · Huy hiệu"), ("cx1.3", "C lớn hơn 1,3 lần")]
FPS, LABEL = 20, 48


def main(shots: Path, out: Path):
    folders = [(shots / f"clip-{d}", name) for d, name in COLUMNS]
    count = min(len(list(f.glob("*.png"))) for f, _ in folders)
    w, h = Image.open(folders[0][0] / "000.png").size
    size = (3 * (w + GAP) + GAP, 2 * (h + LABEL + GAP) + GAP)
    size = tuple(n + n % 2 for n in size)
    with tempfile.TemporaryDirectory() as frames:
        for i in range(count):
            page = Image.new("RGB", size, INK)
            draw = ImageDraw.Draw(page)
            for n, (folder, name) in enumerate(folders):
                x, y = GAP + (n % 3) * (w + GAP), GAP + (n // 3) * (h + LABEL + GAP)
                draw.text((x, y + 6), name, font=font(26), fill=GREEN)
                page.paste(Image.open(folder / f"{i:03}.png").convert("RGB"), (x, y + LABEL))
            page.save(f"{frames}/{i:03}.png")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", f"{frames}/%03d.png",
                        "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out)], check=True)
    print(out, size, count / FPS, "s")


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
