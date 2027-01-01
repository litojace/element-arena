import { expect, test } from "@playwright/test";
import { openComic, showWholePage, stepOnce } from "./comic-reading";

/*
 * Chapter 3 turns on who has a shadow: only the real Inkpurr. So his is seen
 * whole, the ears, the lid and the tail's moon at its far end, inside the
 * panel on every page it lies on (LEAD, 28 Dec: the panel cut it off).
 */
const SIZES = [
  { width: 667, height: 375, phone: true },
  { width: 844, height: 390, phone: true },
  { width: 1440, height: 900, phone: false },
];
/** Whose pages turn on a shadow's shape, and on how many it lies at least:
 *  Inkpurr's, and yours, put back on a little crooked. */
const COMICS = { "ch3.shadow": 5, "ch3.back-on": 1 };
/** Room between the shadow and the panel's edge, CSS px. */
const CLEAR_OF = 4;

/** How far each thrown shadow's shape is inside its panel, CSS px (under 0: cut). */
function roomLeft() {
  const shadows = document.querySelectorAll<HTMLCanvasElement>(
    ".story-comic .sc-page.is-current .sc-cast",
  );
  return [...shadows].map((shadow) => {
    const { width, height } = shadow;
    const { data } = shadow.getContext("2d")!.getImageData(0, 0, width, height);
    // Where its outermost points lie on the screen, by its own transform.
    const box = shadow.getBoundingClientRect(),
      { a, c, d } = new DOMMatrix(getComputedStyle(shadow).transform);
    const across = Math.abs(a) * width + Math.abs(c) * height,
      perPx = box.width / across;
    const xOf = (x: number, y: number) =>
      box.left + (a * x + c * y - Math.min(0, c * height)) * perPx;
    const yOf = (y: number) =>
      box.top + (d < 0 ? height - y : y) * Math.abs(d) * perPx;
    const xs: number[] = [],
      ys: number[] = [];
    for (let i = 0; i < width * height; i++)
      if (data[i * 4 + 3] > 40) {
        const y = Math.floor(i / width);
        xs.push(xOf(i % width, y));
        ys.push(yOf(y));
      }
    const least = (n: number[]) => n.reduce((m, v) => Math.min(m, v), Infinity),
      most = (n: number[]) => n.reduce((m, v) => Math.max(m, v), -Infinity);
    const panel = shadow.closest(".sc-panel")!.getBoundingClientRect();
    return Math.min(
      least(xs) - panel.left,
      panel.right - most(xs),
      panel.bottom - most(ys),
    );
  });
}

for (const [id, pages] of Object.entries(COMICS))
  for (const size of SIZES)
    test(`${id}: the shadow lies whole in the panel at ${size.width}x${size.height}`, async ({
      browser,
    }) => {
      const { page, context } = await openComic(browser, id, "en", size);
      const comic = page.locator(".story-comic:not(.is-closing)");
      const rooms: Record<string, number> = {};
      while (await comic.count()) {
        await showWholePage(page);
        const on = (await comic.getAttribute("data-page"))!;
        for (const room of await page.evaluate(roomLeft))
          rooms[on] = Math.round(room);
        await stepOnce(page, () =>
          page.locator(".story-comic .sc-next").click(),
        );
      }
      expect(Object.keys(rooms).length).toBeGreaterThanOrEqual(pages);
      expect(
        Object.entries(rooms).filter(([, room]) => room < CLEAR_OF),
      ).toEqual([]);
      await context.close();
    });
