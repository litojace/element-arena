// The shade behind the results' words (themes/poster/results-shade.css) is the
// court's light going down, not a black panel with a blurred edge (owner,
// 25 Dec 2026). The court out of focus under it is painted once, before the
// match ends, and once more when the screen changes size
// (results/stage/soft-ground.ts).
import { expect, test, type Page } from "@playwright/test";
import {
  ENDS,
  NO_INSET,
  SIZE,
  playOut,
  settled,
} from "../../scripts/results-2-0/ends";

test.use({ viewport: SIZE, isMobile: true, hasTouch: true });

const end = (name: string) => ENDS.find((e) => e.name === name)!;
const LOOK = { inset: NO_INSET, lang: "en" } as const;

/** Notes when the soft court is painted, and when the results come on. */
const watch = (page: Page) =>
  page.addInitScript(() => {
    const seen = { painted: [] as number[], shown: 0 };
    (window as any).__soft = seen;
    new MutationObserver((_, watcher) => {
      if (!document.querySelector("#arena-overlay .rx")) return;
      seen.shown = performance.now();
      watcher.disconnect();
    }).observe(document, { childList: true, subtree: true });
    const ctx = CanvasRenderingContext2D.prototype,
      { drawImage } = ctx;
    ctx.drawImage = function (this: any, ...a: any[]) {
      if (this.canvas.className === "rx-soft")
        seen.painted.push(performance.now());
      return (drawImage as any).apply(this, a);
    } as typeof drawImage;
  });
const soft = (page: Page) =>
  page.evaluate(() => {
    const { painted, shown } = (window as any).__soft as {
      painted: number[];
      shown: number;
    };
    return {
      ahead: painted.filter((at) => at < shown).length,
      inView: painted.filter((at) => at >= shown).length,
      canvases: ["rx-ground", "rx-soft"].map(
        (name) => document.querySelectorAll(`canvas.${name}`).length,
      ),
    };
  });

test("the soft court is painted once ahead, and once for another size", async ({
  page,
}) => {
  await watch(page);
  await playOut(page, end("duel-win"), LOOK);
  await settled(page);
  expect(await soft(page)).toEqual({ ahead: 1, inView: 0, canvases: [1, 1] });
  await page.setViewportSize({ width: 740, height: 360 });
  await expect.poll(async () => (await soft(page)).inView).toBe(1);
  await expect.poll(async () => (await soft(page)).canvases).toEqual([1, 1]);
  await page.waitForTimeout(500);
  expect((await soft(page)).inView).toBe(1);
});

test("nothing live is filtered", async ({ page }) => {
  await playOut(page, end("duel-win"), LOOK);
  const filters = await page
    .locator(".rx-stage, .rx-stage > :is(canvas, .rx-shade)")
    .evaluateAll((all) =>
      all.flatMap((el) => {
        const { filter, backdropFilter } = getComputedStyle(el);
        return [filter, backdropFilter];
      }),
    );
  expect(filters).toHaveLength(8);
  expect(new Set(filters)).toEqual(new Set(["none"]));
});

/** The most the shade may darken a white court from one px to the next: the
 * old one went down by 2.4 levels a px, and showed its edge. */
const STEEPEST = 1.2;

for (const [name, light] of [
  ["duel-win", "warm"],
  ["duel-loss", "dusk"],
] as const)
  test(`the shade of ${name} has no edge, in its own light`, async ({
    page,
  }) => {
    await playOut(page, end(name), LOOK);
    await settled(page);
    // The shade alone, on white.
    await page.addStyleTag({
      content: `.rx-stage { background: #fff; }
        .rx-stage::after, .rx-ground, .rx-soft, .rx-scene, .rx-body,
        #arena-overlay ~ * { display: none !important; }`,
    });
    const row = await page.evaluate(
      async (png) => {
        const picture = await createImageBitmap(
            await (await fetch(`data:image/png;base64,${png}`)).blob(),
          ),
          c = new OffscreenCanvas(picture.width, 1).getContext("2d")!;
        c.drawImage(picture, 0, -Math.round(picture.height / 2));
        const { data } = c.getImageData(0, 0, picture.width, 1);
        return Array.from({ length: picture.width }, (_, x) => [
          ...data.slice(x * 4, x * 4 + 3),
        ]);
      },
      (await page.screenshot()).toString("base64"),
    );
    const light255 = row.map(([r, g, b]) => (r! + g! + b!) / 3),
      // Over ten px: a single level's rounding is no slope.
      falls = light255.slice(10).map((v, x) => (light255[x]! - v) / 10);
    expect(Math.max(...falls)).toBeLessThan(STEEPEST);
    expect(light255[0]).toBe(255);
    const [r, , b] = row.at(-1)!;
    if (light === "warm") expect(r!).toBeGreaterThan(b!);
    else expect(b!).toBeGreaterThan(r!);
  });
