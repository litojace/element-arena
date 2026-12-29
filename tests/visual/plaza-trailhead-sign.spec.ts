import { expect, test, type Page } from "@playwright/test";
import { openPlaza, settle, skipTour, snap } from "./helpers";
import { ISLAND, setInsets, type Insets } from "./ui-measure";
import { expectMarksWhole } from "./marks-cut";
import { NO_SHOWER, startDateAt } from "./plaza-time";

// The Trailhead's name over the south gate's arch ("Cốt truyện", drawn on
// the canvas) and the Orb Shower line (#pz-event, HUD over the canvas)
// never show on top of each other. Standing at the Trailhead, the arch's
// top reaches the top of a phone, where the line sits: the name fades
// out under the HUD and back in once clear, as the name tags do
// (plaza-hud-cover.ts). The harness is a development build, so story
// screens are allowed and the gate has its name (story-flag.ts).

type Size = {
  name: string;
  width: number;
  height: number;
  phone: boolean;
  inset?: Insets;
};
const SIZES: Size[] = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    inset: ISLAND,
  },
  { name: "1440x900", width: 1440, height: 900, phone: false },
];

/** Where a player stands in the Trailhead's reach: in the arch, at it,
 *  south of it and beside it. */
const STANDS: [number, number][] = [
  [1350, 1530],
  [1350, 1600],
  [1350, 1640],
  [1300, 1600],
];

type Box = { x0: number; y0: number; x1: number; y1: number };
const touch = (a: Box, b: Box) =>
  a.x1 > b.x0 && a.x0 < b.x1 && a.y1 > b.y0 && a.y0 < b.y1;

/** The name's box and how far it shows, once its fade has settled, with
 *  the Orb Shower line's box (both in the canvas's CSS px: the Plaza's
 *  canvas fills the page from its top left). */
async function settledSign(page: Page) {
  let last = "";
  await expect
    .poll(
      async () => {
        const s = await page.evaluate(() =>
          (window as any).__plaza.trailSign(),
        );
        const key = `${s.covered}:${s.alpha}`;
        const steady =
          key === last && (s.alpha === 0 || s.alpha === 1) && s.box !== null;
        last = key;
        return steady;
      },
      { intervals: [300], timeout: 15_000 },
    )
    .toBe(true);
  return page.evaluate(() => {
    const s = (window as any).__plaza.trailSign();
    const cv = document.getElementById("pz-cv")!.getBoundingClientRect();
    const ev = document.getElementById("pz-event")!.getBoundingClientRect();
    return {
      ...s,
      event: {
        x0: ev.left - cv.left,
        y0: ev.top - cv.top,
        x1: ev.right - cv.left,
        y1: ev.bottom - cv.top,
      },
    } as { alpha: number; covered: boolean; box: Box; event: Box };
  });
}

test.describe("the Trailhead's name over a head", () => {
  test.use({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
  });
  test("fades while you stand under it, and comes back", async ({
    page,
  }, info) => {
    test.setTimeout(180_000);
    // (The name fades under a shower's banner as well.)
    await startDateAt(page, NO_SHOWER);
    await skipTour(page);
    const errors = await openPlaza(page);
    // Just north of the arch your head is where the name is; in the arch,
    // below it.
    for (const [y, alpha] of [
      [1440, 0],
      [1530, 1],
    ]) {
      await page.evaluate((py) => (window as any).__plazaPosition(1350, py), y);
      await page.waitForTimeout(2500);
      await settle(page);
      await expect
        .poll(async () => (await settledSign(page)).alpha, {
          message: `standing at 1350,${y}`,
        })
        .toBe(alpha);
      await snap(page, info, `trailhead-head-${y}`);
    }
    expect(errors).toEqual([]);
  });
});

for (const size of SIZES)
  for (const lang of ["vi", "es"])
    test.describe(`the Trailhead's name at ${size.name} in ${lang}`, () => {
      test.use({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      test("never shows under the Orb Shower line", async ({ page }, info) => {
        test.setTimeout(180_000);
        await skipTour(page);
        await page.addInitScript((l) => {
          localStorage.setItem("ea-locale", l);
        }, lang);
        const errors = await openPlaza(page);
        if (size.inset) await setInsets(page, size.inset);
        await expect(page.locator("#pz-event")).toBeVisible();
        let faded = 0;
        for (const [x, y] of STANDS) {
          await page.evaluate(
            ([px, py]) => (window as any).__plazaPosition(px, py),
            [x, y],
          );
          await expect(page.locator("#pz-interact")).toHaveAttribute(
            "data-id",
            "story",
            { timeout: 20_000 },
          );
          // The camera follows the jump over a moment.
          await page.waitForTimeout(2500);
          await settle(page);
          const s = await settledSign(page);
          const where = `standing at ${x},${y}`;
          if (touch(s.box, s.event)) {
            expect(s.covered, where).toBe(true);
            expect(s.alpha, `${where}: drawn under the line`).toBe(0);
          }
          if (!s.covered) expect(s.alpha, where).toBe(1);
          if (s.alpha === 0) faded++;
          const name = `trailhead-${size.name}-${lang}-${x}-${y}`;
          await snap(page, info, name);
          await expectMarksWhole(page, name);
        }
        // On a phone, south of the arch puts its name at the top, where
        // the line sits: the fade really ran there.
        if (size.phone) expect(faded).toBeGreaterThan(0);
        expect(errors).toEqual([]);
      });
    });
