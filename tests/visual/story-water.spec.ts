import { expect, test, type Page } from "@playwright/test";
import { openComic } from "./comic-reading";

/*
 * Water that moves by itself in a comic's panel (story/comic/water/): the
 * great wave of chapter 2 runs in behind Tidefin and comes down in front.
 */

const PHONE = { width: 852, height: 393, phone: true } as const;
const LANDS = 3100;

/** Read on to the page of the great wave, each page finished by a tap. */
async function toTheWave(page: Page) {
  const comic = page.locator(".story-comic");
  await expect(async () => {
    if ((await comic.getAttribute("data-page")) !== "the-wave")
      await page.locator(".story-comic .sc-next").click();
    expect(await comic.getAttribute("data-page")).toBe("the-wave");
  }).toPass({ timeout: 60_000 });
}

/** The panel's water, what shows of it: on the ground (the sheet that runs
 *  ahead, the sand it wets), the wave behind the cast, the splash in front. */
const water = (page: Page) =>
  page.evaluate(() => {
    const panel = document.querySelector(".sc-page.is-current .sc-panel")!;
    const seen = [...panel.querySelectorAll<HTMLElement>(".sc-water")].filter(
      (node) => {
        const canvas = node.querySelector("canvas")!;
        const share =
          Number(getComputedStyle(node).opacity) *
          Number(getComputedStyle(canvas).opacity);
        return !canvas.hidden && share > 0;
      },
    );
    const is = (layer: string) => (node: HTMLElement) =>
      node.classList.contains(layer);
    return {
      ground: seen.filter(is("is-ground")).length,
      behind: seen.some((n) => !is("is-ground")(n) && !is("is-front")(n)),
      front: seen.some(is("is-front")),
    };
  });

/** Put every animation of the panel `ms` into it, and let a frame pass. */
const at = (page: Page, ms: number) =>
  page.evaluate(async (ms) => {
    const panel = document.querySelector(".sc-page.is-current .sc-panel")!;
    for (const a of panel.getAnimations({ subtree: true })) {
      a.pause();
      a.currentTime = ms;
    }
    for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
  }, ms);

test("the great wave runs in behind Tidefin and comes down in front", async ({
  browser,
}) => {
  const { context, page, errors } = await openComic(
    browser,
    "ch2.wreck",
    "en",
    PHONE,
  );
  await toTheWave(page);
  await at(page, 100);
  expect(await water(page), "before the water comes").toEqual({
    ground: 0,
    behind: false,
    front: false,
  });
  await at(page, 700);
  expect(await water(page), "the sheet and its wet sand come first").toEqual({
    ground: 2,
    behind: false,
    front: false,
  });
  await at(page, LANDS - 200);
  expect(await water(page), "as it stands over Tidefin").toEqual({
    ground: 2,
    behind: true,
    front: false,
  });
  await at(page, LANDS + 200);
  expect(await water(page), "once it has come down").toEqual({
    ground: 2,
    behind: false,
    front: true,
  });
  expect(errors).toEqual([]);
  await context.close();
});

test("a tap plays the wave out at once", async ({ browser }) => {
  const { context, page } = await openComic(browser, "ch2.wreck", "en", PHONE);
  await toTheWave(page);
  await page.locator(".story-comic .sc-next").click();
  // All gone but the wet sand.
  await expect
    .poll(() => water(page))
    .toEqual({ ground: 1, behind: false, front: false });
  await expect(page.locator(".story-comic")).toHaveAttribute(
    "data-page",
    "the-wave",
  );
  await context.close();
});

test("nothing is fetched or decoded while the wave plays", async ({
  browser,
}) => {
  const { context, page } = await openComic(browser, "ch2.wreck", "en", PHONE);
  await toTheWave(page);
  const made = await page.evaluate(async (ends) => {
    // (The Lobby under the comic goes on warming up the fights' courts.)
    const files = () =>
      performance
        .getEntriesByType("resource")
        .map(({ name }) => name)
        .filter((name) => name.includes("/story/"));
    const before = files().length;
    let bitmaps = 0;
    const make = window.createImageBitmap.bind(window);
    window.createImageBitmap = ((...args: Parameters<typeof make>) => {
      bitmaps++;
      return make(...args);
    }) as typeof window.createImageBitmap;
    // What the drawing costs, for the log: a software canvas's time.
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    let frame = 0;
    const frames: number[] = [];
    CanvasRenderingContext2D.prototype.drawImage = function (
      ...args: unknown[]
    ) {
      const from = performance.now();
      (draw as (...a: unknown[]) => void).apply(this, args);
      if (this.canvas.classList.contains("sc-water-art"))
        frame += performance.now() - from;
    } as typeof draw;
    const from = performance.now();
    while (performance.now() - from < ends) {
      await new Promise(requestAnimationFrame);
      if (frame) frames.push(frame);
      frame = 0;
    }
    return {
      fetched: files().slice(before),
      bitmaps,
      drawn: frames.length,
      slowest: Math.max(0, ...frames),
      middle: frames.sort((a, b) => a - b)[frames.length >> 1] ?? 0,
    };
  }, LANDS + 2400);
  console.log("the wave, drawn live:", JSON.stringify(made));
  expect(made.fetched).toEqual([]);
  expect(made.bitmaps).toBe(0);
  expect(made.drawn).toBeGreaterThan(20);
  await context.close();
});
