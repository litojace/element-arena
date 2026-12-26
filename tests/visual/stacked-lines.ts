import type { Page } from "@playwright/test";

/**
 * Stacked words never touch (CLAUDE.md, design rule 6): in a heading that
 * wraps, no ink on one line comes within `minGapEm` of the ink on the line
 * under it. An accented capital rises well over a plain one (Anton's Á
 * 1.11 em to E's 0.86) and a CJK character fills almost its whole em, so
 * a line pitch that fits plain capitals runs them into the line above
 * (lead, 18 Dec: Spanish "GÁNALES" under "ELIGE").
 *
 * The check draws each line's characters on a canvas layer of its own, at
 * their place on the page, in the heading's own font stack (canvas falls
 * back to the same fonts the page does), and looks for a pixel of one
 * line's ink within the gap of the next line's. Each line's baseline: a
 * zero-size probe at the heading's start gives the first; the others
 * follow at the heading's line height.
 */
export interface Touch {
  heading: string;
  /** The characters nearest the touch, above and below. */
  upper: string;
  lower: string;
}

export async function stackedTouches(
  page: Page,
  selector = "h1, h2, h3",
  minGapEm = 0.02,
): Promise<Touch[]> {
  return page.evaluate(
    ([selector, minGapEm]) => {
      const SCALE = 2;
      const found: Touch[] = [];
      for (const el of document.querySelectorAll<HTMLElement>(selector)) {
        if (!el.getClientRects().length) continue;
        const style = getComputedStyle(el);
        const size = parseFloat(style.fontSize);
        const pitch = parseFloat(style.lineHeight);
        if (!pitch) continue; // "normal": the font's own spacing
        const probe = document.createElement("span");
        probe.style.cssText =
          "display:inline-block;width:0;height:0;vertical-align:baseline";
        el.prepend(probe);
        const firstBaseline = probe.getBoundingClientRect().bottom;
        probe.remove();

        type Glyph = { ch: string; x: number; y: number; font: string };
        const lines = new Map<number, Glyph[]>();
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const cs = getComputedStyle(n.parentElement!);
          const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
          const text = n.textContent!;
          const shown =
            cs.textTransform === "uppercase" ? text.toUpperCase() : text;
          for (let i = 0; i < text.length; i++) {
            if (/\s/.test(text[i])) continue;
            const r = document.createRange();
            r.setStart(n, i);
            r.setEnd(n, i + 1);
            const box = r.getBoundingClientRect();
            if (!box.width) continue;
            const line = Math.round(
              (box.top + box.height * 0.6 - firstBaseline) / pitch,
            );
            if (!lines.has(line)) lines.set(line, []);
            lines.get(line)!.push({
              ch: shown[i],
              x: box.left,
              y: firstBaseline + line * pitch,
              font,
            });
          }
        }
        const order = [...lines.keys()].sort((a, b) => a - b);
        if (order.length < 2) continue;

        const rect = el.getBoundingClientRect();
        const left = rect.left - size;
        const top = rect.top - size;
        const w = Math.ceil((rect.width + 2 * size) * SCALE);
        const h = Math.ceil((rect.height + 2 * size) * SCALE);
        const ink = (glyphs: Glyph[]) => {
          const c = document.createElement("canvas");
          c.width = w;
          c.height = h;
          const g = c.getContext("2d")!;
          g.scale(SCALE, SCALE);
          for (const gl of glyphs) {
            g.font = gl.font;
            g.fillText(gl.ch, gl.x - left, gl.y - top);
          }
          return g.getImageData(0, 0, w, h).data;
        };
        const gap = Math.max(1, Math.round(minGapEm * size * SCALE));
        for (let k = 1; k < order.length; k++) {
          const upperGlyphs = lines.get(order[k - 1])!;
          const lowerGlyphs = lines.get(order[k])!;
          const above = ink(upperGlyphs);
          const below = ink(lowerGlyphs);
          let hit: { x: number } | null = null;
          for (let y = 0; y < h && !hit; y++)
            for (let x = 0; x < w && !hit; x++) {
              if (above[(y * w + x) * 4 + 3] < 96) continue;
              for (let d = 0; d <= gap; d++) {
                const yy = y + d;
                if (yy < h && below[(yy * w + x) * 4 + 3] >= 96) {
                  hit = { x: x / SCALE + left };
                  break;
                }
              }
            }
          if (hit) {
            const near = (gs: Glyph[]) =>
              gs.reduce((a, b) =>
                Math.abs(b.x - hit!.x) < Math.abs(a.x - hit!.x) && b.x <= hit!.x
                  ? b
                  : a,
              ).ch;
            found.push({
              heading: el.textContent!.trim().slice(0, 48),
              upper: near(upperGlyphs),
              lower: near(lowerGlyphs),
            });
          }
        }
      }
      return found;
    },
    [selector, minGapEm] as const,
  );
}
