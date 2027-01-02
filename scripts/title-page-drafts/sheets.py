"""The drafts' pictures on captioned sheets, one column, readable on a phone.

python3 scripts/title-page-drafts/sheets.py <folder of shots> docs/titles-page-2-0
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

SHOTS, OUT = Path(sys.argv[1]), Path(sys.argv[2])
WIDTH, GAP, INK, CREAM, GOLD = 1200, 18, "#141417", "#f6ecd9", "#ffd45c"
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
# The stage and one row at 667, in the shots' own pixels (two a CSS px).
STAGE, ROWS = (896, 228, 1302, 714), (436, 228, 896, 714)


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


def row(names, crop=None):
    """Pictures side by side, sharing the sheet's width."""
    each = (WIDTH - GAP * (len(names) - 1)) // len(names)
    shots = []
    for name in names:
        image = Image.open(SHOTS / f"{name}.png").convert("RGB")
        image = image.crop(crop) if crop else image
        shots.append(image.resize((each, image.height * each // image.width), Image.LANCZOS))
    line = Image.new("RGB", (WIDTH, max(i.height for i in shots)), INK)
    for i, image in enumerate(shots):
        line.paste(image, (i * (each + GAP), 0))
    return line


def sheet(name, title, parts):
    blocks = [words(title, 40, GOLD)]
    for caption, names, *crop in parts:
        blocks += [words(caption, 28), row(names, *crop)]
    image = Image.new("RGB", (WIDTH, sum(b.height + GAP for b in blocks)), INK)
    y = 0
    for block in blocks:
        image.paste(block, (0, y))
        y += block.height + GAP
    OUT.mkdir(parents=True, exist_ok=True)
    image.save(OUT / f"{name}.webp", quality=86)
    print(OUT / f"{name}.webp", image.size)


sheet("1-today-a-b", "Trang Danh hiệu: hiện tại và hai hướng mới", [
    ("Hiện tại, điện thoại nhỏ", ["today"]),
    ("Hướng A (đề xuất): loại bên trái, danh sách ở giữa, bên phải là tướng của bạn đang đeo thử", ["667-A1-mine"]),
    ("Hướng B: tường huy hiệu, danh hiệu đang chọn nằm ở dưới", ["667-B1-mine"]),
])
sheet("2-direction-a", "Hướng A (đề xuất): từng trường hợp, điện thoại nhỏ 667", [
    ("Mở ra là \"Của tôi\", cái mới nhận nằm đầu. Huy hiệu đứng ở hai đầu danh hiệu, đúng như lúc đeo. Chạm một cái để xem, chạm Đeo là xong", ["667-A1-mine"]),
    ("Đang đeo: có dấu tích trong danh sách, chữ \"Tháo ra\" nằm nhỏ kế bên", ["667-A2-worn"]),
    ("Sắp đạt: gần xong nhất nằm đầu, thanh dưới mỗi hàng là tiến độ", ["667-A3-near"]),
    ("Huy hiệu riêng: lọc ra các danh hiệu có huy hiệu riêng, chưa có vẫn thấy rõ", ["667-A4-badges"]),
    ("Chạm vào hình: xem lớn trong trận, ở Plaza và ở Sảnh (danh hiệu nằm dưới tên)", ["667-A5-try"]),
    ("Bí mật: huy hiệu bị che, chỉ có gợi ý", ["667-A6-secret"]),
    ("Giới hạn, đã ngừng phát: nói rõ, không có nút", ["667-A7-ended"]),
    ("Người mới, chưa có cái nào: chỉ ba danh hiệu dễ lấy nhất", ["667-A8-newcomer"]),
])
sheet("3-direction-b", "Hướng B: tường huy hiệu, điện thoại nhỏ 667", [
    ("Ô nhỏ chỉ có một huy hiệu: mỗi lần thấy vài cái và không thấy danh hiệu lúc đeo ra sao", ["667-B2-raid"]),
    ("Sắp đạt: danh hiệu cùng bậc có cùng huy hiệu nên khó phân biệt", ["667-B3-near"]),
    ("iPad", ["ipad-B1-mine"]),
])
sheet("4-sizes", "Hướng A trên các cỡ màn hình", [
    ("iPhone có Dynamic Island, 852", ["852-A1-mine"]),
    ("Điện thoại nhỏ 667, tiếng Tây Ban Nha, tên dài", ["667es-A4-badges"]),
    ("iPad", ["ipad-A1-mine"]),
    ("Máy tính", ["desktop-A4-badges"]),
])
sheet("5-close", "Nhìn gần: hàng danh hiệu và chỗ đeo thử", [
    ("Đã có", ["667-A1-mine", "667-A2-worn"], ROWS),
    ("Chưa có: mờ đi, vẫn đọc được", ["667-A4-badges", "667-A3-near"], ROWS),
    ("Đeo thử: Truyền kỳ, Sử thi, Thần thoại", ["667-A1-mine", "667-A2-worn", "667-A4-badges"], STAGE),
])
