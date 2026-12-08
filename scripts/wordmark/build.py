#!/usr/bin/env python3
"""Build the TUSSLETAILS wordmark (owner's design, 8 Dec 2026) as static SVGs.

The letters are turned into outlines here, from the game's own Anton and
Barlow Condensed files, so the pictures need no font: the title never shows a
fallback face or a flash while a font loads, and an <img> can show it.

    pip install fonttools brotli uharfbuzz
    python3 scripts/wordmark/build.py

Writes (docs/wordmark.md):
  apps/client/public/assets/wordmark.svg         the game's logo, no ribbon
  apps/client/public/assets/wordmark-small.svg   the same, a lighter outline
                                                 for widths under ~160 px
  apps/site/img/wordmark-ribbon.svg              marketing art: with the
                                                 "CREATURE BATTLES" ribbon
"""

from __future__ import annotations

import io
import pathlib

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parents[2]
FONTS = ROOT / "apps/client/public/assets/fonts"
INK = "#1b1420"
CREAM = "#fff3d6"


class Face:
    def __init__(self, file: str):
        tt = TTFont(FONTS / file)
        tt.flavor = None
        buf = io.BytesIO()
        tt.save(buf)
        self.tt = TTFont(io.BytesIO(buf.getvalue()))
        self.upm = self.tt["head"].unitsPerEm
        self.hb = hb.Font(hb.Face(buf.getvalue()))
        self.glyphs = self.tt.getGlyphSet()
        self.order = self.tt.getGlyphOrder()
        hhea = self.tt["hhea"]
        self.ascent = hhea.ascent / self.upm
        self.descent = -hhea.descent / self.upm

    def path(self, text: str, size: float, x: float, y: float, spacing: float):
        """One path for `text`, centred on x with its baseline at y, as SVG
        text with text-anchor="middle" and letter-spacing would draw it
        (browsers add the spacing after every letter, the last too)."""
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(self.hb, buf, {"kern": True, "liga": True})
        k = size / self.upm
        run = []
        pen_x = 0.0
        for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
            run.append((self.order[info.codepoint], pen_x + pos.x_offset * k))
            pen_x += pos.x_advance * k + spacing
        left = x - pen_x / 2
        pen = SVGPathPen(self.glyphs, ntos=lambda v: f"{v:.1f}".rstrip("0").rstrip("."))
        for name, gx in run:
            self.glyphs[name].draw(TransformPen(pen, (k, 0, 0, -k, left + gx, y)))
        return pen.getCommands(), pen_x

    def box(self, size: float, y: float):
        """The text's box (what a gradient on <text> spans): ascent to descent."""
        return y - self.ascent * size, y + self.descent * size


ANTON = Face("anton-latin-400-normal.woff2")
BARLOW = Face("barlow-condensed-latin-800-normal.woff2")

LINES = [
    # id, text, size, baseline, gradient stops
    ("tussle", "TUSSLE", 150, 170, [(0.10, "#fffbe9"), (0.55, "#ffe27a"), (1.0, "#ffb627")]),
    ("tails", "TAILS", 168, 318, [(0.05, "#ffd23f"), (0.50, "#ff7a1e"), (1.0, "#e8273d")]),
]
STARS = [
    "M560 92l13 27 30 4-22 21 6 30-27-15-27 15 6-30-22-21 30-4z",
    "M84 236l8 16 18 3-13 12 3 18-16-9-16 9 3-18-13-12 18-3z",
]


