import type { Page } from "@playwright/test";

/** One clamped name's room, in CSS px: over its highest mark and under its
 *  lowest dot to where its box cuts, between its lines' ink, and round the
 *  ink of letters filled by a gradient to where that paint ends (a title;
 *  99 with none). */
export type NameRoom = {
  words: string[];
  above: number;
  below: number;
  between: number;
  paint: number;
};

/**
 * The room round the ink of small names whose box cuts its overflow, one
 * entry for each element `selector` finds, on screen or scrolled away.
 * marksCut (marks-cut.ts) reads the screen's pixels: at a scale of 1 a
 * 12 px name's cut mark (ế) is one faint row, too little for it to count.
 * This works from the glyphs' own shapes instead, measured ten times larger
 * (the canvas answers in whole pixels).
 */
export const namesRoom = (page: Page, selector: string): Promise<NameRoom[]> =>
  page.locator(selector).evaluateAll((names) => {
    const canvas = document.createElement("canvas").getContext("2d")!;
    return names.map((name) => {
      const lines: {
        text: string;
        baseline: number;
        top: number;
        bottom: number;
      }[] = [];
      let paint = 99;
      const walker = document.createTreeWalker(name, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const s = getComputedStyle(n.parentElement!);
        canvas.font = `${s.fontStyle} ${s.fontWeight} ${parseFloat(s.fontSize) * 10}px ${s.fontFamily}`;
        const upper = s.textTransform === "uppercase";
        const painted = /text/.test(s.backgroundClip)
          ? [...n.parentElement!.getClientRects()]
          : [];
        [...n.textContent!].forEach((letter, i) => {
          range.setStart(n, i);
          range.setEnd(n, i + 1);
          const r = range.getBoundingClientRect();
          if (!letter.trim() || !r.width) return;
          const m = canvas.measureText(upper ? letter.toUpperCase() : letter);
          // The range's box is the font's own, its baseline an ascent down.
          const ascent = m.fontBoundingBoxAscent / 10;
          const descent = m.fontBoundingBoxDescent / 10;
          const baseline = r.top + ascent + (r.height - ascent - descent) / 2;
          const top = baseline - m.actualBoundingBoxAscent / 10;
          const bottom = baseline + m.actualBoundingBoxDescent / 10;
          for (const p of painted)
            if (p.top < baseline && p.bottom > baseline)
              paint = Math.min(paint, top - p.top, p.bottom - bottom);
          // A title's star is smaller than its words, on the same line.
          const line = lines.find((l) => Math.abs(l.baseline - baseline) < 5);
          if (line) {
            line.text += letter;
            line.top = Math.min(line.top, top);
            line.bottom = Math.max(line.bottom, bottom);
          } else lines.push({ text: letter, baseline, top, bottom });
        });
      }
      lines.sort((a, b) => a.baseline - b.baseline);
      const box = name.getBoundingClientRect();
      const gaps = lines.slice(1).map((l, i) => l.top - lines[i].bottom);
      const px = (v: number) => Math.round(v * 100) / 100;
      return {
        words: lines.map((l) => l.text),
        above: px(lines[0].top - box.top),
        below: px(box.bottom - lines[lines.length - 1].bottom),
        between: px(Math.min(...gaps, 99)),
        paint: px(paint),
      };
    });
  });
