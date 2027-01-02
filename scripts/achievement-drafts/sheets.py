"""The drafts' pictures on captioned sheets, one column, readable on a phone.

python3 scripts/achievement-drafts/sheets.py <folder of shots> docs/achievements-2-0 [name]

With a name, only the sheets whose name starts with it.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

SHOTS, OUT = Path(sys.argv[1]), Path(sys.argv[2])
ONLY = sys.argv[3] if len(sys.argv) > 3 else ""
WIDTH, GAP, INK, CREAM = 1200, 18, "#141417", "#f6ecd9"
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def words(text, size, color=CREAM):
    """One block of text, wrapped to the sheet's width."""
    font = ImageFont.truetype(FONT, size)
    lines, line = [], ""
    for word in text.split():
        longer = f"{line} {word}".strip()
        if font.getlength(longer) > WIDTH - 40:
            lines.append(line)
            line = word
        else:
            line = longer
    lines.append(line)
    step = int(size * 1.4)
    block = Image.new("RGB", (WIDTH, step * len(lines) + 14), INK)
    draw = ImageDraw.Draw(block)
    for i, text_line in enumerate(lines):
        draw.text((20, 7 + i * step), text_line, font=font, fill=color)
    return block


def picture(name, crop=None):
    image = Image.open(SHOTS / f"{name}.png").convert("RGB")
    return image.crop(crop) if crop else image