def wordmark(
    *, ribbon: bool, view: str, outline: float = 22, extrude: int = 8, edge: float = 0
) -> str:
    defs = []
    for key, text, size, y, stops in LINES:
        d, _ = ANTON.path(text, size, 320, y, 2)
        defs.append(f'<path id="{key}" d="{d}"/>')
        top, bottom = ANTON.box(size, y)
        stop_tags = "".join(f'<stop offset="{o:g}" stop-color="{c}"/>' for o, c in stops)
        defs.append(
            f'<linearGradient id="{key}-fill" gradientUnits="userSpaceOnUse" '
            f'x1="0" y1="{top:.1f}" x2="0" y2="{bottom:.1f}">{stop_tags}</linearGradient>'
        )
    step = 16 / extrude
    body = []
    # On dark grounds (owner, 8 Dec, option B): a cream edge just outside the
    # ink outline, round both lines and the whole extrude, so the sticker
    # keeps its shape where its ink meets a dark screen. Drawn first.
    if edge:
        body.append(
            f'<g fill="{CREAM}" stroke="{CREAM}" stroke-width="{outline + 2 * edge:g}" '
            'stroke-linejoin="round">'
            + "".join(
                f'<use href="#{key}" y="{step * i:g}"/>'
                for i in range(extrude, -1, -1)
                for key, *_ in LINES
            )
            + "</g>"
        )
    # The stacked extrude: copies of both lines, ink, stepping down.
    body.append(
        f'<g fill="{INK}" stroke="{INK}" stroke-width="{outline:g}" stroke-linejoin="round">'
        + "".join(
            f'<use href="#{key}" y="{step * i:g}"/>'
            for i in range(extrude, 0, -1)
            for key, *_ in LINES
        )
        + "</g>"
    )
    # The outline, then the fill.
    body.append(
        f'<g fill="none" stroke="{INK}" stroke-width="{outline:g}" stroke-linejoin="round">'
        + "".join(f'<use href="#{key}"/>' for key, *_ in LINES)
        + "</g>"
    )
    body.extend(f'<use href="#{key}" fill="url(#{key}-fill)"/>' for key, *_ in LINES)
    body.append(
        '<path d="M150 70Q210 52 300 58" fill="none" stroke="#fff" '
        'stroke-width="7" stroke-linecap="round" opacity=".85"/>'
    )
    body.append(
        f'<g fill="#ffe14a" stroke="{INK}" stroke-width="8" stroke-linejoin="round">'
        + "".join(f'<path d="{s}"/>' for s in STARS)
        + "</g>"
    )
    if ribbon:
        words, width = BARLOW.path("CREATURE BATTLES", 26, 320, 363, 7)
        # Even padding: the words' ink (less the spacing after the last
        # letter) with room either side, never narrower than the design's 300.
        w = max(300, round(width - 7 + 2 * 28))
        body.append(
            f'<rect x="{320 - w / 2:g}" y="335" width="{w}" height="36" rx="5" '
            f'fill="#fff" stroke="{INK}" stroke-width="6"/>'
        )
        # Centre the words' ink, not their spacing (+3.5: half the trailing 7).
        body.append(f'<path transform="translate(3.5 0)" fill="{INK}" d="{words}"/>')
    label = "TussleTails: Creature Battles" if ribbon else "TussleTails"
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}" role="img" '
        f'aria-label="{label}"><title>{label}</title><defs>{"".join(defs)}</defs>'
        f'<g transform="rotate(-6 320 200)">{"".join(body)}</g></svg>\n'
    )


# The game's logo has no ribbon and is shown on dark screens, so it has the
# cream edge (4 units a side; 2.5 in the small one, the outline's share). Its
# box is what it draws (measured in Chromium) with a few units to spare, so
# layouts centre what shows (the same 545:358 shape as before the edge, which
# wordmark.ts and the boot screen size by). The marketing one, for light grounds, has no edge
# and keeps the design's 640 wide, 400 tall so the turned ribbon's low end shows.
GAME_VIEW = "54 3.5 552 362.6"
OUT = {
    "apps/client/public/assets/wordmark.svg": wordmark(ribbon=False, view=GAME_VIEW, edge=4),
    "apps/client/public/assets/wordmark-small.svg": wordmark(
        ribbon=False, outline=14, extrude=4, edge=2.5, view=GAME_VIEW
    ),
    "apps/site/img/wordmark-ribbon.svg": wordmark(ribbon=True, view="0 0 640 400"),
}

if __name__ == "__main__":
    for rel, svg in OUT.items():
        (ROOT / rel).write_text(svg)
        print(f"{rel}: {len(svg.encode()) / 1024:.1f} KB")
