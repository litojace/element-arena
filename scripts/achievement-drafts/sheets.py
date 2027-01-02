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
# The names' strip under the four fighters, at 3x of each screen size.
STRIP = {"667": (240, 660, 1800, 950), "852": (300, 600, 2380, 1000)}
BIG = 2400  # badges.png is 1200 px wide at 2x
sheet("10-badges", "Huy hiệu title trước tên, chỉ ở Sảnh: hai hướng", [
    ("HƯỚNG 1 (đề xuất): mỗi bậc một hình riêng. Cúc gỗ, ốc thép, đá quý, huy chương vàng có nguyệt quế, sao pha lê có cánh. Cuối hàng: dấu sáp Giới hạn (Sáng lập)", ["badges"], (20, 20, BIG, 245)),
    ("Title có thiết kế riêng thì có huy hiệu riêng: viền vẫn nói bậc, hình nói chiến công", ["badges"], (20, 435, BIG, 855)),
    ("Sảnh thật, điện thoại nhỏ 667: Thường, trưởng nhóm đeo Thần thoại, Huyền thoại, Hiếm", ["badge-667-1-ordinary-tiers"]),
    ("Huy hiệu riêng: Huyền thoại, Thần thoại, Sáng lập, Sử thi", ["badge-667-1-ordinary-own"], STRIP["667"]),
    ("HƯỚNG 2: một chiếc khiên lớn dần. Đồng bộ hơn, nhưng ở cỡ thật các bậc khó phân biệt hơn", ["badges"], (20, 1040, BIG, 1270)),
    ("", ["badge-667-2-ordinary-tiers"], STRIP["667"]),
    ("", ["badge-667-2-ordinary-own"], STRIP["667"]),
    ("Tên dài 20 chữ hôm nay: bị cắt cụt và dính vào nhau", ["badge-667-today"], STRIP["667"]),
    ("Sau khi sửa: chỉ tên rút gọn bằng dấu …, huy hiệu và vương miện luôn còn nguyên (667, rồi 852)", ["badge-667-1-long-own"], STRIP["667"]),
    ("", ["badge-852-1-long-tiers"], STRIP["852"]),
    ("iPad và máy tính, cùng những tên dài đó", ["badge-ipad-1-long-own", "badge-desktop-1-long-own"]),
    ("Chơi một mình: dưới tướng không có tên người chơi, nên huy hiệu nằm ở góc ảnh trên thẻ của bạn", ["badge-667-1-alone"], (0, 0, 1000, 480)),
    ("Số title mỗi bậc (Thường, Hiếm, Sử thi, Huyền thoại, Thần thoại):", []),
    ("Hôm nay 148 title: 7, 36, 69, 33, 3 (5%, 24%, 47%, 22%, 2%)", []),
    ("Sau đợt này 215 title, tính cả 6 title xếp hạng: 14, 71, 83, 43, 4 (7%, 33%, 39%, 20%, 2%)", []),
    ("Nên hướng tới: 25%, 35%, 25%, 13%, 2%. Không hạ bậc title nào; title mới sau này chủ yếu là Thường và Hiếm", []),
])
