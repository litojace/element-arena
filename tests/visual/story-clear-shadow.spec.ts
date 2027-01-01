import { expect, test } from "@playwright/test";
import { openComic, readOn, showWholePage } from "./comic-reading";

/*
 * Chapter 3 turns on who has a shadow, so everybody there throws their own
 * shape by the place's light (cast-shadow.ts). Each is seen whole, ears, lid
 * and tail at its far end, inside the panel on every page it lies on (LEAD, 28
 * Dec: the panel cut Inkpurr's off).
 */
const SIZES = [
  { width: 667, height: 375, phone: true },
  { width: 844, height: 390, phone: true },
  { width: 1440, height: 900, phone: false },
];
/** The comics with shapes, and on how many pages they lie at least. */
const COMICS = {
  "ch3.opening": 2,
  "ch3.row": 5,
  "ch3.gardener": 4,
  "ch3.maze": 2,
  "ch3.teahouse": 5,
  "ch3.hint": 1,
  "ch3.wick": 1,
  "ch3.workshop": 2,
  "ch3.back-on": 1,
  "ch3.roof": 5,
  "ch3.gate": 4,
  "ch3.gate-held": 1,
  "ch3.yard": 2,
  "ch3.shadow": 7,
  "ch3.yawn": 2,
  "ch4.morning": 1,
};
/** Room between the shape and the panel's edge, CSS px. */
const CLEAR_OF = 3;

/** How far each thrown shape is inside its panel, CSS px (under 0: cut). */
function roomLeft() {
  const shadows = document.querySelectorAll<HTMLCanvasElement>(
    ".story-comic .sc-page.is-current .sc-cast",
  );
  return [...shadows].map((shadow) => {
    const { width, height } = shadow;
    const { data } = shadow.getContext("2d")!.getImageData(0, 0, width, height);
    // Where its outermost points lie on the screen: from its box's middle, by
    // its own turn and lean, as near as the camera is.
    const box = shadow.getBoundingClientRect(),
      panel = shadow.closest(".sc-panel")!.getBoundingClientRect(),
      style = getComputedStyle(shadow),
      shot = getComputedStyle(shadow.closest(".sc-shot")!);
    const near = new DOMMatrix(shot.transform).a,
      perPx = (near * shadow.offsetHeight) / height;
    const { a, b, c, d } = new DOMMatrix()
      .rotate(parseFloat(style.rotate) || 0)
      .multiply(new DOMMatrix(style.transform));
    let room = Infinity;
    for (let i = 0; i < width * height; i++)
      if (data[i * 4 + 3] > 40) {
        const x = ((i % width) - width / 2) * perPx,
          y = (Math.floor(i / width) - height / 2) * perPx;
        const across = (box.left + box.right) / 2 + a * x + c * y,
          down = (box.top + box.bottom) / 2 + b * x + d * y;
        room = Math.min(
          room,
          across - panel.left,
          panel.right - across,
          panel.bottom - down,
        );
      }
    return { who: shadow.dataset.who!, room: Math.round(room) };
  });
}

for (const [id, pages] of Object.entries(COMICS))
  for (const size of SIZES)
    test(`${id}: every shape lies whole in the panel at ${size.width}x${size.height}`, async ({
      browser,
    }) => {
      const { page, context } = await openComic(browser, id, "en", size);
      const comic = page.locator(".story-comic:not(.is-closing)");
      const rooms: Record<string, number> = {},
        pagesWith = new Set<string>();
      while (await comic.count()) {
        await showWholePage(page);
        const on = (await comic.getAttribute("data-page"))!;
        for (const { who, room } of await page.evaluate(roomLeft)) {
          pagesWith.add(on);
          rooms[`${on}: ${who}`] = room;
        }
        await readOn(page, `${id} ${on}`);
      }
      expect(pagesWith.size).toBeGreaterThanOrEqual(pages);
      expect(
        Object.entries(rooms).filter(([, room]) => room < CLEAR_OF),
      ).toEqual([]);
      await context.close();
    });
