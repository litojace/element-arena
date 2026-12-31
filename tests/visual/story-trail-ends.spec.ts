import { expect, test, type Page } from "@playwright/test";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { snap } from "./helpers";
import {
  goToTrail,
  openWorld,
  trailOffset,
  trailStopped,
} from "./story-trails-open";

// Pulled past either end, a trail stops where its painting does (owner,
// 31 Dec: "nếu kéo map qua bên trái là sẽ thiếu phần map bên đó"): a
// springy end used to draw the whole painting into the view, and the
// screen's dark ground showed beside it.

type End = "Home" | "End";

/** From now on, the widest strip of the view each layer has left bare. */
async function watchBare(page: Page) {
  await page.evaluate(() => {
    const view = document.querySelector(".wt-view")!;
    const edges = view.getBoundingClientRect();
    const bare = ((window as any).__bare = { land: 0, ground: 0 });
    const look = () => {
      if (!view.isConnected) return;
      for (const [name, cls] of [
        ["land", ".wt-far-pic"],
        ["ground", ".wt-ground-pic"],
      ] as const) {
        const boxes = Array.from(view.querySelectorAll(cls), (e) =>
          e.getBoundingClientRect(),
        );
        const left = Math.min(...boxes.map((b) => b.left)) - edges.left;
        const right = edges.right - Math.max(...boxes.map((b) => b.right));
        bare[name] = Math.max(bare[name], Math.round(Math.max(left, right)));
      }
      requestAnimationFrame(look);
    };
    look();
  });
}
const bare = (page: Page) => page.evaluate(() => (window as any).__bare);

/** At one end, press and pull on past it, most of the view. */
async function pullPast(page: Page, end: End) {
  const view = page.locator(".wt-view");
  await view.focus();
  await page.keyboard.press(end);
  await trailStopped(page);
  const box = (await view.boundingBox())!;
  const x = (share: number) => box.x + box.width * share;
  const y = box.y + box.height * 0.92;
  const [from, to] = end === "Home" ? [0.1, 0.6] : [0.6, 0.05];
  await page.mouse.move(x(from), y);
  await page.mouse.down();
  await page.mouse.move(x(to), y, { steps: 8 });
  return { x: x(to), y };
}

for (const size of [
  { name: "667x375", width: 667, height: 375 },
  { name: "852x393", width: 852, height: 393 },
  { name: "1440x900", width: 1440, height: 900 },
])
  test(`no trail shows bare ground past its ends at ${size.name}`, async ({
    page,
  }, info) => {
    test.setTimeout(240_000);
    await page.setViewportSize(size);
    // Moving, so letting go flings it.
    await openWorld(page, "en", false);
    for (const { id, order } of STORY_CHAPTERS) {
      await goToTrail(page, order);
      await watchBare(page);
      for (const end of ["Home", "End"] as const) {
        await pullPast(page, end);
        await snap(page, info, `story-trail-past-${end}-${id}-${size.name}`);
        await page.mouse.up();
        await trailStopped(page);
      }
      expect.soft(await bare(page), id).toEqual({ land: 0, ground: 0 });
    }
  });

test("a trail held past its end follows the finger back at once", async ({
  page,
}) => {
  await page.setViewportSize({ width: 852, height: 393 });
  await openWorld(page);
  await goToTrail(page, 1);
  const held = await pullPast(page, "Home");
  const end = await trailOffset(page);
  await page.mouse.move(held.x - 60, held.y, { steps: 6 });
  expect(end - (await trailOffset(page))).toBeCloseTo(60, 0);
  await page.mouse.up();
});

test("a fling eases into the trail's end and stays there", async ({ page }) => {
  await page.setViewportSize({ width: 852, height: 393 });
  await openWorld(page, "en", false);
  await goToTrail(page, 1);
  const view = page.locator(".wt-view");
  await view.focus();
  await page.keyboard.press("Home");
  await trailStopped(page);
  const home = await trailOffset(page);
  await page.mouse.move(700, 370);
  await page.mouse.down();
  await page.mouse.move(400, 370, { steps: 10 });
  await page.waitForTimeout(200);
  await page.mouse.up();
  await trailStopped(page);
  expect(home - (await trailOffset(page))).toBeGreaterThan(200);
  await watchBare(page);
  // Off again with more way on than there is trail.
  await page.mouse.move(300, 370);
  await page.mouse.down();
  await page.mouse.move(480, 370, { steps: 3 });
  await page.mouse.up();
  await expect
    .poll(async () => home - (await trailOffset(page)))
    .toBeLessThanOrEqual(2);
  expect(await bare(page)).toEqual({ land: 0, ground: 0 });
});
