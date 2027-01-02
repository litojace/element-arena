"""The comic's pictures of the Spire on the night map (trails_end/pictures.py
says how to read this). BOX is scenery/map-lights.ts's."""
from PIL import Image, ImageChops, ImageDraw, ImageFilter

BOX = (1640, 250, 320, 370)
CRYSTAL = (158, 94)  # its middle, in the box
READS = ("scripts/spire-poster/model.py",)
PICTURES = {"map-spire": ("night", (400, 462), 84), "map-spire-light": ("light", (400, 462), 84)}
LIT = {"light": ("lit", "night")}


def shade(size):
    """What keeps it on the map: a soft shade under its ground, falling away
    from the moon as the medals' does."""
    k = size[0] / BOX[2]
    mask = Image.new("L", size, 0)
    ImageDraw.Draw(mask).ellipse([v * k for v in (66, 240, 268, 352)], fill=185)
    out = Image.new("RGBA", size, (12, 12, 34, 0))
    out.putalpha(mask.filter(ImageFilter.GaussianBlur(7 * k)))
    return out


def glow(size):
    """The crystal's violet light in the air round the tower's top."""
    k = size[0] / BOX[2]
    mask = Image.new("L", size, 0)
    for reach, strong in ((44, 80), (22, 110)):
        one = Image.new("L", size, 0)
        x, y = CRYSTAL[0] * k, CRYSTAL[1] * k
        ImageDraw.Draw(one).ellipse((x - reach * k, y - reach * k, x + reach * k, y + reach * k), fill=strong)
        mask = ImageChops.add(mask, one.filter(ImageFilter.GaussianBlur(reach * k * 0.42)))
    out = Image.new("RGBA", size, (158, 124, 255, 0))
    out.putalpha(mask)
    return out


BENEATH = {"map-spire": shade, "map-spire-light": glow}
SMOOTH = ("map-spire-light",)