def row(names, crop=None):
    """Pictures side by side, sharing the sheet's width."""
    each = (WIDTH - GAP * (len(names) - 1)) // len(names)
    shots = []
    for name in names:
        image = picture(name, crop)
        shots.append(image.resize((each, image.height * each // image.width), Image.LANCZOS))
    line = Image.new("RGB", (WIDTH, max(i.height for i in shots)), INK)
    for i, image in enumerate(shots):
        line.paste(image, (i * (each + GAP), 0))
    return line


def sheet(name, title, parts):
    if not name.startswith(ONLY):
        return
    blocks = [words(title, 40, "#ffd45c")]
    for caption, names, *crop in parts:
        if caption:
            blocks.append(words(caption, 28))
        if names:
            blocks.append(row(names, *crop))
    image = Image.new("RGB", (WIDTH, sum(b.height + GAP for b in blocks)), INK)
    y = 0
    for block in blocks:
        image.paste(block, (0, y))
        y += block.height + GAP
    OUT.mkdir(parents=True, exist_ok=True)
    image.save(OUT / f"{name}.webp", quality=86)
    print(OUT / f"{name}.webp", image.size)


TIERS = ["Thường", "Hiếm", "Sử thi", "Huyền thoại", "Thần thoại"]

sheet("1-tab-a", "Tab Thành tích, hướng A: khu bên trái, danh sách bên phải (đề xuất)", [
    ("Tất cả: cái nào nhận được quà thì lên đầu, có nút Nhận hết", ["tab-852-A1-all"]),
    ("Khu Raid, xếp từ dễ tới khó, hiện mặt từng boss đã hạ", ["tab-852-A2-raids"]),
    ("Khu Đấu trường sau khi đã nhận hết", ["tab-852-A3-claimed"]),
    ("Kệ quà: 5 mốc 10, 25, 45, 70, 90 huy chương, mỗi mốc có title mới", ["tab-852-A4-gifts"]),
])
sheet("2-tab-b", "Tab Thành tích, hướng B: kệ trưng huy chương", [
    ("Điện thoại: đẹp nhưng mỗi lần chỉ thấy một kệ", ["tab-852-B1-all"]),
    ("Bấm vào một huy chương thì mục tiêu và quà hiện ở dưới", ["tab-852-B2-picked"]),
    ("iPad", ["tab-ipad-B1-all"]),
])
sheet("3-tab-sizes", "Hướng A trên các cỡ màn hình", [
    ("Điện thoại nhỏ 667, tiếng Việt", ["tab-667-A1-all"]),
    ("Điện thoại nhỏ 667, tiếng Tây Ban Nha", ["tab-667es-A3-claimed"]),
    ("iPad", ["tab-ipad-A1-all"]),
    ("Máy tính", ["tab-desktop-A1-all"]),
    ("Hồ sơ: danh sách cũ (trên) gọn lại thành một dòng (dưới)", ["profile-list-today"]),
    ("", ["profile-link"]),
])
sheet("4-titles", "Title theo bậc: hiện tại | hướng 1 chữ đúc (đề xuất) | hướng 2 huy hiệu", [
    ("Từ trên xuống: " + ", ".join(TIERS) + ", Sáng lập (giữ nguyên tim)", ["titles"], (0, 0, 2640, 760)),
    ("Cỡ nhỏ thật trong trận, trên nền sáng", ["titles"], (0, 760, 2640, 1520)),
])
for d, name in [(1, "chữ đúc (đề xuất)"), (2, "huy hiệu")]:
    sheet(f"{4 + d}-titles-{d}-places", f"Title hướng {d}, {name}: trong game", [
        ("Sảnh: bậc Thần thoại (mới, trên đầu tướng)", [f"place-lobby-{d}-852-M"]),
        ("Sảnh: bậc Thường và Huyền thoại", [f"place-lobby-{d}-852-C", f"place-lobby-{d}-852-L"]),
        ("Hồ sơ: Huyền thoại và Thần thoại", [f"place-profile-{d}-852-L", f"place-profile-{d}-852-M"], (190, 150, 900, 786)),
        ("Trước trận (mới)" + ("" if d == 1 else ": thẻ hẹp không đủ chỗ cho huy hiệu, phải dùng chữ của hướng 1"), [f"place-cards-{d}-852"]),
        ("Trong trận, bốn người", [f"place-fight-{d}-852"]),
        ("Kết quả (mới)", [f"place-results-{d}-852-M"]),
    ])
sheet("7-medals", "Huy chương: năm bậc, năm hình khác nhau", [
    ("Trên: Thường, Hiếm, Sử thi, Huyền thoại, Thần thoại. Dưới: cỡ thật, tám khu", ["medals"], (0, 0, 1100, 540)),
])
sheet("8-gifts", "Bốn món quà để đeo: phác thảo, chưa phải bản cuối", [
    ("Mốc 25, Hiếm: khung Kệ Cúp", ["gift-frame"]),
    ("Mốc 45, Sử thi: màn ra sân Bục Vinh Quang", ["gift-podium"]),
    ("Mốc 70, Huyền thoại: hào quang Đai Vô Địch", ["gift-belt"]),
    ("Mốc 90, Thần thoại: màn ăn mừng Tượng Vàng, tượng của chính tướng bạn đang chơi", ["gift-hall"]),
])
# The names and titles under the four fighters, at 3x of a 667 px screen.
ROW, ROW_TODAY = (210, 560, 1770, 950), (210, 620, 1770, 1010)
PLATE = (420, 780, 2001, 1125)
sheet("10-lobby-titles", "Title trong Sảnh: dưới tên, huy hiệu ở hai đầu, chữ đẹp dần theo bậc", [
    ("HÔM NAY, từng bậc (trên xuống): Thường, Hiếm, Sử thi, Huyền thoại, Thần thoại. Cột trái phóng to, ba cột phải là cỡ thật trên nền sáng, tối, xanh", ["tf-vi-tiers-0"]),
    ("BỘ CHỮ 1: Sử thi Coiny, Huyền thoại Alfa Slab, Thần thoại Fraunces", ["tf-vi-tiers-1"]),
    ("BỘ CHỮ 2 (đề xuất): Sử thi Bungee, Huyền thoại Calistoga, Thần thoại Sansita", ["tf-vi-tiers-2"]),
    ("TRONG SẢNH, điện thoại nhỏ 667. Hôm nay: không có title, viền dày", ["lt-667-vi-tiers-today"], ROW_TODAY),
    ("Bộ 1. Khiên màu trước tên chỉ giữ chỗ cho huy hiệu xếp hạng", ["lt-667-vi-tiers-f1"], ROW),
    ("Bộ 2", ["lt-667-vi-tiers-f2"], ROW),
    ("Bộ 2, cả màn hình", ["lt-667-vi-ordinary-f2"]),
    ("Khó nhất: bốn title dài nhất, tên 20 chữ. Bộ 1 phải thu chữ còn 8,6 px; bộ 2 giữ đủ 10 px. Chỉ tên được rút gọn", ["lt-667-vi-long-f1"], ROW),
    ("", ["lt-667-vi-long-f2"], ROW),
    ("Tiếng Tây Ban Nha, bộ 2. Bộ 1 quá rộng ở cỡ này, bốn title dài nhất không đủ chỗ", ["lt-667-es-long-f2"], ROW),
    ("Chơi một mình, HÔM NAY", ["lt-667-vi-alone-today"], PLATE),
    ("Chơi một mình, MỚI: biểu tượng hệ lên bảng tên tướng, title ở dưới, huy hiệu xếp hạng lên thẻ của bạn", ["lt-667-vi-alone-f2-ordinary"]),
    ("Điện thoại 852", ["lt-852-vi-tiers-f2"]),
    ("Máy tính, phóng to hàng bốn người", ["lt-desktop-vi-tiers-f2"], (400, 1900, 3100, 2560)),
    ("21 title có thiết kế riêng, mỗi title một tông màu từ nhạt tới đậm. Bộ 1, rồi bộ 2", ["tf-vi-designs-1"]),
    ("", ["tf-vi-designs-2"]),
])
sheet("11-frames", "Mười một khung mới: mốc huy chương và quà hoàn thành từng khu", [
    ("Cỡ lớn và cỡ thật. Đã vẽ xong nhưng chưa ở trong game", ["frames"]),
])
