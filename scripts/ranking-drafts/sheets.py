"""The drafts' pictures on captioned sheets, one column, readable on a phone.

python3 scripts/ranking-drafts/sheets.py <folder of shots> docs/rankings-2-0
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

SHOTS, OUT = Path(sys.argv[1]), Path(sys.argv[2])
WIDTH, GAP, INK, CREAM, GOLD = 1200, 18, "#141417", "#f6ecd9", "#ffd45c"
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
    image = image.crop(crop) if crop else image
    return image.resize((WIDTH, image.height * WIDTH // image.width), Image.LANCZOS)


def sheet(name, title, parts):
    blocks = [words(title, 40, GOLD)]
    for caption, shot, *crop in parts:
        blocks += [words(caption, 28), picture(shot, *crop)]
    image = Image.new("RGB", (WIDTH, sum(b.height + GAP for b in blocks)), INK)
    y = 0
    for block in blocks:
        image.paste(block, (0, y))
        y += block.height + GAP
    OUT.mkdir(parents=True, exist_ok=True)
    image.save(OUT / f"{name}.webp", quality=86)
    print(OUT / f"{name}.webp", image.size)


sheet("1-a-week", "Hướng A (đề xuất): chọn loại bên trái, bảng bên phải. Người chơi trong hình là ví dụ", [
    ("Của tôi: mở Xếp hạng là thấy ngay mình đang ở bậc nào của từng loại", "852-A1-mine"),
    ("Tuần này: mỗi ngày tối đa 5 sao, tính 5 ngày tốt nhất, thứ Hai làm lại từ đầu", "852-A2-week"),
    ("So với bạn bè: dòng của mình màu kem, nói còn thiếu bao nhiêu để bắt kịp người trên", "852-A3-week-friends"),
    ("Mọi người: dòng của mình luôn dính trong khung. Chỉ nửa trên có số hạng, không ai bị ghi hạng chót", "852-A4-week-everyone"),
    ("Chưa đủ 10 người thì bảng Mọi người chưa mở, và nói nhẹ nhàng", "852-A5-week-closed"),
])
sheet("2-a-boards", "Hướng A: các loại xếp hạng khác", [
    ("Raid: 3 sao mỗi boss, một mình và theo nhóm, kèm thời gian nhanh nhất của mình", "852-A6-raids"),
    ("Tướng: viền Đồng, Bạc, Vàng, Pha lê là bậc thành thạo đang có sẵn trong game", "852-A7-champions"),
    ("Đấu hạng: giữ nguyên như hiện tại, chỉ dời vào đây", "852-A8-pvp"),
    ("Spire: tám bậc là tám danh hiệu Spire đang có", "852-A9-spire"),
    ("Spire, Đua tuần: ai qua thử thách tuần nhanh nhất", "852-A10-race"),
    ("Cùng bạn bè và Tử tế: Tử tế chỉ leo bậc, không có bảng so hơn thua", "852-A11-together"),
])
sheet("3-b", "Hướng B: bức tường huy hiệu", [
    ("Mở ra là thấy huy hiệu thật to, kèm hạng của mình trong bạn bè", "852-B1-wall"),
    ("Bấm vào một huy hiệu thì mở bảng có bục ba người đầu. Muốn qua loại khác phải quay lại", "852-B2-week"),
    ("iPad", "ipad-B1-wall"),
])
sheet("4-a-sizes", "Hướng A trên các cỡ màn hình", [
    ("Điện thoại nhỏ 667, tiếng Việt", "667-A1-mine"),
    ("Kéo xuống cuối: hàng cuối hiện trọn vẹn", "667-A1-mine-end"),
    ("Điện thoại nhỏ 667, tiếng Việt", "667-A2-week"),
    ("Điện thoại nhỏ 667, tiếng Tây Ban Nha", "667es-A9-spire"),
    ("iPad", "ipad-A6-raids"),
    ("Máy tính", "desktop-A1-mine"),
])
sheet("5-badges", "Huy hiệu mới: 9 món, mỗi bậc một chất liệu", [
    ("Từ trên xuống: Thường bằng gỗ, Hiếm bằng thép, Sử thi men tím đính đá, Huyền thoại vàng có vòng nguyệt quế, Thần thoại pha lê có cánh và vương miện. Thần thoại chỉ dùng cho Huy chương và Spire", "badges", (0, 0, 2130, 1370)),
    ("Trái sang phải: Tuần, Đấu hạng, Huy chương, Tướng (vòng để gắn mặt tướng), Raid (Cragmuff bị dán băng trên trán), Spire, Câu cá, Bạn bè, Tử tế. Dưới đây là cỡ thật trên điện thoại", "badges", (0, 1380, 940, 1868)),
])
sheet("6-today", "Xếp hạng hiện tại, để so sánh", [
    ("Chỉ có đấu hạng", "today-667-road"),
])
