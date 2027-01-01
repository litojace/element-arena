"""An App Store picture's headline: plain Anton in cream, with one clean shadow."""
import os
import tempfile
from functools import lru_cache

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ANTON = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../apps/client/public/assets/fonts/anton-latin-400-normal.woff2")
CREAM, INK = (255, 243, 214), (26, 12, 24)
SPACED = .012    # between letters, of their height
LINE = 1.20      # from one line to the next, of a capital's height
DROP = .055      # how far down the shadow lies, of a capital's height


@lru_cache
def _anton():
    """Anton as a file Pillow reads, and the letters it can draw."""
    font = TTFont(ANTON)
    letters = set(font.getBestCmap())
    font.flavor = None
    file = tempfile.NamedTemporaryFile(suffix=".ttf", delete=False)
    font.save(file)
    file.close()
    return file.name, letters


def _sized(tall):
    """Anton with capitals `tall` px high."""
    path, _ = _anton()
    at = ImageFont.truetype(path, 1000)
    _, top, _, bottom = at.getbbox("H")
    return ImageFont.truetype(path, round(1000 * tall / (bottom - top)))


def _line(draw, font, text, x, y, gap, fill):
    for letter in text:
        draw.text((x, y), letter, font=font, fill=fill, anchor="ls")
        x += font.getlength(letter) + gap


def width(font, text, gap):
    return sum(font.getlength(letter) + gap for letter in text) - gap


def laid(text, size, x, top, tall, align):
    """The headline as a see-through layer of `size`; x, top and a capital's
    height are fractions of it. Returns (layer, its box in px)."""
    lines = text.upper().split("\n")
    missing = {letter for line in lines for letter in line if ord(letter) not in _anton()[1]}
    if missing:
        raise ValueError(f"Anton has no {sorted(missing)}: the headline would fall back to another font")
    w, h = size
    high = tall * h
    font, gap = _sized(high), SPACED * high
    wides = [width(font, line, gap) for line in lines]
    lefts = [x * w - {"left": 0, "center": wide / 2, "right": wide}[align] for wide in wides]
    feet = [top * h + high * (1 + k * LINE) for k in range(len(lines))]
    box = min(lefts), top * h, max(a + b for a, b in zip(lefts, wides)), feet[-1]
    if box[0] < .02 * w or box[2] > .98 * w:
        raise ValueError(f'the headline "{text}" runs from {box[0] / w:.2f} to {box[2] / w:.2f} of the picture: give it room')

    def layer(fill, down):
        made = Image.new("RGBA", size, (*fill, 0))
        draw = ImageDraw.Draw(made)
        for line, left, foot in zip(lines, lefts, feet):
            _line(draw, font, line, left, foot + down, gap, (*fill, 255))
        return made

    under = layer(INK, DROP * high)
    soft = under.filter(ImageFilter.GaussianBlur(.16 * high))
    soft.putalpha(soft.getchannel("A").point(lambda a: round(a * .75)))
    for over in (under, layer(CREAM, 0)):
        soft.alpha_composite(over)
    return soft, box


def on_sign(im, text, color, box):
    """Words on a sign of the place, which the game writes there itself
    (a painting holds none): in the middle of the sign's box, in px."""
    left, top, right, bottom = box
    font, gap = _sized((bottom - top) * .56), 0
    wide = width(font, text, gap)
    if wide > right - left:
        raise ValueError(f'"{text}" is {wide:.0f} px wide and its sign {right - left:.0f}')
    _line(ImageDraw.Draw(im), font, text, (left + right - wide) / 2, bottom - (bottom - top) * .22, gap, color)
