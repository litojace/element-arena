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

/** The panel's water: what shows of it behind the cast and in front. */
const water = (page: Page) =>
  page.evaluate(() => {
    const panel = document.querySelector(".sc-page.is-current .sc-panel")!;
    const shows = (front: boolean) =>
      [...panel.querySelectorAll<HTMLElement>(".sc-water")].some(
        (node) =>
          node.classList.contains("is-front") === front &&
          !node.querySelector("canvas")!.hidden &&
          Number(getComputedStyle(node).opacity) > 0,
      );
    return { behind: shows(false), front: shows(true) };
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
  await at(page, 400);
  expect(await water(page), "before it stands up").toEqual({
    behind: false,
    front: false,
  });
  await at(page, LANDS - 200);
  expect(await water(page), "as it stands over Tidefin").toEqual({
    behind: true,
    front: false,
  });
  await at(page, LANDS + 200);
  expect(await water(page), "once it has come down").toEqual({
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
  await expect.poll(() => water(page)).toEqual({ behind: false, front: true });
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
