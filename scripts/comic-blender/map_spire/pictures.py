"""The comic's pictures of the Spire on the night map (trails_end/pictures.py
says how to read this). BOX is scenery/map-lights.ts's."""
from PIL import Image, ImageDraw, ImageFilter

BOX = (1640, 250, 320, 370)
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


BENEATH = {"map-spire": shade}
