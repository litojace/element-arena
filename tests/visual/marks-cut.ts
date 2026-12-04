import type { Page } from "@playwright/test";

/**
 * Vietnamese marks cut off by their box (owner, 4 Dec 2026: "CHẶNG KẾ TIẾP"
 * read "CHẠNG KE TIEP"). A capital with two marks reaches about 1.2 em over
 * its baseline, above a tight line, and a box that cuts its overflow (for
 * its "…", a line clamp, a band) cut the marks with it. The ink is outside
 * the box, so scrollHeight never sees it: this looks at the pixels. For each
 * box that cuts and holds Vietnamese words, the cut is lifted and the 7 px
 * strip just above the box captured twice, its words shown and its words
 * clear: their ink in the strip is what the cut took. A strip that changes
 * on its own (something moving) is skipped. Returns "box: words" for each
 * cut found.
 */
/**
 * Ink in `inked` that `clear` lacks: pixels apart by more than a quarter
 * of the scale in some channel (smoothing alone moves a pixel by less).
 */
async function inkAppears(page: Page, clear: Buffer, inked: Buffer) {
  if (clear.equals(inked)) return false;
  const strong = await page.evaluate(
    async ([a, b]) => {
      const pixels = async (src: string) => {
        const img = new Image();
        img.src = `data:image/png;base64,${src}`;
        await img.decode();
        const c = document.createElement("canvas");
        c.width = img.width;
        c.height = img.height;
        const g = c.getContext("2d")!;
        g.drawImage(img, 0, 0);
        return g.getImageData(0, 0, c.width, c.height).data;
      };
      const [p, q] = [await pixels(a), await pixels(b)];
      let n = 0;
      for (let i = 0; i < p.length; i += 4)
        if (
          Math.max(
            Math.abs(p[i] - q[i]),
            Math.abs(p[i + 1] - q[i + 1]),
            Math.abs(p[i + 2] - q[i + 2]),
          ) > 64
        )
          n++;
      return n;
    },
    [clear.toString("base64"), inked.toString("base64")],
  );
  return strong >= 2;
}

export async function marksCut(page: Page): Promise<string[]> {
  const count = await page.evaluate(() => {
    const MARKED = /[ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯưẠ-ỹ]/;
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );
    const boxes = new Set<HTMLElement>();
    for (let t = walker.nextNode(); t; t = walker.nextNode()) {
      if (!MARKED.test(t.textContent ?? "")) continue;
      const el = t.parentElement;
      if (!el || el.closest("[hidden], .sr-only, [aria-hidden='true'] svg"))
        continue;
      for (let a: HTMLElement | null = el; a && a !== document.body;) {
        const s = getComputedStyle(a);
        // A scroller's words are cut where it scrolls them, not by a box.
        if (/auto|scroll/.test(s.overflowY)) break;
        if (
          s.overflowY !== "visible" ||
          s.overflowX !== "visible" ||
          s.clipPath !== "none"
        ) {
          const r = a.getBoundingClientRect();
          // Only boxes with room for a strip above them on the screen,
          // and a line's height, not a whole panel.
          if (r.width > 1 && r.height > 1 && r.height < 80 && r.top > 8)
            boxes.add(a);
          break;
        }
        a = a.parentElement;
      }
    }
    let i = 0;
    for (const b of boxes) b.dataset.marksCut = String(i++);
    return i;
  });
  const found: string[] = [];
  const vp = page.viewportSize()!;
  // The box's cut lifted; and its words (only) made clear, to tell their
  // ink from anything else the cut hid (a shine, a picture).
  const style = await page.addStyleTag({
    content: `[data-marks-lift] { overflow: visible !important; clip-path: none !important; -webkit-line-clamp: none !important; }
      [data-marks-clear], [data-marks-clear] *, [data-marks-clear] ::before, [data-marks-clear] ::after, [data-marks-clear]::before, [data-marks-clear]::after { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; }`,
  });
  for (let i = 0; i < count; i++) {
    const box = page.locator(`[data-marks-cut="${i}"]`);
    const r = await box.boundingBox();
    if (!r) continue;
    // The strip above the box, on the screen (a box can run off its edge).
    const x = Math.max(0, r.x);
    const width = Math.min(vp.width, r.x + r.width) - x;
    if (width < 1 || r.y - 7 < 0 || r.y > vp.height) continue;
    const clip = { x, y: r.y - 7, width, height: 7 };
    const shot = () => page.screenshot({ clip, animations: "disabled" });
    await box.evaluate((e) => (e.dataset.marksLift = ""));
    const inked = await shot();
    const steady = inked.equals(await shot());
    await box.evaluate((e) => (e.dataset.marksClear = ""));
    const clear = await shot();
    const words = await box.evaluate((e) => {
      delete e.dataset.marksLift;
      delete e.dataset.marksClear;
      return `${e.tagName.toLowerCase()}.${String(e.className).trim().replace(/\s+/g, ".")}: ${(e.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40)}`;
    });
    // Something moving there can't be judged.
    if (steady && (await inkAppears(page, clear, inked))) found.push(words);
  }
  await style.evaluate((e) => e.remove());
  await page.evaluate(() =>
    document
      .querySelectorAll<HTMLElement>("[data-marks-cut]")
      .forEach((e) => delete e.dataset.marksCut),
  );
  return found;
}

/**
 * In a Vietnamese game, no mark cut off on this screen (a soft check, so
 * the spec goes on to its other screens). Other languages: nothing.
 */
export async function expectMarksWhole(page: Page, name: string) {
  const lang = await page.evaluate(() => document.documentElement.lang);
  if (lang !== "vi") return;
  const { expect } = await import("@playwright/test");
  expect
    .soft(await marksCut(page), `${name}: Vietnamese marks cut`)
    .toEqual([]);
}
