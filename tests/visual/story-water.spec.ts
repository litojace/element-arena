import { expect, test, type Page } from "@playwright/test";
import { openComic } from "./comic-reading";

/*
 * Water that moves by itself in a comic's panel (story/comic/water/): the
 * great wave of chapter 2 runs in behind Tidefin and comes down in front;
 * other waves stand, their water climbing, till the page is left or they
 * freeze.
 */

const PHONE = { width: 852, height: 393, phone: true } as const;
const LANDS = 3100;

/** Read on to the page `id`, each page before it finished by a tap. */
async function readTo(page: Page, id: string) {
  const comic = page.locator(".story-comic");
  await expect(async () => {
    if ((await comic.getAttribute("data-page")) !== id)
      await page.locator(".story-comic .sc-next").click();
    expect(await comic.getAttribute("data-page")).toBe(id);
  }).toPass({ timeout: 60_000 });
}
const toTheWave = (page: Page) => readTo(page, "the-wave");

/** What is drawn on the panel's one wave now, and how much of it shows. (Not
 *  the thin water at its foot, which is drawn once and only carried.) */
const drawn = (page: Page) =>
  page.evaluate(() => {
    const node = document.querySelector<HTMLElement>(
      ".sc-page.is-current .sc-water:not(.is-ground)",
    )!;
    const canvas = node.querySelector("canvas")!;
    let shows = 1;
    for (let at: HTMLElement | null = canvas; at; at = at.parentElement)
      shows *= Number(getComputedStyle(at).opacity);
    return { picture: canvas.toDataURL(), shows };
  });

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

test("a splash is not there before its moment", async ({ browser }) => {
  const { context, page, errors } = await openComic(
    browser,
    "ch2.idol",
    "en",
    PHONE,
  );
  const UP = 560;
  await at(page, 100);
  expect((await drawn(page)).shows, "as the page opens").toBe(0);
  await at(page, UP - 20);
  expect((await drawn(page)).shows, "right before it").toBe(0);
  await at(page, UP + 500);
  expect((await drawn(page)).shows, "up").toBe(1);
  expect(errors).toEqual([]);
  await context.close();
});

test("a wave stands moving, and stops as it freezes", async ({ browser }) => {
  const { context, page, errors } = await openComic(
    browser,
    "ch2.slide",
    "en",
    PHONE,
  );
  const FREEZES = 1100;
  await at(page, 400);
  const rising = await drawn(page);
  await at(page, 800);
  const standing = await drawn(page);
  expect(standing.shows).toBe(1);
  expect(standing.picture).not.toBe(rising.picture);
  await at(page, FREEZES);
  const frozen = await drawn(page);
  await at(page, FREEZES + 400);
  const under = await drawn(page);
  expect(under, "stopped where it was, as the ice comes over it").toEqual(
    frozen,
  );
  await at(page, FREEZES + 750);
  const going = await drawn(page);
  expect(going.picture).toBe(frozen.picture);
  expect(going.shows, "under the ice").toBeLessThan(1);
  await at(page, FREEZES + 1100);
  expect((await drawn(page)).shows).toBe(0);
  expect(errors).toEqual([]);
  await context.close();
});

test("a standing wave goes on after a tap has finished its panel", async ({
  browser,
}) => {
  const { context, page } = await openComic(browser, "ch2.wreck", "en", PHONE);
  await readTo(page, "riding-it");
  await page.locator(".story-comic .sc-next").click();
  await expect.poll(async () => (await drawn(page)).shows).toBe(1);
  const { picture } = await drawn(page);
  await expect.poll(async () => (await drawn(page)).picture).not.toBe(picture);
  await context.close();
});

test("with Reduce motion a wave is one still drawing", async ({ browser }) => {
  const { context, page } = await openComic(browser, "ch2.wreck", "en", PHONE, {
    saved: { "ea-reduce-motion": "on" },
  });
  await readTo(page, "riding-it");
  await expect.poll(async () => (await drawn(page)).shows).toBe(1);
  const { picture } = await drawn(page);
  await page.waitForTimeout(600);
  expect((await drawn(page)).picture).toBe(picture);
  await context.close();
});
